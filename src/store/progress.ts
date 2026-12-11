import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { CATEGORIES, questions, type Category } from '../data/questions';

export type AttemptMode = 'exam' | 'practice' | 'topic_drill' | 'weak_review' | 'sign_quiz' | 'simulator';

export interface CategoryStat {
  correct: number;
  total: number;
}

export type CategoryStatsMap = Record<Category, CategoryStat>;

export interface LinkedStudent {
  id: string;
  student_id: string;
  student_name: string;
  created_at: string;
}

export interface ProgressRecord {
  id: string;
  type: 'practice_test' | 'simulator';
  mode: AttemptMode;
  score: number;
  total: number;
  passed: boolean;
  weak_categories: string[];
  category_stats: Partial<CategoryStatsMap>;
  duration_seconds: number;
  created_at: string;
}

const VALID_QUESTION_IDS = new Set(questions.map((q) => q.id));

export const createEmptyCategoryStats = (): CategoryStatsMap => ({
  'Signs, Signals & Markings': { correct: 0, total: 0 },
  'Rules of the Road': { correct: 0, total: 0 },
  'Texas Teen GDL & Licensing': { correct: 0, total: 0 },
  'Speed Limits & Distances': { correct: 0, total: 0 },
  'Safe Driving Practices': { correct: 0, total: 0 },
  'Alcohol & Drugs': { correct: 0, total: 0 },
});

const mergeCategoryAccuracy = (raw: unknown): CategoryStatsMap => {
  const base = createEmptyCategoryStats();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, { correct?: number; total?: number }>;
  for (const cat of CATEGORIES) {
    if (obj[cat] && typeof obj[cat] === 'object') {
      base[cat] = {
        correct: Number(obj[cat].correct) || 0,
        total: Number(obj[cat].total) || 0,
      };
    }
  }
  return base;
};

interface SaveAttemptInput {
  type: 'practice_test' | 'simulator';
  mode: AttemptMode;
  score: number;
  total: number;
  passed: boolean;
  weakCategories: string[];
  categoryStats: Partial<CategoryStatsMap>;
  durationSeconds?: number;
}

interface ProgressState {
  userId: string | null;
  userEmail: string | null;
  hydrated: boolean;
  syncError: string | null;
  history: ProgressRecord[];
  linkedStudents: LinkedStudent[];
  missedQuestions: string[];
  masteredQuestions: string[];
  masteredSigns: string[];
  permitChecklist: Record<string, boolean>;
  categoryAccuracy: CategoryStatsMap;

  hydrateForUser: (userId: string, email?: string | null) => Promise<void>;
  resetOnSignOut: () => void;
  recordAnswer: (questionId: string, category: Category, isCorrect: boolean, clearIfCorrect?: boolean) => void;
  markQuestionMastered: (questionId: string) => void;
  toggleSignMastered: (signId: string, mastered: boolean) => void;
  toggleChecklistItem: (itemId: string) => void;
  saveTestAttempt: (input: SaveAttemptInput) => Promise<{ ok: boolean; error?: string }>;
  syncStudyState: () => Promise<void>;
}

let syncTimer: ReturnType<typeof setTimeout> | null = null;

export const useProgressStore = create<ProgressState>((set, get) => ({
  userId: null,
  userEmail: null,
  hydrated: false,
  syncError: null,
  history: [],
  linkedStudents: [],
  missedQuestions: [],
  masteredQuestions: [],
  masteredSigns: [],
  permitChecklist: {},
  categoryAccuracy: createEmptyCategoryStats(),

  hydrateForUser: async (userId: string, email?: string | null) => {
    set({ userId, userEmail: email ?? null, syncError: null });

    const [historyRes, studyRes, linksRes] = await Promise.all([
      supabase
        .from('user_progress')
        .select('id, type, mode, score, total, passed, weak_categories, category_stats, duration_seconds, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('user_study_state')
        .select('missed_questions, mastered_questions, mastered_signs, permit_checklist, category_accuracy')
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('parent_student_links')
        .select('id, student_id, student_name, created_at')
        .eq('parent_id', userId)
        .order('created_at', { ascending: true }),
    ]);

    const linkedStudents: LinkedStudent[] =
      !linksRes.error && linksRes.data ? (linksRes.data as LinkedStudent[]) : [];

    const history: ProgressRecord[] = (!historyRes.error && historyRes.data)
      ? historyRes.data.map((r) => ({
          id: r.id,
          type: r.type,
          mode: (r.mode as AttemptMode) || (r.type === 'simulator' ? 'simulator' : 'exam'),
          score: r.score,
          total: r.total,
          passed: r.passed,
          weak_categories: Array.isArray(r.weak_categories) ? r.weak_categories : [],
          category_stats: (r.category_stats && typeof r.category_stats === 'object')
            ? (r.category_stats as Partial<CategoryStatsMap>)
            : {},
          duration_seconds: Number(r.duration_seconds) || 0,
          created_at: r.created_at,
        }))
      : [];

    if (!studyRes.error && studyRes.data) {
      const missed = (studyRes.data.missed_questions || []).filter((id: string) =>
        VALID_QUESTION_IDS.has(id)
      );
      const mastered = (studyRes.data.mastered_questions || []).filter((id: string) =>
        VALID_QUESTION_IDS.has(id)
      );
      set({
        history,
        linkedStudents,
        missedQuestions: missed,
        masteredQuestions: mastered,
        masteredSigns: studyRes.data.mastered_signs || [],
        permitChecklist: (studyRes.data.permit_checklist as Record<string, boolean>) || {},
        categoryAccuracy: mergeCategoryAccuracy(studyRes.data.category_accuracy),
        hydrated: true,
      });
    } else {
      set({
        history,
        linkedStudents,
        missedQuestions: [],
        masteredQuestions: [],
        masteredSigns: [],
        permitChecklist: {},
        categoryAccuracy: createEmptyCategoryStats(),
        hydrated: true,
      });
    }
  },

  resetOnSignOut: () => {
    if (syncTimer) clearTimeout(syncTimer);
    set({
      userId: null,
      userEmail: null,
      hydrated: false,
      syncError: null,
      history: [],
      linkedStudents: [],
      missedQuestions: [],
      masteredQuestions: [],
      masteredSigns: [],
      permitChecklist: {},
      categoryAccuracy: createEmptyCategoryStats(),
    });
  },

  syncStudyState: async () => {
    const state = get();
    if (!state.userId) return;

    const { error } = await supabase.from('user_study_state').upsert(
      {
        user_id: state.userId,
        missed_questions: state.missedQuestions,
        mastered_questions: state.masteredQuestions,
        mastered_signs: state.masteredSigns,
        permit_checklist: state.permitChecklist,
        category_accuracy: state.categoryAccuracy,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (error) {
      console.error('Failed to sync study state:', error);
      set({ syncError: error.message });
    } else {
      set({ syncError: null });
    }
  },

  recordAnswer: (questionId, category, isCorrect, clearIfCorrect = false) => {
    set((state) => {
      const prevCat = state.categoryAccuracy[category] || { correct: 0, total: 0 };
      const nextAccuracy: CategoryStatsMap = {
        ...state.categoryAccuracy,
        [category]: {
          correct: prevCat.correct + (isCorrect ? 1 : 0),
          total: prevCat.total + 1,
        },
      };

      let nextMissed = state.missedQuestions;
      let nextMastered = state.masteredQuestions;

      if (isCorrect) {
        if (!nextMastered.includes(questionId)) {
          nextMastered = [...nextMastered, questionId];
        }
        if (clearIfCorrect) {
          nextMissed = nextMissed.filter((id) => id !== questionId);
        }
      } else {
        if (!nextMissed.includes(questionId)) {
          nextMissed = [...nextMissed, questionId];
        }
        nextMastered = nextMastered.filter((id) => id !== questionId);
      }

      return {
        categoryAccuracy: nextAccuracy,
        missedQuestions: nextMissed,
        masteredQuestions: nextMastered,
      };
    });

    // Debounce background cloud sync so rapid quiz clicks stay snappy
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      get().syncStudyState();
    }, 600);
  },

  markQuestionMastered: (questionId) => {
    set((state) => ({
      missedQuestions: state.missedQuestions.filter((id) => id !== questionId),
      masteredQuestions: state.masteredQuestions.includes(questionId)
        ? state.masteredQuestions
        : [...state.masteredQuestions, questionId],
    }));
    get().syncStudyState();
  },

  toggleSignMastered: (signId, mastered) => {
    set((state) => ({
      masteredSigns: mastered
        ? (state.masteredSigns.includes(signId) ? state.masteredSigns : [...state.masteredSigns, signId])
        : state.masteredSigns.filter((id) => id !== signId),
    }));
    get().syncStudyState();
  },

  toggleChecklistItem: (itemId) => {
    set((state) => ({
      permitChecklist: {
        ...state.permitChecklist,
        [itemId]: !state.permitChecklist[itemId],
      },
    }));
    get().syncStudyState();
  },

  saveTestAttempt: async (input) => {
    const state = get();
    // Flush any pending study state sync first
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
    await state.syncStudyState();

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return { ok: false, error: 'Not signed in' };

    const { data, error } = await supabase
      .from('user_progress')
      .insert({
        user_id: session.user.id,
        type: input.type,
        mode: input.mode,
        score: input.score,
        total: input.total,
        passed: input.passed,
        weak_categories: input.weakCategories,
        category_stats: input.categoryStats,
        duration_seconds: input.durationSeconds ?? 0,
      })
      .select('id, type, mode, score, total, passed, weak_categories, category_stats, duration_seconds, created_at')
      .single();

    if (error) {
      console.error('Failed to save progress to Supabase:', error);
      set({ syncError: error.message });
      return { ok: false, error: error.message };
    }

    if (data) {
      const record: ProgressRecord = {
        id: data.id,
        type: data.type,
        mode: (data.mode as AttemptMode) || input.mode,
        score: data.score,
        total: data.total,
        passed: data.passed,
        weak_categories: data.weak_categories || [],
        category_stats: (data.category_stats as Partial<CategoryStatsMap>) || {},
        duration_seconds: Number(data.duration_seconds) || 0,
        created_at: data.created_at,
      };
      set((s) => ({ history: [record, ...s.history], syncError: null }));
    }

    return { ok: true };
  },
}));

export interface ReadinessSummary {
  examsTaken: number;
  bestExamScore: number;
  bestExamPercent: number;
  recentAvgPercent: number;
  passingStreak: number;
  readinessPercent: number;
  isPermitReady: boolean;
  weakestCategory: { category: Category; percent: number } | null;
}

export const computePermitReadiness = (
  history: ProgressRecord[],
  categoryAccuracy: CategoryStatsMap,
  masteredQuestionsCount: number
): ReadinessSummary => {
  const fullExams = history.filter(
    (h) => h.type === 'practice_test' && h.total >= 25
  );

  const examsTaken = fullExams.length;
  const bestExam = fullExams.reduce<ProgressRecord | null>(
    (best, cur) => (!best || cur.score / cur.total > best.score / best.total ? cur : best),
    null
  );

  const bestExamScore = bestExam ? bestExam.score : 0;
  const bestExamPercent = bestExam ? Math.round((bestExam.score / bestExam.total) * 100) : 0;

  const recentThree = fullExams.slice(0, 3);
  const recentAvgPercent = recentThree.length
    ? Math.round(
        (recentThree.reduce((sum, r) => sum + r.score / r.total, 0) / recentThree.length) * 100
      )
    : 0;

  let passingStreak = 0;
  for (const exam of fullExams) {
    if (exam.passed) passingStreak += 1;
    else break;
  }

  // Weakest category among categories with at least 3 attempts
  let weakestCategory: { category: Category; percent: number } | null = null;
  for (const cat of CATEGORIES) {
    const stat = categoryAccuracy[cat];
    if (stat && stat.total >= 3) {
      const pct = Math.round((stat.correct / stat.total) * 100);
      if (!weakestCategory || pct < weakestCategory.percent) {
        weakestCategory = { category: cat, percent: pct };
      }
    }
  }

  // Composite readiness score (0–100):
  // 50% recent exam performance, 30% passing streak (up to 3), 20% question bank coverage
  const examFactor = Math.min(100, recentAvgPercent) * 0.5;
  const streakFactor = Math.min(3, passingStreak) / 3 * 30;
  const coverageFactor = Math.min(1, masteredQuestionsCount / 120) * 20;
  const readinessPercent = Math.round(examFactor + streakFactor + coverageFactor);

  const isPermitReady =
    passingStreak >= 3 ||
    (examsTaken >= 2 && recentAvgPercent >= 85 && (!weakestCategory || weakestCategory.percent >= 70));

  return {
    examsTaken,
    bestExamScore,
    bestExamPercent,
    recentAvgPercent,
    passingStreak,
    readinessPercent,
    isPermitReady,
    weakestCategory,
  };
};
