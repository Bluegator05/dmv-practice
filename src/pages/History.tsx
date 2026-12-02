import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  PlayCircle,
  Car,
  ClipboardCheck,
} from 'lucide-react';
import { useProgressStore, type AttemptMode } from '../store/progress';
import './History.css';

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

const History: React.FC = () => {
  const navigate = useNavigate();
  const { history, hydrated } = useProgressStore();

  if (!hydrated) {
    return (
      <div className="history-loading">
        <div className="spinner" />
        <p>Loading your cloud study history...</p>
      </div>
    );
  }

  const testRecords = history.filter((r) => r.type === 'practice_test');
  const simRecords = history.filter((r) => r.type === 'simulator');
  const passCount = testRecords.filter((r) => r.passed).length;
  const avgPct = testRecords.length
    ? Math.round(
        (testRecords.reduce((sum, r) => sum + r.score / Math.max(1, r.total), 0) /
          testRecords.length) *
          100
      )
    : 0;

  return (
    <div className="history-page animate-in">
      <div className="history-header">
        <div>
          <span className="pill pill-blue">
            <TrendingUp size={14} /> Cloud-Synced Progress
          </span>
          <h1>Score History</h1>
          <p>Every practice exam, topic drill, sign blitz, and driving simulation saved to Supabase.</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/quiz?mode=exam')}
        >
          <PlayCircle size={17} /> Take New DPS Exam
        </button>
      </div>

      {/* Summary Strip */}
      <div className="history-summary-grid">
        <div className="surface-card h-stat">
          <span>Total Attempts</span>
          <strong>{history.length}</strong>
        </div>
        <div className="surface-card h-stat">
          <span>Exams &amp; Drills Passed</span>
          <strong className="good">{passCount} / {testRecords.length}</strong>
        </div>
        <div className="surface-card h-stat">
          <span>Average Test Score</span>
          <strong>{testRecords.length > 0 ? `${avgPct}%` : '—'}</strong>
        </div>
      </div>

      <div className="history-columns">
        {/* Practice Exams & Drills */}
        <section className="history-col">
          <h2 className="history-col-title">
            <ClipboardCheck size={19} /> Knowledge Exams &amp; Drills ({testRecords.length})
          </h2>

          {testRecords.length === 0 ? (
            <div className="surface-card history-empty">
              <p>No exams or drills recorded yet. Take your first 30-question Texas DPS practice test!</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/quiz?mode=exam')}
              >
                Start Exam
              </button>
            </div>
          ) : (
            <div className="history-list">
              {testRecords.map((rec) => {
                const pct = Math.round((rec.score / Math.max(1, rec.total)) * 100);
                const dt = new Date(rec.created_at);
                return (
                  <div
                    key={rec.id}
                    className={`surface-card history-card ${rec.passed ? 'passed' : 'failed'}`}
                  >
                    <div className="history-card-top">
                      <div>
                        <span className="pill pill-muted">{modeLabel(rec.mode, rec.type)}</span>
                        <div className="history-score-line">
                          <strong>{pct}%</strong>
                          <span>({rec.score} / {rec.total})</span>
                        </div>
                      </div>
                      <span className={`pill ${rec.passed ? 'pill-green' : 'pill-red'}`}>
                        {rec.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {rec.passed ? 'Passed' : 'Practice Needed'}
                      </span>
                    </div>

                    <div className="history-time">
                      <Clock size={13} />
                      <span>
                        {dt.toLocaleDateString()} at{' '}
                        {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {rec.weak_categories && rec.weak_categories.length > 0 && (
                      <div className="history-weak-tags">
                        <span className="weak-label">Missed topics:</span>
                        {rec.weak_categories.slice(0, 3).map((cat) => (
                          <span key={cat} className="pill pill-red">{cat}</span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Driving Simulator */}
        <section className="history-col">
          <h2 className="history-col-title">
            <Car size={19} /> Driving Simulator Runs ({simRecords.length})
          </h2>

          {simRecords.length === 0 ? (
            <div className="surface-card history-empty">
              <p>No driving simulator sessions yet. Practice real Texas road decisions!</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/driving')}
              >
                Launch Simulator
              </button>
            </div>
          ) : (
            <div className="history-list">
              {simRecords.map((rec) => {
                const pct = Math.round((rec.score / Math.max(1, rec.total)) * 100);
                const dt = new Date(rec.created_at);
                return (
                  <div
                    key={rec.id}
                    className={`surface-card history-card ${rec.passed ? 'passed' : 'failed'}`}
                  >
                    <div className="history-card-top">
                      <div>
                        <span className="pill pill-muted">Road Scenarios</span>
                        <div className="history-score-line">
                          <strong>{pct}%</strong>
                          <span>({rec.score} / {rec.total})</span>
                        </div>
                      </div>
                      <span className={`pill ${rec.passed ? 'pill-green' : 'pill-gold'}`}>
                        {rec.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {rec.passed ? 'Safe Driver' : 'Needs Review'}
                      </span>
                    </div>
                    <div className="history-time">
                      <Clock size={13} />
                      <span>
                        {dt.toLocaleDateString()} at{' '}
                        {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default History;
