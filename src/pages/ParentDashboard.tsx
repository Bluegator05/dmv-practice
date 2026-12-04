import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  RefreshCw,
  Trophy,
  Target,
  Flame,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Circle,
  Clock,
  Layers,
  BookOpen,
  ShieldCheck,
  TrendingUp,
  Eye,
  EyeOff,
  Timer,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getLocalDateKey } from '../lib/useActiveStudyTimer';
import { CATEGORIES, questions, type Category } from '../data/questions';
import { signs, getSignById } from '../data/signs';
import { TEXAS_PERMIT_CHECKLIST } from '../data/texasPermitInfo';
import {
  useProgressStore,
  computePermitReadiness,
  createEmptyCategoryStats,
  type AttemptMode,
  type CategoryStatsMap,
  type ProgressRecord,
} from '../store/progress';
import './ParentDashboard.css';

interface StudySessionDay {
  study_date: string;
  active_seconds: number;
  updated_at: string;
}

interface StudentSnapshot {
  history: ProgressRecord[];
  missedQuestions: string[];
  masteredQuestions: string[];
  masteredSigns: string[];
  permitChecklist: Record<string, boolean>;
  categoryAccuracy: CategoryStatsMap;
  studySessions: StudySessionDay[];
  lastUpdated: string | null;
}

const formatDuration = (totalSeconds: number): string => {
  if (!totalSeconds || totalSeconds < 60) {
    return totalSeconds > 0 ? `${totalSeconds}s` : '0m';
  }
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hrs > 0) {
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }
  return `${mins}m`;
};

const formatCompactDuration = (totalSeconds: number): string => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
};

const VALID_QUESTION_IDS = new Set(questions.map((q) => q.id));

const parseCategoryAccuracy = (raw: unknown): CategoryStatsMap => {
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

const modeLabel = (mode: AttemptMode, type: 'practice_test' | 'simulator'): string => {
  if (type === 'simulator' || mode === 'simulator') return 'Driving Simulator';
  switch (mode) {
    case 'exam':
      return 'Official DPS Exam';
    case 'topic_drill':
      return 'Topic Drill';
    case 'sign_quiz':
      return 'Sign Blitz Quiz';
    case 'weak_review':
      return 'Weak Areas Drill';
    default:
      return 'Practice Test';
  }
};

const formatRelativeDate = (iso: string | null): string => {
  if (!iso) return 'No activity recorded yet';
  const dt = new Date(iso);
  const diffMs = Date.now() - dt.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Active just now';
  if (diffMin < 60) return `Active ${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Active ${diffHr}h ago`;
  return `Last active ${dt.toLocaleDateString()} at ${dt.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
};

const ParentDashboard: React.FC = () => {
  const { linkedStudents, hydrated } = useProgressStore();
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [snapshot, setSnapshot] = useState<StudentSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missedFilter, setMissedFilter] = useState<Category | 'ALL'>('ALL');
  const [showQuizAnswers, setShowQuizAnswers] = useState(true);

  const activeStudent = useMemo(() => {
    if (linkedStudents.length === 0) return null;
    return linkedStudents.find((s) => s.student_id === selectedStudentId) || linkedStudents[0];
  }, [linkedStudents, selectedStudentId]);

  const fetchStudentData = useCallback(async (studentId: string, isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const [historyRes, studyRes, sessionsRes] = await Promise.all([
        supabase
          .from('user_progress')
          .select('id, type, mode, score, total, passed, weak_categories, category_stats, duration_seconds, created_at')
          .eq('user_id', studentId)
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('user_study_state')
          .select('missed_questions, mastered_questions, mastered_signs, permit_checklist, category_accuracy, updated_at')
          .eq('user_id', studentId)
          .maybeSingle(),
        supabase
          .from('user_study_sessions')
          .select('study_date, active_seconds, updated_at')
          .eq('user_id', studentId)
          .order('study_date', { ascending: false })
          .limit(90),
      ]);

      if (historyRes.error) throw historyRes.error;
      if (studyRes.error) throw studyRes.error;
      if (sessionsRes.error) throw sessionsRes.error;

      const history: ProgressRecord[] = (historyRes.data || []).map((r) => ({
        id: r.id,
        type: r.type,
        mode: (r.mode as AttemptMode) || (r.type === 'simulator' ? 'simulator' : 'exam'),
        score: r.score,
        total: r.total,
        passed: r.passed,
        weak_categories: Array.isArray(r.weak_categories) ? r.weak_categories : [],
        category_stats:
          r.category_stats && typeof r.category_stats === 'object'
            ? (r.category_stats as Partial<CategoryStatsMap>)
            : {},
        duration_seconds: Number(r.duration_seconds) || 0,
        created_at: r.created_at,
      }));

      const studySessions: StudySessionDay[] = (sessionsRes.data || []).map((s) => ({
        study_date: s.study_date,
        active_seconds: Number(s.active_seconds) || 0,
        updated_at: s.updated_at,
      }));

      const missedQuestions = (studyRes.data?.missed_questions || []).filter((id: string) =>
        VALID_QUESTION_IDS.has(id)
      );
      const masteredQuestions = (studyRes.data?.mastered_questions || []).filter((id: string) =>
        VALID_QUESTION_IDS.has(id)
      );

      const candidateTimes = [
        history[0]?.created_at,
        studyRes.data?.updated_at,
        studySessions[0]?.updated_at,
      ].filter(Boolean) as string[];
      candidateTimes.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
      const lastUpdated = candidateTimes[0] || null;

      setSnapshot({
        history,
        missedQuestions,
        masteredQuestions,
        masteredSigns: studyRes.data?.mastered_signs || [],
        permitChecklist: (studyRes.data?.permit_checklist as Record<string, boolean>) || {},
        categoryAccuracy: parseCategoryAccuracy(studyRes.data?.category_accuracy),
        studySessions,
        lastUpdated,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load student progress.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!activeStudent) {
      setLoading(false);
      return;
    }
    fetchStudentData(activeStudent.student_id, false);
  }, [hydrated, activeStudent, fetchStudentData]);

  if (!hydrated || loading) {
    return (
      <div className="parent-loading">
        <div className="spinner" />
        <p>Loading student progress...</p>
      </div>
    );
  }

  if (!activeStudent) {
    return (
      <div className="parent-page animate-in">
        <div className="surface-card parent-empty">
          <Users size={42} className="parent-empty-icon" />
          <h1>Parent Review Dashboard</h1>
          <p>
            No student accounts are linked to this login yet. Sign in with the parent account to view
            linked teen progress.
          </p>
        </div>
      </div>
    );
  }

  const data: StudentSnapshot = snapshot || {
    history: [],
    missedQuestions: [],
    masteredQuestions: [],
    masteredSigns: [],
    permitChecklist: {},
    categoryAccuracy: createEmptyCategoryStats(),
    studySessions: [],
    lastUpdated: null,
  };

  // Compute Active Study Time metrics (Today, Last 7 Days, All-Time + 7-day chart)
  const sessionMap = new Map(data.studySessions.map((s) => [s.study_date, s.active_seconds]));
  const todayKey = getLocalDateKey();
  const todaySeconds = sessionMap.get(todayKey) || 0;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = getLocalDateKey(d);
    const secs = sessionMap.get(key) || 0;
    const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
    return { key, weekday, seconds: secs, minutes: Math.round(secs / 60), isToday: key === todayKey };
  });

  const last7Seconds = last7Days.reduce((sum, d) => sum + d.seconds, 0);
  const activeDaysLast7 = last7Days.filter((d) => d.seconds >= 60).length;
  const totalStudySeconds = data.studySessions.reduce((sum, s) => sum + s.active_seconds, 0);
  const maxDaySeconds = Math.max(600, ...last7Days.map((d) => d.seconds)); // at least 10m scale

  const readiness = computePermitReadiness(
    data.history,
    data.categoryAccuracy,
    data.masteredQuestions.length
  );

  const ringRadius = 50;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - readiness.readinessPercent / 100);

  const testAttempts = data.history.filter((h) => h.type === 'practice_test');
  const recentTrend = [...testAttempts].slice(0, 10).reverse();

  const missedObjects = questions.filter((q) => data.missedQuestions.includes(q.id));
  const filteredMissed =
    missedFilter === 'ALL'
      ? missedObjects
      : missedObjects.filter((q) => q.category === missedFilter);

  const checklistDone = TEXAS_PERMIT_CHECKLIST.filter((i) => data.permitChecklist[i.id]).length;

  return (
    <div className="parent-page animate-in">
      {/* Top Bar */}
      <div className="parent-topbar">
        <div>
          <span className="pill pill-gold">
            <Users size={14} /> Parent Progress Review
          </span>
          <h1>{activeStudent.student_name}&apos;s Texas DPS Prep</h1>
          <p className="parent-last-active">
            <Clock size={14} />
            <span>{formatRelativeDate(data.lastUpdated)}</span>
          </p>
        </div>

        <div className="parent-topbar-actions">
          {linkedStudents.length > 1 && (
            <select
              className="drill-select parent-student-select"
              value={activeStudent.student_id}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              {linkedStudents.map((s) => (
                <option key={s.id} value={s.student_id}>
                  {s.student_name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            disabled={refreshing}
            onClick={() => fetchStudentData(activeStudent.student_id, true)}
          >
            <RefreshCw size={16} className={refreshing ? 'spin-icon' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="login-alert error">{error}</div>}

      {/* Readiness Hero */}
      <section className="surface-card parent-hero">
        <div className="parent-hero-copy">
          <div className="dash-hero-badges">
            <span className="pill pill-blue">
              <ShieldCheck size={14} /> Texas Class C Permit Benchmark: 70% (21/30)
            </span>
            {readiness.isPermitReady ? (
              <span className="pill pill-green">
                <Trophy size={14} /> Ready to Schedule DPS Test!
              </span>
            ) : (
              <span className="pill pill-gold">
                Target: 3 Passing 30-Q Exams in a Row
              </span>
            )}
          </div>

          <h2>
            {readiness.isPermitReady
              ? `${activeStudent.student_name} is Ready for the Permit Exam!`
              : data.history.length === 0 && data.masteredQuestions.length === 0
              ? `${activeStudent.student_name} Hasn't Finished a Practice Test Yet`
              : `${activeStudent.student_name} is Making Progress Toward Permit Readiness`}
          </h2>

          <p className="parent-hero-sub">
            {readiness.weakestCategory
              ? `Best topic to review together tonight: "${readiness.weakestCategory.category}" (${readiness.weakestCategory.percent}% accuracy).`
              : `Once she completes a 30-question Official DPS Exam, her per-category accuracy and weakest topics will highlight right here.`}
          </p>
        </div>

        <div className="dash-ring-panel">
          <div className="readiness-ring-wrap">
            <svg className="readiness-ring" viewBox="0 0 120 120" aria-label="Student readiness">
              <circle cx="60" cy="60" r={ringRadius} className="ring-bg" />
              <circle
                cx="60"
                cy="60"
                r={ringRadius}
                className={`ring-fg ${readiness.isPermitReady ? 'ready' : ''}`}
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="ring-center">
              <span className="ring-value">{readiness.readinessPercent}%</span>
              <span className="ring-label">Readiness</span>
            </div>
          </div>
          <div className="ring-caption">
            <strong>{readiness.passingStreak} / 3</strong> passing streak
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="dash-stats-grid">
        <div className="stat-tile surface-card">
          <div className="stat-icon blue"><Target size={20} /></div>
          <div>
            <span className="stat-label">Best 30-Q Exam</span>
            <strong className="stat-num">
              {readiness.examsTaken > 0 ? `${readiness.bestExamPercent}%` : '—'}
              {readiness.examsTaken > 0 && <small> ({readiness.bestExamScore}/30)</small>}
            </strong>
          </div>
        </div>

        <div className="stat-tile surface-card">
          <div className="stat-icon gold"><Flame size={20} /></div>
          <div>
            <span className="stat-label">Tests Completed</span>
            <strong className="stat-num">
              {data.history.length}
              {readiness.recentAvgPercent > 0 && <small> · Avg {readiness.recentAvgPercent}%</small>}
            </strong>
          </div>
        </div>

        <div className="stat-tile surface-card">
          <div className="stat-icon green"><Layers size={20} /></div>
          <div>
            <span className="stat-label">Mastery Coverage</span>
            <strong className="stat-num">
              {data.masteredQuestions.length}
              <small>/{questions.length} Qs · {data.masteredSigns.length}/{signs.length} signs</small>
            </strong>
          </div>
        </div>

        <div className="stat-tile surface-card">
          <div className="stat-icon red"><AlertCircle size={20} /></div>
          <div>
            <span className="stat-label">Missed to Clear</span>
            <strong className="stat-num">
              {missedObjects.length} <small>questions</small>
            </strong>
          </div>
        </div>
      </section>

      {/* Active Study Time Panel */}
      <section className="surface-card parent-time-card">
        <div className="parent-time-left">
          <div className="panel-head">
            <div>
              <h2>
                <Timer size={19} className="inline-icon" /> Active App Study Time
              </h2>
              <p className="panel-sub">
                Counts only active interaction—automatically pauses when her phone locks, switches apps, or sits idle.
              </p>
            </div>
          </div>

          <div className="time-metrics-row">
            <div className="time-metric">
              <span>Today</span>
              <strong>{formatDuration(todaySeconds)}</strong>
            </div>
            <div className="time-metric">
              <span>Last 7 Days</span>
              <strong>{formatDuration(last7Seconds)}</strong>
              <small>{activeDaysLast7}/7 active days</small>
            </div>
            <div className="time-metric">
              <span>All-Time Total</span>
              <strong>{formatDuration(totalStudySeconds)}</strong>
            </div>
          </div>
        </div>

        <div className="parent-time-chart">
          <div className="time-bars">
            {last7Days.map((day) => {
              const heightPct = day.seconds > 0 ? Math.max(10, Math.round((day.seconds / maxDaySeconds) * 100)) : 0;
              return (
                <div key={day.key} className="time-bar-col" title={`${day.key}: ${formatDuration(day.seconds)}`}>
                  <span className="time-bar-val">
                    {day.seconds > 0 ? formatDuration(day.seconds) : '—'}
                  </span>
                  <div className="time-bar-track">
                    {day.seconds > 0 && (
                      <div
                        className={`time-bar-fill ${day.isToday ? 'today' : ''}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    )}
                  </div>
                  <span className={`time-bar-day ${day.isToday ? 'today' : ''}`}>
                    {day.isToday ? 'Today' : day.weekday}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Score Trend + Category Mastery */}
      <div className="parent-two-col">
        <section className="surface-card parent-panel">
          <div className="panel-head">
            <div>
              <h2><TrendingUp size={18} className="inline-icon" /> Recent Score Trend</h2>
              <p className="panel-sub">Last {recentTrend.length || 0} knowledge tests &amp; drills (dashed line = 70% pass)</p>
            </div>
          </div>

          {recentTrend.length === 0 ? (
            <div className="parent-inline-empty">
              No completed tests or drills yet. Scores will chart here automatically as soon as she finishes her first quiz.
            </div>
          ) : (
            <div className="trend-chart-wrap">
              <div className="trend-pass-line">
                <span>70% Pass</span>
              </div>
              <div className="trend-bars">
                {recentTrend.map((rec) => {
                  const pct = Math.round((rec.score / Math.max(1, rec.total)) * 100);
                  const dt = new Date(rec.created_at);
                  const shortDate = `${dt.getMonth() + 1}/${dt.getDate()}`;
                  return (
                    <div key={rec.id} className="trend-col" title={`${modeLabel(rec.mode, rec.type)}: ${pct}% (${rec.score}/${rec.total})`}>
                      <span className="trend-pct">{pct}%</span>
                      <div className="trend-bar-track">
                        <div
                          className={`trend-bar-fill ${rec.passed ? 'good' : 'low'}`}
                          style={{ height: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                      <span className="trend-date">{shortDate}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section className="surface-card parent-panel">
          <div className="panel-head">
            <div>
              <h2>Texas DPS Category Mastery</h2>
              <p className="panel-sub">Accuracy across all 6 official handbook sections</p>
            </div>
          </div>

          <div className="category-list">
            {CATEGORIES.map((cat) => {
              const stat = data.categoryAccuracy[cat] || { correct: 0, total: 0 };
              const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
              const fillClass = stat.total === 0 ? '' : pct >= 80 ? 'good' : pct >= 65 ? 'warn' : 'low';
              const isWeakest = readiness.weakestCategory?.category === cat;
              return (
                <div key={cat} className="cat-row">
                  <div className="cat-row-top">
                    <span className="cat-name">
                      {cat}
                      {isWeakest && <span className="pill pill-red focus-tag">Focus</span>}
                    </span>
                    <span className="cat-score">
                      {stat.total > 0 ? `${pct}% (${stat.correct}/${stat.total})` : 'Not practiced'}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className={`progress-fill ${fillClass}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Quiz Together: Missed Questions Study Sheet */}
      <section className="surface-card parent-panel">
        <div className="panel-head parent-missed-head">
          <div>
            <h2>
              <BookOpen size={18} className="inline-icon" /> Review Together: {activeStudent.student_name}&apos;s Missed Questions ({missedObjects.length})
            </h2>
            <p className="panel-sub">
              Quiz her out loud on these exact questions—once she answers them right in Weak Areas Drill, they disappear from here.
            </p>
          </div>
          {missedObjects.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowQuizAnswers((v) => !v)}
            >
              {showQuizAnswers ? <EyeOff size={15} /> : <Eye size={15} />}
              {showQuizAnswers ? 'Hide Answers' : 'Show Answers'}
            </button>
          )}
        </div>

        {missedObjects.length === 0 ? (
          <div className="parent-inline-empty good">
            <CheckCircle2 size={20} />
            <span>No unresolved missed questions right now!</span>
          </div>
        ) : (
          <>
            <div className="filter-chips">
              <button
                type="button"
                className={`chip ${missedFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setMissedFilter('ALL')}
              >
                All ({missedObjects.length})
              </button>
              {CATEGORIES.map((cat) => {
                const count = missedObjects.filter((q) => q.category === cat).length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${missedFilter === cat ? 'active' : ''}`}
                    onClick={() => setMissedFilter(cat)}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>

            <div className="parent-missed-grid">
              {filteredMissed.map((q) => {
                const sign = q.signId ? getSignById(q.signId) : undefined;
                return (
                  <div key={q.id} className="parent-missed-card">
                    <div className="parent-missed-meta">
                      <span className="pill pill-red">{q.category}</span>
                      {q.handbookRef && <span className="handbook-ref">{q.handbookRef}</span>}
                    </div>
                    <div className="parent-missed-body">
                      {sign && (
                        <div className="missed-sign-thumb">
                          <img src={sign.imageUrl} alt={sign.name} />
                        </div>
                      )}
                      <h3>{q.question}</h3>
                    </div>
                    {showQuizAnswers && (
                      <div className="parent-missed-answer">
                        <strong>Answer:</strong> {q.options[q.correctAnswer]}
                        <p>{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Bottom Two-Column: Recent Activity Log + DPS Appointment Checklist */}
      <div className="parent-two-col">
        <section className="surface-card parent-panel">
          <div className="panel-head">
            <div>
              <h2>Recent Practice Log</h2>
              <p className="panel-sub">Latest exams, topic drills, sign blitzes &amp; simulator runs</p>
            </div>
            <span className="pill pill-muted">{data.history.length} total</span>
          </div>

          {data.history.length === 0 ? (
            <div className="parent-inline-empty">No completed sessions recorded yet.</div>
          ) : (
            <div className="parent-log-list">
              {data.history.slice(0, 12).map((rec) => {
                const pct = Math.round((rec.score / Math.max(1, rec.total)) * 100);
                const dt = new Date(rec.created_at);
                return (
                  <div key={rec.id} className={`parent-log-row ${rec.passed ? 'passed' : 'failed'}`}>
                    <div>
                      <div className="parent-log-title">
                        <strong>{modeLabel(rec.mode, rec.type)}</strong>
                        <span className="parent-log-time">
                          {dt.toLocaleDateString()} · {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {rec.duration_seconds > 0 && ` · ${formatCompactDuration(rec.duration_seconds)}`}
                        </span>
                      </div>
                      {rec.weak_categories.length > 0 && (
                        <div className="parent-log-weak">
                          Missed: {rec.weak_categories.join(', ')}
                        </div>
                      )}
                    </div>
                    <div className="parent-log-score">
                      <strong>{pct}%</strong>
                      <span className={rec.passed ? 'good' : 'bad'}>
                        {rec.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {rec.score}/{rec.total}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="surface-card parent-panel">
          <div className="panel-head">
            <div>
              <h2>DPS Permit Day Document Checklist</h2>
              <p className="panel-sub">What she has checked off for the Texas DPS appointment</p>
            </div>
            <span className="pill pill-gold">
              {checklistDone} / {TEXAS_PERMIT_CHECKLIST.length}
            </span>
          </div>

          <div className="checklist-items">
            {TEXAS_PERMIT_CHECKLIST.map((item) => {
              const checked = !!data.permitChecklist[item.id];
              return (
                <div key={item.id} className={`checklist-row readonly ${checked ? 'checked' : ''}`}>
                  <span className="check-icon">
                    {checked ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                  </span>
                  <div className="check-copy">
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ParentDashboard;
