export interface ReadingText {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  createdAt: number;
  lastReadAt?: number;
  progress: number;
  currentWordIndex: number;
  isCompleted: boolean;
  sourceType?: 'manual' | 'document' | 'clipboard';
  sourceFile?: string;
}

export interface ReadingSession {
  id: string;
  textId: string;
  startTime: number;
  endTime: number;
  wordsRead: number;
  averageWpm: number;
}

export interface UserSettings {
  wpm: number;
  fontSize: number;
  focusMode: boolean;
  highlightFocusLetter: boolean;
  theme: 'light' | 'dark';
}
