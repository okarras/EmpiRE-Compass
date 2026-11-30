import { useState, useEffect, useCallback } from 'react';
import { useAuthData } from '../auth/useAuthData';
import CRUDStaticQuestionOverrides, {
  QuestionOverrideDocument,
  QuestionVersion,
} from '../firestore/CRUDStaticQuestionOverrides';
import type { Query } from '../constants/queries_chart_info';
import type { ChartSettingsOverride } from '../firestore/CRUDStaticQuestionOverrides';
import BackupService from '../services/BackupService';
import { saveChartSettings as saveChartSettingsApi } from '../services/backendApi';
import { getKeycloakToken } from '../auth/keycloakStore';
import { applyInterpretationUpdates } from '../constants/interpretation_updates';

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

/**
 * Merge partial override into base. Skips `undefined` in patch so Firestore/API
 * partials never wipe static `queries_chart_info` fields. Plain objects merge
 * recursively; arrays and primitives replace.
 */
function deepMergeDefined<T extends Record<string, unknown>>(
  base: T,
  patch: Partial<T> | undefined
): T {
  if (!patch) return { ...base };
  const result = { ...base };
  for (const key of Object.keys(patch) as (keyof T)[]) {
    const pv = patch[key];
    if (pv === undefined) continue;
    const bv = result[key];
    if (Array.isArray(pv)) {
      (result as Record<string, unknown>)[key as string] = pv;
    } else if (isPlainObject(pv) && isPlainObject(bv)) {
      (result as Record<string, unknown>)[key as string] = deepMergeDefined(
        bv as Record<string, unknown>,
        pv as Record<string, unknown>
      );
    } else {
      (result as Record<string, unknown>)[key as string] = pv;
    }
  }
  return result as T;
}

interface UseQuestionOverridesProps {
  query: Query;
  /** Template of the question; selects which text corrections apply. */
  templateId?: string;
}

export const useQuestionOverrides = ({
  query,
  templateId,
}: UseQuestionOverridesProps) => {
  const { user, isAuthenticated } = useAuthData();
  const isAdmin = user?.is_admin === true;

  const [mergedQuery, setMergedQuery] = useState<Query>(query);
  const [loading, setLoading] = useState(true);
  const [overrideData, setOverrideData] =
    useState<QuestionOverrideDocument | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const mergeOverrides = useCallback(
    (overrides: QuestionOverrideDocument | null): Query => {
      if (!overrides?.latestVersion) return { ...query };
      const latest = overrides.latestVersion;
      const newQuery: Query = { ...query };

      if (latest.title !== undefined) {
        newQuery.title = latest.title;
      }
      if (latest.dataAnalysisInformation) {
        newQuery.dataAnalysisInformation = deepMergeDefined(
          (query.dataAnalysisInformation || {}) as Record<string, unknown>,
          latest.dataAnalysisInformation as Record<string, unknown>
        ) as Query['dataAnalysisInformation'];
      }
      if (latest.chartSettings && query.chartSettings) {
        newQuery.chartSettings = deepMergeDefined(
          query.chartSettings as unknown as Record<string, unknown>,
          latest.chartSettings as Record<string, unknown>
        ) as unknown as Query['chartSettings'];
      }
      if (latest.chartSettings2 && query.chartSettings2) {
        newQuery.chartSettings2 = deepMergeDefined(
          query.chartSettings2 as unknown as Record<string, unknown>,
          latest.chartSettings2 as Record<string, unknown>
        ) as unknown as Query['chartSettings2'];
      }
      return newQuery;
    },
    [query]
  );

  const applyOverrides = useCallback(
    (overrides: QuestionOverrideDocument | null): Query => {
      const merged = mergeOverrides(overrides);
      // Saved overrides can carry text from before the snapshot corrections, so
      // apply the corrections again after merging them.
      return templateId
        ? applyInterpretationUpdates([merged], templateId)[0]
        : merged;
    },
    [mergeOverrides, templateId]
  );

  const fetchOverrides = useCallback(async () => {
    if (!query.uid) return;

    // Skip fetching overrides when using backup - they're not available
    if (BackupService.isExplicitlyUsingBackup()) {
      setMergedQuery(query);
      setOverrideData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const overrides = await CRUDStaticQuestionOverrides.getQuestionOverride(
        query.uid
      );
      setOverrideData(overrides);
      setMergedQuery(applyOverrides(overrides));
    } catch (err) {
      // Only log non-permission errors (permission errors are expected when using backup)
      const { code, message } = (err ?? {}) as {
        code?: string;
        message?: string;
      };
      if (code !== 'permission-denied' && !message?.includes('permission')) {
        console.error('Failed to load question overrides:', err);
      }
      setMergedQuery(query);
    } finally {
      setLoading(false);
    }
  }, [query, applyOverrides]);

  useEffect(() => {
    void fetchOverrides();
  }, [fetchOverrides]);

  const saveVersion = async (
    field: string, // dot notation e.g. 'dataAnalysisInformation.questionExplanation'
    content: string | string[],
    changeDescription?: string
  ) => {
    if (!isAuthenticated || !user) throw new Error('Not authenticated');

    const updateData: Partial<QuestionVersion> = {};

    if (field === 'title') {
      updateData.title = content as string;
    } else if (field.startsWith('dataAnalysisInformation.')) {
      const subField = field.split('.')[1];
      updateData.dataAnalysisInformation = {
        [subField]: content,
      };
    } else if (field.startsWith('chartSettings.')) {
      const subField = field.split('.')[1];
      const existing = overrideData?.latestVersion?.chartSettings || {};
      updateData.chartSettings = {
        ...existing,
        [subField]: content,
      } as ChartSettingsOverride;
    } else if (field.startsWith('chartSettings2.')) {
      const subField = field.split('.')[1];
      const existing = overrideData?.latestVersion?.chartSettings2 || {};
      updateData.chartSettings2 = {
        ...existing,
        [subField]: content,
      } as ChartSettingsOverride;
    }

    try {
      await CRUDStaticQuestionOverrides.saveQuestionVersion(
        query.uid,
        updateData,
        user.id || 'unknown',
        user.display_name || user.email || 'Admin',
        changeDescription
      );

      await fetchOverrides();
      return true;
    } catch (err) {
      console.error('Failed to save version:', err);
      throw err;
    }
  };

  const saveChartSettings = async (
    which: 'chartSettings' | 'chartSettings2',
    settings: ChartSettingsOverride,
    changeDescription?: string
  ) => {
    if (!isAuthenticated || !user) throw new Error('Not authenticated');

    try {
      await saveChartSettingsApi(
        query.uid,
        which,
        settings,
        user.id || 'unknown',
        user.email || user.display_name || 'Admin',
        changeDescription ?? `Updated ${which}`,
        getKeycloakToken() || undefined
      );
      await fetchOverrides();
      return true;
    } catch (err) {
      console.error('Failed to save chart settings:', err);
      throw err;
    }
  };

  const handleRestore = async (versionId: string) => {
    if (!isAuthenticated || !user) {
      throw new Error('Not authenticated');
    }
    const restoredDoc =
      await CRUDStaticQuestionOverrides.restoreQuestionVersion(
        query.uid,
        versionId,
        user.id || 'unknown',
        user.display_name
      );
    setOverrideData(restoredDoc);
    setMergedQuery(applyOverrides(restoredDoc));
  };

  return {
    mergedQuery,
    overrideData,
    loading,
    isAdmin,
    isEditMode,
    setIsEditMode,
    saveVersion,
    saveChartSettings,
    fetchOverrides,
    historyOpen,
    setHistoryOpen,
    handleRestore,
  };
};
