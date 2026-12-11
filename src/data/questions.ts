import { signsQuestions } from './questionBank/signsQuestions';
import { rulesQuestions } from './questionBank/rulesQuestions';
import { gdlAndAlcoholQuestions } from './questionBank/gdlAndAlcoholQuestions';
import { speedAndSafetyQuestions } from './questionBank/speedAndSafetyQuestions';

export type Category =
  | 'Signs, Signals & Markings'
  | 'Rules of the Road'
  | 'Texas Teen GDL & Licensing'
  | 'Speed Limits & Distances'
  | 'Safe Driving Practices'
  | 'Alcohol & Drugs';

export interface Question {
  id: string;
  category: Category;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number; // 0-based index into options
  explanation: string;
  signId?: string; // Optional reference to signs.ts for visual road-sign questions
  handbookRef?: string;
}

export const CATEGORIES: Category[] = [
  'Signs, Signals & Markings',
  'Rules of the Road',
  'Texas Teen GDL & Licensing',
  'Speed Limits & Distances',
  'Safe Driving Practices',
  'Alcohol & Drugs',
];

/**
 * Weighted 30-question blueprint modeled after the official Texas DPS Class C Knowledge Exam.
 */
export const EXAM_BLUEPRINT: Record<Category, number> = {
  'Signs, Signals & Markings': 8,
  'Rules of the Road': 7,
  'Texas Teen GDL & Licensing': 4,
  'Speed Limits & Distances': 4,
  'Safe Driving Practices': 4,
  'Alcohol & Drugs': 3,
};

export const questions: Question[] = [
  ...signsQuestions,
  ...rulesQuestions,
  ...gdlAndAlcoholQuestions,
  ...speedAndSafetyQuestions,
];
