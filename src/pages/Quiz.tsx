import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Home,
  RefreshCw,
  Clock,
  ShieldCheck,
  SlidersHorizontal,
  BookOpen,
  Layers,
  Eye,
  EyeOff,
  AlertTriangle,
} from 'lucide-react';
import {
  CATEGORIES,
  EXAM_BLUEPRINT,
  questions,
  type Category,
  type Question,
} from '../data/questions';
import { getSignById } from '../data/signs';
import {
  useProgressStore,
  type AttemptMode,
  type CategoryStatsMap,
} from '../store/progress';
import './Quiz.css';

const shuffle = <T,>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Randomly shuffles a question's 4 options (A/B/C/D) and remaps correctAnswer
 * so answer positions cannot be memorized across repeated practice tests.
 */
const shuffleQuestionOptions = (q: Question): Question => {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctAnswer }));
  const shuffled = shuffle(indexed);
  return {
    ...q,
    options: shuffled.map((o) => o.text) as [string, string, string, string],
    correctAnswer: shuffled.findIndex((o) => o.isCorrect),
  };
};

/**
 * Builds a weighted 30-question Texas DPS exam that prioritizes missed & unseen questions
 * before recycling already-mastered questions, with shuffled A/B/C/D options.
 */
const buildOfficialExam = (missedIds: string[], masteredIds: string[]): Question[] => {
  const missedSet = new Set(missedIds);
  const masteredSet = new Set(masteredIds);
  const picked: Question[] = [];

  for (const cat of CATEGORIES) {
    const catPool = questions.filter((q) => q.category === cat);
    const missed = shuffle(catPool.filter((q) => missedSet.has(q.id)));
    const unseen = shuffle(catPool.filter((q) => !missedSet.has(q.id) && !masteredSet.has(q.id)));
    const mastered = shuffle(catPool.filter((q) => !missedSet.has(q.id) && masteredSet.has(q.id)));

    const prioritized = [...missed, ...unseen, ...mastered];
    const count = EXAM_BLUEPRINT[cat];
    picked.push(...prioritized.slice(0, count));
  }

  return shuffle(picked).map(shuffleQuestionOptions);
};

interface AnswerEntry {
  question: Question;
  selectedIndex: number;
  isCorrect: boolean;
}

const formatTime = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const getInitialQuizState = (
  searchParams: URLSearchParams,
  missedIds: string[],
  masteredIds: string[]
) => {
  const modeParam = searchParams.get('mode');
  const catParam = searchParams.get('category') as Category | null;

  if (modeParam === 'exam') {
    return {
      phase: 'active' as const,
      mode: 'exam' as AttemptMode,
      selectedCategory: 'ALL' as Category | 'ALL' | 'SIGNS_ONLY',
      title: 'Official Texas DPS Permit Exam (30 Qs)',
      instantFeedback: false, // Default official exam to Real DPS Kiosk Mode
      pool: buildOfficialExam(missedIds, masteredIds),
    };
  }

  if (modeParam === 'topic' && catParam && CATEGORIES.includes(catParam)) {
    const catPool = shuffle(questions.filter((q) => q.category === catParam))
      .slice(0, 15)
      .map(shuffleQuestionOptions);
    return {
      phase: 'active' as const,
      mode: 'topic_drill' as AttemptMode,
      selectedCategory: catParam as Category | 'ALL' | 'SIGNS_ONLY',
      title: `${catParam} Drill`,
      instantFeedback: true,
      pool: catPool,
    };
  }

  return {
    phase: 'setup' as const,
    mode: 'exam' as AttemptMode,
    selectedCategory: 'ALL' as Category | 'ALL' | 'SIGNS_ONLY',
    title: 'Official Texas DPS Permit Exam',
    instantFeedback: false,
    pool: [] as Question[],
  };
};

const Quiz: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { recordAnswer, saveTestAttempt, missedQuestions, masteredQuestions } = useProgressStore();

  const [initial] = useState(() =>
    getInitialQuizState(searchParams, missedQuestions, masteredQuestions)
  );

  // Setup state
  const [phase, setPhase] = useState<'setup' | 'active' | 'results'>(initial.phase);
  const [activeMode, setActiveMode] = useState<AttemptMode>(initial.mode);
  const [instantFeedback, setInstantFeedback] = useState(initial.instantFeedback);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL' | 'SIGNS_ONLY'>(
    initial.selectedCategory
  );
  const [drillLength, setDrillLength] = useState<number>(15);
  const [sessionTitle, setSessionTitle] = useState(initial.title);

  // Active exam state
  const [quizQuestions, setQuizQuestions] = useState<Question[]>(initial.pool);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerEntry[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const startExam = useCallback(
    (
      mode: AttemptMode,
      opts?: {
        category?: Category | 'ALL' | 'SIGNS_ONLY';
        length?: number;
        withFeedback?: boolean;
      }
    ) => {
      const storeState = useProgressStore.getState();
      const missedSet = new Set(storeState.missedQuestions);
      const masteredSet = new Set(storeState.masteredQuestions);
      const prioritize = (list: Question[]) => [
        ...shuffle(list.filter((q) => missedSet.has(q.id))),
        ...shuffle(list.filter((q) => !missedSet.has(q.id) && !masteredSet.has(q.id))),
        ...shuffle(list.filter((q) => !missedSet.has(q.id) && masteredSet.has(q.id))),
      ];

      let pool: Question[] = [];
      let title = 'Official Texas DPS Permit Exam';

      if (mode === 'exam') {
        pool = buildOfficialExam(storeState.missedQuestions, storeState.masteredQuestions);
        title = 'Official Texas DPS Permit Exam (30 Qs)';
      } else if (opts?.category === 'SIGNS_ONLY') {
        pool = shuffle(prioritize(questions.filter((q) => !!q.signId)).slice(0, 20)).map(
          shuffleQuestionOptions
        );
        title = 'Visual Road Signs Drill (20 Qs)';
      } else if (opts?.category && opts.category !== 'ALL') {
        const catPool = prioritize(questions.filter((q) => q.category === opts.category));
        pool = shuffle(opts.length ? catPool.slice(0, opts.length) : catPool).map(
          shuffleQuestionOptions
        );
        title = `${opts.category} Drill`;
      } else {
        const len = opts?.length ?? 15;
        pool = shuffle(prioritize(questions).slice(0, len)).map(shuffleQuestionOptions);
        title = `Texas DL-7 Practice (${pool.length} Qs)`;
      }

      setActiveMode(mode);
      if (opts?.withFeedback !== undefined) {
        setInstantFeedback(opts.withFeedback);
      }
      setSessionTitle(title);
      setQuizQuestions(pool);
      setCurrentIndex(0);
      setSelectedAnswer(null);
      setAnswers([]);
      setElapsedSeconds(0);
      setSaveNotice(null);
      setPhase('active');
    },
    []
  );

  // Timer during active test
  useEffect(() => {
    if (phase !== 'active') return;
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const currentQuestion = quizQuestions[currentIndex];
  const isAnswered = selectedAnswer !== null;
  const isCorrect = isAnswered && selectedAnswer === currentQuestion?.correctAnswer;

  const handleSelectOption = (index: number) => {
    if (!currentQuestion) return;
    if (instantFeedback && isAnswered) return;
    setSelectedAnswer(index);

    if (instantFeedback) {
      const correct = index === currentQuestion.correctAnswer;
      recordAnswer(currentQuestion.id, currentQuestion.category, correct, false);
    }
  };

  const handleNext = async () => {
    if (!currentQuestion || selectedAnswer === null) return;

    const correct = selectedAnswer === currentQuestion.correctAnswer;
    // In Real Exam Mode (no instant feedback), record answer when advancing
    if (!instantFeedback) {
      recordAnswer(currentQuestion.id, currentQuestion.category, correct, false);
    }

    const updatedAnswers: AnswerEntry[] = [
      ...answers,
      { question: currentQuestion, selectedIndex: selectedAnswer, isCorrect: correct },
    ];
    setAnswers(updatedAnswers);

    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
    } else {
      // Finish & save to Supabase
      setPhase('results');
      const total = updatedAnswers.length;
      const finalScore = updatedAnswers.filter((a) => a.isCorrect).length;
      const passingScore = Math.ceil(total * 0.7);
      const passed = finalScore >= passingScore;

      const catStats: Partial<CategoryStatsMap> = {};
      const weakSet = new Set<string>();

      for (const entry of updatedAnswers) {
        const cat = entry.question.category;
        const prev = catStats[cat] || { correct: 0, total: 0 };
        catStats[cat] = {
          correct: prev.correct + (entry.isCorrect ? 1 : 0),
          total: prev.total + 1,
        };
        if (!entry.isCorrect) weakSet.add(cat);
      }

      const res = await saveTestAttempt({
        type: 'practice_test',
        mode: activeMode,
        score: finalScore,
        total,
        passed,
        weakCategories: Array.from(weakSet),
        categoryStats: catStats,
        durationSeconds: elapsedSeconds,
      });

      if (!res.ok) {
        setSaveNotice(`Saved locally, cloud sync note: ${res.error || 'offline'}`);
      } else {
        setSaveNotice('Score synced to your cloud history.');
      }
    }
  };

  // =========================================================================
  // SETUP SCREEN
  // =========================================================================
  if (phase === 'setup') {
    return (
      <div className="quiz-setup animate-in">
        <div className="quiz-setup-header">
          <span className="pill pill-blue"><ShieldCheck size={14} /> Texas DPS Knowledge Exam Center</span>
          <h1>Choose Your Study Mode</h1>
          <p>
            The official Texas Class C Permit Exam has <strong>30 questions</strong> and requires{' '}
            <strong>70% (21/30)</strong> to pass.
          </p>
        </div>

        <div className="setup-grid">
          {/* Card 1: Official Exam */}
          <div className="surface-card setup-card featured">
            <div className="setup-card-top">
              <span className="pill pill-gold">Recommended</span>
              <span className="pill pill-muted">30 Questions</span>
            </div>
            <h2>Official Texas DPS Permit Exam</h2>
            <p>
              Pulls 30 weighted questions across all 6 Texas Driver Handbook (DL-7) categories—including
              visual road signs, Teen GDL rules, Move Over/Slow Down, and parking distances.
            </p>

            <div className="feedback-toggle">
              <button
                type="button"
                className={`toggle-opt ${!instantFeedback ? 'active' : ''}`}
                onClick={() => setInstantFeedback(false)}
              >
                <EyeOff size={16} />
                <div>
                  <strong>Real DPS Kiosk Mode (Recommended)</strong>
                  <span>No hints until final grade — just like DPS</span>
                </div>
              </button>
              <button
                type="button"
                className={`toggle-opt ${instantFeedback ? 'active' : ''}`}
                onClick={() => setInstantFeedback(true)}
              >
                <Eye size={16} />
                <div>
                  <strong>Coach Mode</strong>
                  <span>See explanation immediately after each question</span>
                </div>
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg w-full"
              onClick={() => startExam('exam', { withFeedback: instantFeedback })}
            >
              Start 30-Question DPS Exam
              <ArrowRight size={18} />
            </button>
          </div>

          {/* Card 2: Topic Practice & Visual Signs */}
          <div className="surface-card setup-card">
            <div className="setup-card-top">
              <span className="pill pill-blue"><SlidersHorizontal size={14} /> Focused Practice</span>
              <span className="pill pill-muted">Instant Feedback</span>
            </div>
            <h2>Topic &amp; Road Sign Drill</h2>
            <p>Zero in on one specific Texas DPS topic—like Teen GDL laws, parking distances, or visual road signs.</p>

            <div className="drill-controls">
              <label className="drill-label">
                <span>Topic</span>
                <select
                  className="drill-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as Category | 'ALL' | 'SIGNS_ONLY')}
                >
                  <option value="ALL">All Texas DL-7 Topics ({questions.length} Qs)</option>
                  <option value="SIGNS_ONLY">
                    Visual Road Signs Only ({questions.filter((q) => !!q.signId).length} Qs)
                  </option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({questions.filter((q) => q.category === cat).length} Qs)
                    </option>
                  ))}
                </select>
              </label>

              {selectedCategory !== 'SIGNS_ONLY' && (
                <div className="drill-label">
                  <span>Question Count</span>
                  <div className="length-pills">
                    {[10, 15, 25].map((len) => (
                      <button
                        key={len}
                        type="button"
                        className={`len-pill ${drillLength === len ? 'active' : ''}`}
                        onClick={() => setDrillLength(len)}
                      >
                        {len} Qs
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="setup-btn-stack">
              <button
                type="button"
                className="btn btn-gold btn-lg w-full"
                onClick={() =>
                  startExam('topic_drill', {
                    category: selectedCategory,
                    length: drillLength,
                    withFeedback: true,
                  })
                }
              >
                Start Topic Drill
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="btn btn-secondary w-full"
                onClick={() =>
                  startExam('topic_drill', { category: 'SIGNS_ONLY', withFeedback: true })
                }
              >
                <Layers size={16} />
                Visual Road Signs Quiz (20 of {questions.filter((q) => !!q.signId).length} Signs)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RESULTS SCREEN
  // =========================================================================
  if (phase === 'results') {
    const total = answers.length;
    const score = answers.filter((a) => a.isCorrect).length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passingScore = Math.ceil(total * 0.7);
    const passed = score >= passingScore;
    const missedEntries = answers.filter((a) => !a.isCorrect);

    // Per-category breakdown for this run
    const catBreakdown = CATEGORIES.map((cat) => {
      const catAnswers = answers.filter((a) => a.question.category === cat);
      if (catAnswers.length === 0) return null;
      const correct = catAnswers.filter((a) => a.isCorrect).length;
      return {
        category: cat,
        correct,
        total: catAnswers.length,
        pct: Math.round((correct / catAnswers.length) * 100),
      };
    }).filter(Boolean) as { category: Category; correct: number; total: number; pct: number }[];

    return (
      <div className="quiz-results animate-in">
        <div className={`surface-card results-hero ${passed ? 'passed' : 'failed'}`}>
          <div className={`results-badge-icon ${passed ? 'good' : 'low'}`}>
            {passed ? <CheckCircle2 size={46} /> : <XCircle size={46} />}
          </div>
          <span className={`pill ${passed ? 'pill-green' : 'pill-red'}`}>
            {passed ? 'PASSED · TEXAS DPS BENCHMARK MET' : 'NEEDS PRACTICE · 70% REQUIRED'}
          </span>
          <h1>{passed ? 'Great Job — You Passed!' : 'Keep Practicing — Almost There!'}</h1>
          <div className="results-score-row">
            <span className="big-pct">{percentage}%</span>
            <span className="score-frac">
              {score} / {total} correct · Time {formatTime(elapsedSeconds)}
            </span>
          </div>
          <p className="results-summary">
            {passed
              ? 'Strong score! Aim to pass 3 full 30-question exams in a row at 85%+ before test day.'
              : `You needed ${passingScore} correct (70%). Review the missed questions below—they've been saved to your Weak Areas Drill!`}
          </p>
          {saveNotice && <div className="save-notice">{saveNotice}</div>}

          <div className="results-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() =>
                startExam(activeMode, {
                  category: selectedCategory,
                  length: drillLength,
                  withFeedback: instantFeedback,
                })
              }
            >
              <RefreshCw size={18} />
              Take Fresh {activeMode === 'exam' ? 'DPS Exam' : 'Drill'}
            </button>
            {missedEntries.length > 0 && (
              <button
                type="button"
                className="btn btn-gold btn-lg"
                onClick={() => navigate('/review')}
              >
                <AlertTriangle size={18} />
                Drill Missed Questions
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/')}>
              <Home size={18} />
              Dashboard
            </button>
          </div>
        </div>

        {/* Category Breakdown */}
        {catBreakdown.length > 1 && (
          <section className="surface-card results-panel">
            <h2>Score by Texas DPS Category</h2>
            <div className="results-cat-grid">
              {catBreakdown.map((item) => (
                <div key={item.category} className="results-cat-item">
                  <div className="results-cat-top">
                    <span>{item.category}</span>
                    <strong>
                      {item.correct}/{item.total} ({item.pct}%)
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${item.pct >= 80 ? 'good' : item.pct >= 70 ? 'warn' : 'low'}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Missed Questions Review */}
        {missedEntries.length > 0 && (
          <section className="surface-card results-panel">
            <h2>Review Missed Questions ({missedEntries.length})</h2>
            <div className="missed-review-list">
              {missedEntries.map((entry, idx) => {
                const sign = entry.question.signId ? getSignById(entry.question.signId) : undefined;
                return (
                  <div key={entry.question.id} className="missed-review-card">
                    <div className="missed-meta">
                      <span className="pill pill-red">Missed #{idx + 1}</span>
                      <span className="pill pill-muted">{entry.question.category}</span>
                      {entry.question.handbookRef && (
                        <span className="handbook-ref">{entry.question.handbookRef}</span>
                      )}
                    </div>
                    {sign && (
                      <div className="missed-sign-thumb">
                        <img src={sign.imageUrl} alt={sign.name} />
                      </div>
                    )}
                    <h3>{entry.question.question}</h3>
                    <div className="missed-compare">
                      <div className="ans-row wrong">
                        <XCircle size={16} />
                        <span>
                          <strong>Your answer:</strong> {entry.question.options[entry.selectedIndex]}
                        </span>
                      </div>
                      <div className="ans-row right">
                        <CheckCircle2 size={16} />
                        <span>
                          <strong>Correct answer:</strong>{' '}
                          {entry.question.options[entry.question.correctAnswer]}
                        </span>
                      </div>
                    </div>
                    <p className="missed-exp">
                      <strong>Texas DL-7 Note:</strong> {entry.question.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  // =========================================================================
  // ACTIVE QUIZ SCREEN
  // =========================================================================
  if (!currentQuestion) return null;

  const currentSign = currentQuestion.signId ? getSignById(currentQuestion.signId) : undefined;
  const progressPct = ((currentIndex + (isAnswered ? 1 : 0)) / quizQuestions.length) * 100;
  const runningScore =
    answers.filter((a) => a.isCorrect).length + (instantFeedback && isCorrect ? 1 : 0);

  return (
    <div className="quiz-active animate-in">
      <div className="quiz-topbar">
        <div className="quiz-topbar-left">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPhase('setup')}>
            Exit
          </button>
          <span className="quiz-session-title">{sessionTitle}</span>
        </div>

        <div className="quiz-topbar-right">
          <span className="pill pill-muted">
            <Clock size={14} /> {formatTime(elapsedSeconds)}
          </span>
          {instantFeedback && (
            <span className="pill pill-blue">
              Score: {runningScore} / {currentIndex + (isAnswered ? 1 : 0)}
            </span>
          )}
          <span className="pill pill-gold">
            Q {currentIndex + 1} / {quizQuestions.length}
          </span>
        </div>
      </div>

      <div className="progress-track quiz-progress-bar">
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="surface-card question-stage">
        <div className="question-meta-row">
          <span className="pill pill-blue">{currentQuestion.category}</span>
          {currentQuestion.handbookRef && (
            <span className="handbook-ref">
              <BookOpen size={13} /> {currentQuestion.handbookRef}
            </span>
          )}
        </div>

        {currentSign && (
          <div className="quiz-sign-showcase">
            <img src={currentSign.imageUrl} alt="Texas road sign" className="quiz-sign-img" />
          </div>
        )}

        <h2 className="question-prompt">{currentQuestion.question}</h2>

        <div className="options-stack">
          {currentQuestion.options.map((opt, idx) => {
            let cls = 'option-card';
            if (instantFeedback && isAnswered) {
              if (idx === currentQuestion.correctAnswer) cls += ' correct';
              else if (idx === selectedAnswer) cls += ' incorrect';
              else cls += ' faded';
            } else if (!instantFeedback && idx === selectedAnswer) {
              cls += ' selected';
            }

            return (
              <button
                key={idx}
                type="button"
                className={cls}
                onClick={() => handleSelectOption(idx)}
                disabled={instantFeedback && isAnswered}
              >
                <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                <span className="opt-copy">{opt}</span>
                {instantFeedback && isAnswered && idx === currentQuestion.correctAnswer && (
                  <CheckCircle2 size={20} className="opt-status good" />
                )}
                {instantFeedback && isAnswered && idx === selectedAnswer && idx !== currentQuestion.correctAnswer && (
                  <XCircle size={20} className="opt-status bad" />
                )}
              </button>
            );
          })}
        </div>

        {instantFeedback && isAnswered && (
          <div className={`coach-box ${isCorrect ? 'good' : 'bad'}`}>
            <div className="coach-head">
              {isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <strong>{isCorrect ? 'Correct!' : 'Not quite — remember this for test day:'}</strong>
            </div>
            <p>{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      <div className="quiz-bottom-bar">
        <span className="mode-indicator">
          {instantFeedback ? 'Coach Mode (Instant Feedback)' : 'Real DPS Kiosk Mode (Graded at End)'}
        </span>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          disabled={!isAnswered}
          onClick={handleNext}
        >
          {currentIndex === quizQuestions.length - 1 ? 'Finish & Grade Exam' : 'Next Question'}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default Quiz;
