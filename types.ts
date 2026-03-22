export enum AppState {
  IDLE = 'IDLE',
  API_KEY_REQUIRED = 'API_KEY_REQUIRED',
  SELECT_METHOD = 'SELECT_METHOD',
  UPLOADING = 'UPLOADING',
  GENERATING_QUESTIONS = 'GENERATING_QUESTIONS',
  ANSWERING = 'ANSWERING',
  GENERATING_CV = 'GENERATING_CV',
  VIEWING = 'VIEWING',
  REFINING = 'REFINING',
  ERROR = 'ERROR'
}

export interface Question {
  id: string;
  text: string;
  placeholder: string;
  category: string;
}

export interface UserAnswer {
  questionId: string;
  answer: string;
}

export interface CVContact {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  portfolio?: string;
}

export interface CVExperience {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string[]; // Bullet points
}

export interface CVEducation {
  institution: string;
  degree: string;
  year: string;
}

export interface CVSkill {
  category: string;
  items: string[];
}

export type CVLayout = 'modern' | 'classic' | 'bold';

export interface CVData {
  contact: CVContact;
  summary: string;
  experience: CVExperience[];
  education: CVEducation[];
  skills: CVSkill[];
  languages?: string[];
  certifications?: string[];
  suggestedLayout?: CVLayout; // AI recommendation based on industry
}

export interface GeneratedQuestionsResponse {
  questions: Question[];
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
