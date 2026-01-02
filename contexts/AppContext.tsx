import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState, useEffect, useMemo } from 'react';
import { ReadingText, ReadingSession, UserSettings } from '@/types';

const STORAGE_KEYS = {
  TEXTS: 'reading_texts',
  SESSIONS: 'reading_sessions',
  SETTINGS: 'user_settings',
};

const DEFAULT_SETTINGS: UserSettings = {
  wpm: 300,
  fontSize: 36,
  focusMode: true,
  highlightFocusLetter: true,
  theme: 'light',
};

export const [AppProvider, useApp] = createContextHook(() => {
  const [texts, setTexts] = useState<ReadingText[]>([]);
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  const textsQuery = useQuery({
    queryKey: ['texts'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.TEXTS);
      return stored ? JSON.parse(stored) : [];
    },
  });

  const sessionsQuery = useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SESSIONS);
      return stored ? JSON.parse(stored) : [];
    },
  });

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    },
  });

  useEffect(() => {
    if (textsQuery.data) setTexts(textsQuery.data);
  }, [textsQuery.data]);

  useEffect(() => {
    if (sessionsQuery.data) setSessions(sessionsQuery.data);
  }, [sessionsQuery.data]);

  useEffect(() => {
    if (settingsQuery.data) setSettings(settingsQuery.data);
  }, [settingsQuery.data]);

  const saveTextsMutation = useMutation({
    mutationFn: async (newTexts: ReadingText[]) => {
      await AsyncStorage.setItem(STORAGE_KEYS.TEXTS, JSON.stringify(newTexts));
      return newTexts;
    },
  });

  const saveSessionsMutation = useMutation({
    mutationFn: async (newSessions: ReadingSession[]) => {
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(newSessions));
      return newSessions;
    },
  });

  const saveSettingsMutation = useMutation({
    mutationFn: async (newSettings: UserSettings) => {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(newSettings));
      return newSettings;
    },
  });

  const addText = (title: string, content: string) => {
    const words = content.trim().split(/\s+/).filter(w => w.length > 0);
    const newText: ReadingText = {
      id: Date.now().toString(),
      title,
      content,
      wordCount: words.length,
      createdAt: Date.now(),
      progress: 0,
      currentWordIndex: 0,
      isCompleted: false,
    };
    const updated = [newText, ...texts];
    setTexts(updated);
    saveTextsMutation.mutate(updated);
  };

  const deleteText = (id: string) => {
    const updated = texts.filter(t => t.id !== id);
    setTexts(updated);
    saveTextsMutation.mutate(updated);
  };

  const updateTextProgress = (id: string, wordIndex: number, progress: number, isCompleted: boolean) => {
    const updated = texts.map(t =>
      t.id === id
        ? { ...t, currentWordIndex: wordIndex, progress, isCompleted, lastReadAt: Date.now() }
        : t
    );
    setTexts(updated);
    saveTextsMutation.mutate(updated);
  };

  const addSession = (textId: string, wordsRead: number, averageWpm: number, startTime: number) => {
    const newSession: ReadingSession = {
      id: Date.now().toString(),
      textId,
      startTime,
      endTime: Date.now(),
      wordsRead,
      averageWpm,
    };
    const updated = [newSession, ...sessions];
    setSessions(updated);
    saveSessionsMutation.mutate(updated);
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    saveSettingsMutation.mutate(updated);
  };

  const stats = useMemo(() => {
    const totalWords = sessions.reduce((sum, s) => sum + s.wordsRead, 0);
    const totalTime = sessions.reduce((sum, s) => sum + (s.endTime - s.startTime), 0) / 1000 / 60;
    const avgWpm = sessions.length > 0
      ? sessions.reduce((sum, s) => sum + s.averageWpm, 0) / sessions.length
      : 0;
    const completedTexts = texts.filter(t => t.isCompleted).length;

    return {
      totalWords,
      totalTime,
      avgWpm: Math.round(avgWpm),
      completedTexts,
      totalTexts: texts.length,
      sessionsCount: sessions.length,
    };
  }, [sessions, texts]);

  return {
    texts,
    sessions,
    settings,
    stats,
    addText,
    deleteText,
    updateTextProgress,
    addSession,
    updateSettings,
    isLoading: textsQuery.isLoading || sessionsQuery.isLoading || settingsQuery.isLoading,
  };
});
