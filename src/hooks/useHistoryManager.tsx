import { useState, useEffect } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import { History as HistoryIcon } from '@mui/icons-material';
import type {
  HistoryItem,
  HistorySection,
} from '../components/AI/HistoryManager';

// Utility functions for section categorization
export const getSectionFromType = (
  type: HistoryItem['type']
): HistorySection => {
  switch (type) {
    case 'query':
      return 'Query & Analysis';
    case 'chart_description':
    case 'chart_html':
      return 'Data Visualization';
    case 'sparql':
      return 'SPARQL & Database';
    case 'data_interpretation':
    case 'question_interpretation':
    case 'data_collection_interpretation':
    case 'data_analysis_interpretation':
      return 'Content Interpretation';
    default:
      return 'Other';
  }
};

/** Hook to use the history manager */
export const useHistoryManager = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('dynamicAI_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Error loading history:', error);
      }
    }
  }, []);

  const addToHistory = (
    type: HistoryItem['type'],
    content: string,
    title: string,
    section?: string
  ) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      content,
      type,
      title,
      section: section || getSectionFromType(type),
    };
    setHistory((prev) => {
      const newHistory = [newItem, ...prev.slice(0, 49)];
      localStorage.setItem('dynamicAI_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const getHistoryByType = (type: HistoryItem['type']) => {
    return history.filter((item) => item.type === type);
  };

  const getHistoryBySection = (section: HistorySection) => {
    return history.filter(
      (item) => (item.section || getSectionFromType(item.type)) === section
    );
  };

  const removeFromHistory = (type: HistoryItem['type'], id: string) => {
    setHistory((prev) => {
      const newHistory = prev.filter(
        (item) => !(item.type === type && item.id === id)
      );
      localStorage.setItem('dynamicAI_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const clearAllHistory = () => {
    setHistory([]);
    localStorage.setItem('dynamicAI_history', JSON.stringify([]));
  };

  const clearHistoryBySection = (section: HistorySection) => {
    setHistory((prev) => {
      const newHistory = prev.filter(
        (item) => (item.section || getSectionFromType(item.type)) !== section
      );
      localStorage.setItem('dynamicAI_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const renderHistoryButton = (
    type: HistoryItem['type'],
    title: string,
    onOpen: (type: HistoryItem['type']) => void
  ) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Typography variant="subtitle2" color="text.secondary">
        {title}
      </Typography>
      <IconButton
        size="small"
        onClick={() => onOpen(type)}
        sx={{ color: '#e86161' }}
      >
        <HistoryIcon fontSize="small" />
      </IconButton>
    </Box>
  );

  return {
    history,
    addToHistory,
    getHistoryByType,
    getHistoryBySection,
    removeFromHistory,
    clearAllHistory,
    clearHistoryBySection,
    renderHistoryButton,
  };
};
