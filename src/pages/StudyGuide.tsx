import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { CATEGORIES, questions, type Category } from '../data/questions';
import { getSignById } from '../data/signs';
import { useProgressStore } from '../store/progress';
import './StudyGuide.css';

const StudyGuide: React.FC = () => {
  const { missedQuestions, masteredQuestions } = useProgressStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'ALL' | 'MISSED' | 'VISUAL'>('ALL');
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return questions.filter((item) => {
      if (categoryFilter === 'MISSED' && !missedQuestions.includes(item.id)) return false;
      if (categoryFilter === 'VISUAL' && !item.signId) return false;
      if (
        categoryFilter !== 'ALL' &&
        categoryFilter !== 'MISSED' &&
        categoryFilter !== 'VISUAL' &&
        item.category !== categoryFilter
      ) {
        return false;
      }
      if (!qLower) return true;
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.explanation.toLowerCase().includes(qLower) ||
        item.options[item.correctAnswer].toLowerCase().includes(qLower) ||
        (item.handbookRef && item.handbookRef.toLowerCase().includes(qLower))
      );
    });
  }, [search, categoryFilter, missedQuestions]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="study-page animate-in">
      <div className="study-header">
        <div>
          <span className="pill pill-blue">
            <BookOpen size={14} /> Official Texas Driver Handbook (DL-7)
          </span>
          <h1>Texas DPS Question Bank</h1>
          <p>
            Search and review all <strong>{questions.length}</strong> verified Texas Class C permit questions.
            Toggle <strong>Self-Quiz Mode</strong> to hide answers while studying.
          </p>
        </div>

        <button
          type="button"
          className={`btn ${hideAnswers ? 'btn-gold' : 'btn-secondary'}`}
          onClick={() => {
            setHideAnswers((h) => !h);
            setRevealedIds({});
          }}
        >
          {hideAnswers ? <Eye size={16} /> : <EyeOff size={16} />}
          {hideAnswers ? 'Show All Answers' : 'Hide Answers (Self-Test)'}
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="surface-card study-controls">
        <div className="search-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="search"
            className="search-input"
            placeholder="Search Texas rules (e.g., hydrant, curfew, move over, 500 feet, BAC, GDL)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-chips">
          <button
            type="button"
            className={`chip ${categoryFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('ALL')}
          >
            All ({questions.length})
          </button>
          <button
            type="button"
            className={`chip ${categoryFilter === 'VISUAL' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('VISUAL')}
          >
            Visual Signs ({questions.filter((q) => !!q.signId).length})
          </button>
          <button
            type="button"
            className={`chip ${categoryFilter === 'MISSED' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('MISSED')}
          >
            Missed ({missedQuestions.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="study-count-line">
          Showing <strong>{filteredQuestions.length}</strong> of {questions.length} questions
        </div>
      </div>

      {/* Question Cards */}
      {filteredQuestions.length === 0 ? (
        <div className="surface-card study-empty">
          <p>No questions match your search or filter. Try clearing your filter.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearch('');
              setCategoryFilter('ALL');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="study-list">
          {filteredQuestions.map((q, idx) => {
            const sign = q.signId ? getSignById(q.signId) : undefined;
            const isMissed = missedQuestions.includes(q.id);
            const isMastered = masteredQuestions.includes(q.id);
            const answerVisible = !hideAnswers || !!revealedIds[q.id];

            return (
              <article key={q.id} className="surface-card study-card">
                <div className="study-card-meta">
                  <div className="study-card-badges">
                    <span className="pill pill-muted">#{idx + 1}</span>
                    <span className="pill pill-blue">{q.category}</span>
                    {isMissed && (
                      <span className="pill pill-red">
                        <AlertCircle size={12} /> Needs Review
                      </span>
                    )}
                    {!isMissed && isMastered && (
                      <span className="pill pill-green">
                        <CheckCircle2 size={12} /> Mastered
                      </span>
                    )}
                  </div>
                  {q.handbookRef && <span className="handbook-ref">{q.handbookRef}</span>}
                </div>

                <div className="study-card-body">
                  {sign && (
                    <div className="study-sign-thumb">
                      <img src={sign.imageUrl} alt={sign.name} />
                    </div>
                  )}
                  <h2 className="study-q-text">{q.question}</h2>
                </div>

                {answerVisible ? (
                  <div className="study-answer-stack">
                    <div className="study-correct-box">
                      <div className="study-box-label good">
                        <CheckCircle2 size={15} /> Correct Answer
                      </div>
                      <p className="study-answer-text">{q.options[q.correctAnswer]}</p>
                    </div>

                    <div className="study-exp-box">
                      <div className="study-box-label gold">
                        <ShieldCheck size={15} /> Texas DPS Explanation
                      </div>
                      <p>{q.explanation}</p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm reveal-inline-btn"
                    onClick={() => toggleReveal(q.id)}
                  >
                    <Eye size={15} /> Tap to Reveal Answer &amp; Explanation
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudyGuide;
