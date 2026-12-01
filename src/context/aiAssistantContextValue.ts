import { createContext, useContext } from 'react';
import type { Query } from '../constants/queries_chart_info';

export interface RelatedPaperInAsk {
  id: string;
  title?: string;
  abstract?: string;
  year?: number;
}

export interface PaperInfoItem {
  id: string;
  title?: string;
  abstract?: string;
  year?: number;
  date_published?: string;
  doi?: string;
  authors?: string[] | { name?: string }[];
  /** Related papers from ORKG Ask semantic search – each can be opened in ORKG Ask */
  relatedPapersInAsk?: RelatedPaperInAsk[];
  [key: string]: unknown;
}

export interface AIAssistantContextType {
  isOpen: boolean;
  toggleAssistant: () => void;
  openAssistant: () => void;
  currentQuery: Query | null;
  currentData: Record<string, unknown>[] | null;
  setContext: (
    query: Query | null,
    data: Record<string, unknown>[] | null
  ) => void;
  paperInfo: PaperInfoItem | null;
  orkgResourceUri: string | null;
  setPaperInfo: (
    item: PaperInfoItem | null,
    orkgResourceUri?: string | null
  ) => void;
  isExpanded: boolean;
  setIsExpanded: (isExpanded: boolean) => void;
  sendStructuredPrompt: (prompt: string) => void;
  pendingPrompt: string | null;
  clearPendingPrompt: () => void;
  /** LLM provider for the assistant: orkg-ask (default, cheaper) or openai */
  assistantProvider: 'orkg-ask' | 'openai';
  setAssistantProvider: (provider: 'orkg-ask' | 'openai') => void;
}

export const AIAssistantContext = createContext<
  AIAssistantContextType | undefined
>(undefined);

export const useAIAssistantContext = () => {
  const context = useContext(AIAssistantContext);
  if (context === undefined) {
    throw new Error(
      'useAIAssistantContext must be used within an AIAssistantProvider'
    );
  }
  return context;
};
