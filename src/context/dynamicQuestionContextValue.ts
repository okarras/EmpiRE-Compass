import { createContext, useContext } from 'react';
import type { CostBreakdown } from '../utils/costCalculator';

export interface DynamicQuestionState {
  question: string;
  sparqlQuery: string;
  sparqlTranslation: string;
  queryResults: Record<string, unknown>[];
  rawSparqlQueryResults: Record<string, unknown>[];
  chartHtml: string;
  questionInterpretation: string;
  dataCollectionInterpretation: string;
  dataAnalysisInterpretation: string;
  // Stores the latest AI-generated JavaScript data processing function code
  processingFunctionCode: string;
  history: DynamicQuestionHistory[];
  // Template information
  templateId: string | null;
  templateMapping: Record<string, unknown> | null;
  targetClassId: string | null;
  // AI model costs for this question
  costs: CostBreakdown[];
}

export interface DynamicQuestionHistory {
  id: string;
  timestamp: number;
  type: 'question' | 'sparql' | 'chart' | 'analysis' | 'processing';
  action: 'generated' | 'edited' | 'ai_modified';
  content: string;
  prompt?: string; // The prompt that led to this change
  previousContent?: string; // Content before the change
}

export interface DynamicQuestionContextType {
  state: DynamicQuestionState;
  updateQuestion: (question: string) => void;
  updateSparqlQuery: (query: string, prompt?: string) => void;
  updateSparqlTranslation: (translation: string, prompt?: string) => void;
  updateQueryResults: (results: Record<string, unknown>[]) => void;
  updateChartHtml: (html: string, prompt?: string) => void;
  updateQuestionInterpretation: (
    interpretation: string,
    prompt?: string
  ) => void;
  updateDataCollectionInterpretation: (
    interpretation: string,
    prompt?: string
  ) => void;
  updateDataAnalysisInterpretation: (
    interpretation: string,
    prompt?: string
  ) => void;
  updateProcessingFunctionCode: (code: string, prompt?: string) => void;
  updateTemplateId: (templateId: string) => void;
  updateTemplateMapping: (mapping: Record<string, unknown>) => void;
  updateTargetClassId: (targetClassId: string) => void;
  updateCosts: (costs: CostBreakdown[]) => void;
  addToHistory: (
    entry: Omit<DynamicQuestionHistory, 'id' | 'timestamp'>
  ) => void;
  getHistoryByType: (
    type: DynamicQuestionHistory['type']
  ) => DynamicQuestionHistory[];
  clearHistory: () => void;
  removeFromHistory: (id: string) => void;
  removeMultipleFromHistory: (ids: string[]) => void;
  resetState: () => void;
  loadSavedState: (savedState: DynamicQuestionState) => void;
  updateRawSparqlQueryResults: (results: Record<string, unknown>[]) => void;
}

export const DynamicQuestionContext = createContext<
  DynamicQuestionContextType | undefined
>(undefined);

export const useDynamicQuestion = () => {
  const context = useContext(DynamicQuestionContext);
  if (context === undefined) {
    throw new Error(
      'useDynamicQuestion must be used within a DynamicQuestionProvider'
    );
  }
  return context;
};
