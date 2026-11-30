/**
 * Backend API adapter for template questions with backup fallback.
 * Despite the `firestore/` path, this module calls the Express backend via `backendApi`
 * and falls back to `BackupService` when offline mode is active or the API fails.
 */
import {
  getQuestions as getQuestionsApi,
  createQuestion as createQuestionApi,
} from '../services/backendApi';
import BackupService from '../services/BackupService';
import { queries } from '../constants/queries_chart_info.js';
import { applyInterpretationUpdates } from '../constants/interpretation_updates';

/**
 * Add multiple questions via backend API (legacy function - use createQuestion from backendApi directly)
 * @deprecated Use createQuestion from backendApi directly instead
 */
const addQuestion = async (
  templateId = 'R186491',
  userId?: string,
  userEmail?: string,
  keycloakToken?: string
) => {
  if (!userId || !userEmail) {
    throw new Error('UserId and userEmail are required for creating questions');
  }

  try {
    for (const query of queries) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { dataProcessingFunction, chartSettings, ...rest } = query;
      await createQuestionApi(
        templateId,
        { ...rest, uid: query.uid },
        userId,
        userEmail,
        keycloakToken
      );
    }
  } catch (e) {
    console.error('Error adding questions:', e);
    throw e;
  }
};

/**
 * Get questions from backend API, with the repo-side text corrections from
 * `interpretation_updates.ts` applied on top of the stored documents.
 * @param templateId - Template ID (defaults to R186491)
 */
const getQuestions = async (templateId = 'R186491') => {
  const questions = await getStoredQuestions(templateId);
  return applyInterpretationUpdates(
    Array.isArray(questions) ? questions : [],
    templateId
  );
};

const getStoredQuestions = async (templateId: string) => {
  try {
    // If user has explicitly selected a backup/offline mode, use that first
    if (BackupService.isExplicitlyUsingBackup()) {
      console.log('Using explicit backup for questions');
      return await BackupService.getQuestions(templateId);
    }

    const questions = await getQuestionsApi(templateId);
    return Array.isArray(questions) ? questions : [];
  } catch (error) {
    console.warn('Backend API failed, falling back to local backup:', error);
    try {
      return await BackupService.getQuestions(templateId);
    } catch (backupError) {
      console.error('Error fetching questions from backup:', backupError);
      throw backupError;
    }
  }
};

const CRUDQuestions = {
  addQuestion,
  getQuestions,
};

export default CRUDQuestions;
