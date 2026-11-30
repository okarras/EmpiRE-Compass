import type { DynamicQuestionHistory } from '../../context/DynamicQuestionContext';

export const formatTimestamp = (timestamp: number) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInHours * 60);
    return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
  } else if (diffInHours < 24) {
    const hours = Math.floor(diffInHours);
    return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  }
};

export const getSparqlHistory = (
  allHistory: DynamicQuestionHistory[],
  currentContent: string
) => {
  const seenContents = new Set<string>();
  return allHistory
    .filter((item) => {
      const trimmedContent = item.content.trim();
      if (
        !trimmedContent ||
        trimmedContent === currentContent.trim() ||
        seenContents.has(trimmedContent)
      ) {
        return false;
      }
      seenContents.add(trimmedContent);
      return true;
    })
    .sort((a, b) => b.timestamp - a.timestamp);
};
