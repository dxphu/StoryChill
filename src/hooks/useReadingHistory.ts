import { useState, useEffect } from 'react';

export interface ReadingHistoryItem {
  storyId: string;
  storyTitle: string;
  storySlug: string;
  chapterNumber: number;
  chapterTitle?: string;
  imageUrl?: string;
  updatedAt: number;
}

const STORAGE_KEY = 'misa_reading_history';

export function useReadingHistory() {
  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse reading history', e);
      }
    }
  }, []);

  const updateHistory = (item: Omit<ReadingHistoryItem, 'updatedAt'>) => {
    setHistory((prev) => {
      const newItem: ReadingHistoryItem = { ...item, updatedAt: Date.now() };
      const filtered = prev.filter((i) => i.storyId !== item.storyId);
      const updated = [newItem, ...filtered].slice(0, 20); // Keep last 20
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const getHistoryForStory = (storyId: string) => {
    return history.find((i) => i.storyId === storyId);
  };

  const removeHistory = (storyId: string) => {
    setHistory((prev) => {
      const updated = prev.filter((i) => i.storyId !== storyId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return { history, updateHistory, getHistoryForStory, removeHistory };
}
