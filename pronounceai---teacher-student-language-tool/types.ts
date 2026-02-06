
export enum Language {
  ENGLISH = 'English',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  MANDARIN = 'Mandarin'
}

export enum AppMode {
  TEACHER = 'teacher',
  STUDENT = 'student'
}

export interface PronunciationTask {
  sentence: string;
  language: Language;
}

export interface FeedbackResult {
  accuracyScore: number;
  feedback: string;
}
