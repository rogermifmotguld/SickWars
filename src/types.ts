export type RoomId = 'home' | 'counting' | 'letters' | 'feelings' | 'calm' | 'book';

export type EmotionId = 'glad' | 'lugn' | 'ledsen' | 'arg' | 'trott' | 'pirrig';

export type CountingItemType = 'lingon' | 'ekollon' | 'sten' | 'lov';

export interface SensorySettings {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  reduceMotion: boolean;
  calmColors: boolean;
  ambientRain: boolean;
  ambientVolume: number; // 0 to 1
}

export interface StickerItem {
  id: string;
  title: string;
  roomLabel: string;
  kind: 'star' | 'lingon' | 'acorn' | 'leaf' | 'pebble' | 'flower' | 'drop' | 'sun' | 'cloud' | 'moon' | 'feather' | 'heart';
}

export interface LetterItem {
  letter: string;
  lower: string;
  word: string;
  soundCue: string;
  sentence: string;
}

export interface EmotionItem {
  id: EmotionId;
  label: string;
  summary: string;
  bodyCue: string;
  calmTip: string;
  accentBg: string;
  accentText: string;
}

export interface EmotionScenario {
  id: string;
  story: string;
  question: string;
  answer: EmotionId;
  options: EmotionId[];
  explanation: string;
}

export interface ProgressState {
  stickers: string[];
  countingRounds: number;
  letterRounds: number;
  feelingRounds: number;
  calmBreaths: number;
}
