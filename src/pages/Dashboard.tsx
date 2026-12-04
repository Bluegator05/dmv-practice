import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  Layers,
  Target,
  Trophy,
  Flame,
  AlertCircle,
  BookOpen,
  Car,
  TrendingUp,
  CheckCircle2,
  Circle,
  ArrowRight,
  SlidersHorizontal,
  ShieldCheck,
  MapPin,
  Users,
} from 'lucide-react';
import { CATEGORIES, questions } from '../data/questions';
import { signs } from '../data/signs';
import { TEXAS_PERMIT_CHECKLIST, TEXAS_ROAD_TEST_PREVIEW } from '../data/texasPermitInfo';
import { useProgressStore, computePermitReadiness } from '../store/progress';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const {
    history,
    linkedStudents,
    missedQuestions,
    masteredQuestions,
    masteredSigns,
    permitChecklist,
    categoryAccuracy,
    toggleChecklistItem,
  } = useProgressStore();

  const readiness = useMemo(
    () => computePermitReadiness(history, categoryAccuracy, masteredQuestions.length),
    [history, categoryAccuracy, masteredQuestions.length]
  );

  const checklistCompleted = TEXAS_PERMIT_CHECKLIST.filter((i) => permitChecklist[i.id]).length;
  const ringRadius = 50;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - readiness.readinessPercent / 100);

  return (
    <div className="dash-page animate-in">
      {linkedStudents.length > 0 && (
        <button
          type="button"
          className="surface-card parent-banner"
          onClick={() => navigate('/parent')}
        >
          <div className="parent-banner-left">
            <div className="parent-banner-icon">
              <Users size={22} />
            </div>
            <div>
              <span className="pill pill-gold">Parent Dashboard Ready</span>
              <h3>Review {linkedStudents[0].student_name}&apos;s Texas DPS Permit Progress</h3>
              <p>See live exam scores, readiness gauge, weak topics, and missed questions to quiz together.</p>
            </div>
          </div>
          <span className="btn btn-gold">
            Open Parent View <ArrowRight size={16} />
          </span>
        </button>
      )}

      {/* Hero Readiness Banner */}
      <section className="dash-hero surface-card">
        <div className="dash-hero-copy">
          <div className="dash-hero-badges">
            <span className="pill pill-blue">
              <ShieldCheck size={14} /> Texas Class C Permit Prep
            </span>
            {readiness.isPermitReady ? (
              <span className="pill pill-green">
                <Trophy size={14} /> Permit Ready!
              </span>
            ) : (
              <span className="pill pill-gold">
                Goal: 3 Passing Exams (70%+ · 21/30)
              </span>
            )}
          </div>

          <h1 className="dash-title">
            {readiness.isPermitReady
              ? "You're Ready for the Texas DPS Permit Test!"
              : readiness.examsTaken === 0
              ? "Let's Get That Texas Learner's Permit."
              : 'Keep Going — You Are Building Real Mastery.'}
          </h1>

          <p className="dash-subtitle">
            {readiness.weakestCategory
              ? `Focus tip: Practice "${readiness.weakestCategory.category}" (${readiness.weakestCategory.percent}% accuracy) to lock in a confident first-try pass.`
              : `Study all ${questions.length} Texas Driver Handbook (DL-7) questions and ${signs.length} road signs. Every score syncs across your devices.`}
          </p>

          <div className="dash-hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/quiz?mode=exam')}
            >
              <PlayCircle size={20} />
              Start Official 30-Q DPS Exam
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => navigate('/quiz')}
            >
              <SlidersHorizontal size={18} />
              Topic Practice
            </button>
          </div>
        </div>

        <div className="dash-ring-panel">
          <div className="readiness-ring-wrap">
            <svg className="readiness-ring" viewBox="0 0 120 120" aria-label="Permit readiness gauge">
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
            <strong>{readiness.passingStreak} / 3</strong> passing exam streak
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="dash-stats-grid">
        <div className="stat-tile surface-card">
          <div className="stat-icon blue"><Target size={20} /></div>
          <div>
            <span className="stat-label">Best DPS Exam</span>
            <strong className="stat-num">
              {readiness.examsTaken > 0 ? `${readiness.bestExamPercent}%` : '—'}
              {readiness.examsTaken > 0 && (
                <small> ({readiness.bestExamScore}/30)</small>
              )}
            </strong>
          </div>
        </div>

        <div className="stat-tile surface-card">
          <div className="stat-icon gold"><Flame size={20} /></div>
          <div>
            <span className="stat-label">Full Exams Taken</span>
            <strong className="stat-num">
              {readiness.examsTaken}
              {readiness.recentAvgPercent > 0 && <small> · Avg {readiness.recentAvgPercent}%</small>}
            </strong>
          </div>
        </div>

        <div className="stat-tile surface-card">
          <div className="stat-icon green"><Layers size={20} /></div>
          <div>
            <span className="stat-label">Road Signs Mastered</span>
            <strong className="stat-num">
              {masteredSigns.length} <small>/ {signs.length}</small>
            </strong>
          </div>
        </div>

        <button
          type="button"
          className="stat-tile surface-card clickable"
          onClick={() => navigate('/review')}
        >
          <div className="stat-icon red"><AlertCircle size={20} /></div>
          <div>
            <span className="stat-label">Missed to Clear</span>
            <strong className="stat-num">
              {missedQuestions.length} <small>{missedQuestions.length === 1 ? 'question' : 'questions'}</small>
            </strong>
          </div>
        </button>
      </section>

      {/* Study Modes */}
      <section className="dash-section">
        <div className="section-head">
          <h2>Permit Study Modes</h2>
          <span className="section-hint">Master the Texas Driver Handbook (DL-7) step by step</span>
        </div>

        <div className="modes-grid">
          <button type="button" className="mode-tile surface-card accent-blue" onClick={() => navigate('/quiz?mode=exam')}>
            <div className="mode-top">
              <div className="mode-icon blue"><PlayCircle size={24} /></div>
              <span className="pill pill-blue">30 Questions</span>
            </div>
            <h3>Official DPS Exam</h3>
            <p>Weighted across all 6 Texas categories with visual road signs and 70% pass score.</p>
            <span className="mode-cta">Take Exam <ArrowRight size={15} /></span>
          </button>

          <button type="button" className="mode-tile surface-card accent-gold" onClick={() => navigate('/flashcards')}>
            <div className="mode-top">
              <div className="mode-icon gold"><Layers size={24} /></div>
              <span className="pill pill-gold">{signs.length} TX Signs</span>
            </div>
            <h3>Road Signs &amp; Blitz Quiz</h3>
            <p>Flip through MUTCD signs with shape/color tips or test yourself in a rapid sign quiz.</p>
            <span className="mode-cta">Study Signs <ArrowRight size={15} /></span>
          </button>

          <button
            type="button"
            className="mode-tile surface-card accent-red"
            onClick={() => navigate('/review')}
          >
            <div className="mode-top">
              <div className="mode-icon red"><AlertCircle size={24} /></div>
              <span className={`pill ${missedQuestions.length > 0 ? 'pill-red' : 'pill-green'}`}>
                {missedQuestions.length > 0 ? `${missedQuestions.length} To Clear` : 'All Clear'}
              </span>
            </div>
            <h3>Weak Areas Drill</h3>
            <p>Re-test every question you missed—answer it right to mark it mastered and clear it.</p>
            <span className="mode-cta">Start Drill <ArrowRight size={15} /></span>
          </button>

          <button type="button" className="mode-tile surface-card accent-indigo" onClick={() => navigate('/study')}>
            <div className="mode-top">
              <div className="mode-icon indigo"><BookOpen size={24} /></div>
              <span className="pill pill-muted">{questions.length} Qs</span>
            </div>
            <h3>DL-7 Question Bank</h3>
            <p>Search and filter every Texas law, parking distance, Teen GDL rule, and handbook tip.</p>
            <span className="mode-cta">Browse Bank <ArrowRight size={15} /></span>
          </button>

          <button type="button" className="mode-tile surface-card accent-green" onClick={() => navigate('/driving')}>
            <div className="mode-top">
              <div className="mode-icon green"><Car size={24} /></div>
              <span className="pill pill-green">10 Scenarios</span>
            </div>
            <h3>Driving Simulator</h3>
            <p>Practice real Texas road decisions—school buses, fog, highway merges, and 4-way stops.</p>
            <span className="mode-cta">Start Drive <ArrowRight size={15} /></span>
          </button>

          <button type="button" className="mode-tile surface-card" onClick={() => navigate('/history')}>
            <div className="mode-top">
              <div className="mode-icon muted"><TrendingUp size={24} /></div>
              <span className="pill pill-muted">{history.length} Runs</span>
            </div>
            <h3>Score History</h3>
            <p>Review every synced practice test, topic drill, and simulator score over time.</p>
            <span className="mode-cta">View History <ArrowRight size={15} /></span>
          </button>
        </div>
      </section>

      {/* Two-Column Lower Section: Category Mastery + Texas Permit Day Checklist */}
      <div className="dash-two-col">
        <section className="surface-card dash-panel">
          <div className="panel-head">
            <div>
              <h2>Texas DPS Category Mastery</h2>
              <p className="panel-sub">Aim for 80%+ in every official exam category</p>
            </div>
          </div>

          <div className="category-list">
            {CATEGORIES.map((cat) => {
              const stat = categoryAccuracy[cat] || { correct: 0, total: 0 };
              const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
              const fillClass = stat.total === 0 ? '' : pct >= 80 ? 'good' : pct >= 65 ? 'warn' : 'low';
              return (
                <div key={cat} className="cat-row">
                  <div className="cat-row-top">
                    <span className="cat-name">{cat}</span>
                    <div className="cat-row-right">
                      <span className="cat-score">
                        {stat.total > 0 ? `${pct}% (${stat.correct}/${stat.total})` : 'Not practiced'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/quiz?mode=topic&category=${encodeURIComponent(cat)}`)}
                      >
                        Drill
                      </button>
                    </div>
                  </div>
                  <div className="progress-track">
                    <div className={`progress-fill ${fillClass}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="surface-card dash-panel">
          <div className="panel-head">
            <div>
              <h2>Texas Teen Permit Day Checklist</h2>
              <p className="panel-sub">What to bring to your Texas DPS appointment</p>
            </div>
            <span className="pill pill-gold">
              {checklistCompleted} / {TEXAS_PERMIT_CHECKLIST.length}
            </span>
          </div>

          <div className="checklist-items">
            {TEXAS_PERMIT_CHECKLIST.map((item) => {
              const checked = !!permitChecklist[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`checklist-row ${checked ? 'checked' : ''}`}
                  onClick={() => toggleChecklistItem(item.id)}
                >
                  <span className="check-icon">
                    {checked ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </span>
                  <div className="check-copy">
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Phase 2 Preview: Road Test Roadmap */}
      <section className="surface-card road-preview-card">
        <div className="road-preview-head">
          <div className="pill pill-blue"><MapPin size={14} /> Step 2 After Permit</div>
          <h2>Path from Learner License to Texas Provisional License</h2>
          <p>Once she passes the permit test, here is the exact Texas GDL roadmap leading to her driving skills road test.</p>
        </div>
        <div className="road-steps-grid">
          {TEXAS_ROAD_TEST_PREVIEW.map((step, idx) => (
            <div key={step.title} className="road-step">
              <span className="road-step-num">{idx + 1}</span>
              <h4>{step.title}</h4>
              <p>{step.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
