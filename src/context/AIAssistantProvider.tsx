import React, { useState, ReactNode } from 'react';
import type { Query } from '../constants/queries_chart_info';
import {
  AIAssistantContext,
  type PaperInfoItem,
} from './aiAssistantContextValue';

export const AIAssistantProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentQuery, setCurrentQuery] = useState<Query | null>(null);
  const [currentData, setCurrentData] = useState<
    Record<string, unknown>[] | null
  >(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [paperInfo, setPaperInfoState] = useState<PaperInfoItem | null>(null);
  const [orkgResourceUri, setOrkgResourceUri] = useState<string | null>(null);
  const [assistantProvider, setAssistantProvider] = useState<
    'orkg-ask' | 'openai'
  >('orkg-ask');

  const toggleAssistant = () => {
    setIsOpen(!isOpen);
  };

  const openAssistant = () => {
    if (!isOpen) setIsOpen(true);
  };

  const setPaperInfo = (item: PaperInfoItem | null, uri?: string | null) => {
    setPaperInfoState(item);
    setOrkgResourceUri(item != null && uri != null ? uri : null);
    if (item != null) setIsOpen(true);
    if (item == null) setOrkgResourceUri(null);
  };

  const setContext = (
    query: Query | null,
    data: Record<string, unknown>[] | null
  ) => {
    setCurrentQuery(query);
    setCurrentData(data);
  };

  const sendStructuredPrompt = (prompt: string) => {
    setPendingPrompt(prompt);
    setIsOpen(true);
  };

  const clearPendingPrompt = () => {
    setPendingPrompt(null);
  };

  return (
    <AIAssistantContext.Provider
      value={{
        isOpen,
        toggleAssistant,
        openAssistant,
        currentQuery,
        currentData,
        setContext,
        paperInfo,
        orkgResourceUri,
        setPaperInfo,
        isExpanded,
        setIsExpanded,
        sendStructuredPrompt,
        pendingPrompt,
        clearPendingPrompt,
        assistantProvider,
        setAssistantProvider,
      }}
    >
      {children}
    </AIAssistantContext.Provider>
  );
};
