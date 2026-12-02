import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Shuffle,
  CheckCircle2,
  HelpCircle,
  Zap,
  Layers,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { signs, SIGN_CATEGORIES, type Sign, type SignCategory } from '../data/signs';
import { useProgressStore } from '../store/progress';
import './Flashcards.css';

const shuffle = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

interface BlitzQuestion {
  sign: Sign;
  options: string[];
  correctIndex: number;
}

const buildSignBlitz = (count = 10): BlitzQuestion[] => {
  const picked = shuffle(signs).slice(0, Math.min(count, signs.length));
  return picked.map((sign) => {
    const distractors = shuffle(signs.filter((s) => s.id !== sign.id))
      .slice(0, 3)
      .map((s) => s.name);
    const options = shuffle([sign.name, ...distractors]);
    return {
      sign,
      options,
      correctIndex: options.indexOf(sign.name),
    };
  });
};

const Flashcards: React.FC = () => {
  const { masteredSigns, toggleSignMastered, saveTestAttempt } = useProgressStore();

  const [viewMode, setViewMode] = useState<'deck' | 'blitz'>('deck');
  const [filterCat, setFilterCat] = useState<SignCategory | 'ALL' | 'LEARNING'>('ALL');
  const [deckOrder, setDeckOrder] = useState<Sign[]>(signs);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

  // Blitz Quiz state
  const [blitzQuestions, setBlitzQuestions] = useState<BlitzQuestion[]>([]);
  const [blitzIndex, setBlitzIndex] = useState(0);
  const [blitzSelected, setBlitzSelected] = useState<number | null>(null);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzDone, setBlitzDone] = useState(false);

  const filteredDeck = useMemo(() => {
    if (filterCat === 'ALL') return deckOrder;
    if (filterCat === 'LEARNING') {
      return deckOrder.filter((s) => !masteredSigns.includes(s.id));
    }
    return deckOrder.filter((s) => s.category === filterCat);
  }, [deckOrder, filterCat, masteredSigns]);

  const safeIndex = filteredDeck.length > 0 ? Math.min(currentIndex, filteredDeck.length - 1) : 0;
  const currentSign = filteredDeck[safeIndex];
  const isCurrentMastered = currentSign ? masteredSigns.includes(currentSign.id) : false;

  const handleNextCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (filteredDeck.length > 0 ? (prev + 1) % filteredDeck.length : 0));
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) =>
      filteredDeck.length > 0 ? (prev === 0 ? filteredDeck.length - 1 : prev - 1) : 0
    );
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setDeckOrder(shuffle(signs));
    setCurrentIndex(0);
  };

  const startBlitz = () => {
    setBlitzQuestions(buildSignBlitz(10));
    setBlitzIndex(0);
    setBlitzSelected(null);
    setBlitzScore(0);
    setBlitzDone(false);
    setViewMode('blitz');
  };

  const handleBlitzAnswer = (idx: number) => {
    if (blitzSelected !== null) return;
    setBlitzSelected(idx);
    const current = blitzQuestions[blitzIndex];
    const correct = idx === current.correctIndex;
    if (correct) {
      setBlitzScore((s) => s + 1);
      toggleSignMastered(current.sign.id, true);
    }
  };

  const handleBlitzNext = async () => {
    if (blitzIndex < blitzQuestions.length - 1) {
      setBlitzIndex((i) => i + 1);
      setBlitzSelected(null);
    } else {
      setBlitzDone(true);
      const total = blitzQuestions.length;
      const passed = blitzScore >= Math.ceil(total * 0.8);
      await saveTestAttempt({
        type: 'practice_test',
        mode: 'sign_quiz',
        score: blitzScore,
        total,
        passed,
        weakCategories: passed ? [] : ['Signs, Signals & Markings'],
        categoryStats: {
          'Signs, Signals & Markings': { correct: blitzScore, total },
        },
      });
    }
  };

  return (
    <div className="signs-page animate-in">
      <div className="signs-header">
        <div>
          <h1>Texas Road Signs Mastery</h1>
          <p>
            Master all <strong>{signs.length}</strong> official Texas shapes, colors, and symbols —{' '}
            <strong>{masteredSigns.length} / {signs.length}</strong> mastered.
          </p>
        </div>

        <div className="signs-mode-tabs">
          <button
            type="button"
            className={`btn ${viewMode === 'deck' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('deck')}
          >
            <Layers size={16} /> Flashcards
          </button>
          <button
            type="button"
            className={`btn ${viewMode === 'blitz' ? 'btn-gold' : 'btn-secondary'}`}
            onClick={startBlitz}
          >
            <Zap size={16} /> 10-Sign Blitz Quiz
          </button>
        </div>
      </div>

      {viewMode === 'deck' ? (
        <>
          <div className="signs-toolbar">
            <div className="filter-chips">
              <button
                type="button"
                className={`chip ${filterCat === 'ALL' ? 'active' : ''}`}
                onClick={() => { setFilterCat('ALL'); setCurrentIndex(0); setIsFlipped(false); }}
              >
                All ({signs.length})
              </button>
              <button
                type="button"
                className={`chip ${filterCat === 'LEARNING' ? 'active' : ''}`}
                onClick={() => { setFilterCat('LEARNING'); setCurrentIndex(0); setIsFlipped(false); }}
              >
                Still Learning ({signs.length - masteredSigns.length})
              </button>
              {SIGN_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${filterCat === cat ? 'active' : ''}`}
                  onClick={() => { setFilterCat(cat); setCurrentIndex(0); setIsFlipped(false); }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button type="button" className="btn btn-secondary btn-sm" onClick={handleShuffle}>
              <Shuffle size={15} /> Shuffle
            </button>
          </div>

          {filteredDeck.length === 0 ? (
            <div className="surface-card signs-empty">
              <CheckCircle2 size={48} className="good-icon" />
              <h2>You Mastered Every Texas Road Sign!</h2>
              <p>All {signs.length} signs are marked as mastered. Try the 10-Sign Blitz Quiz to lock them in.</p>
              <div className="empty-actions">
                <button type="button" className="btn btn-gold" onClick={startBlitz}>
                  <Zap size={16} /> Start 10-Sign Blitz Quiz
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setFilterCat('ALL')}>
                  Review All Signs
                </button>
              </div>
            </div>
          ) : (
            currentSign && (
              <div className="deck-stage">
                <div className="deck-counter-row">
                  <span className="pill pill-muted">
                    Card {safeIndex + 1} of {filteredDeck.length}
                  </span>
                  <span className="pill pill-blue">{currentSign.category}</span>
                  {isCurrentMastered && (
                    <span className="pill pill-green">
                      <CheckCircle2 size={13} /> Mastered
                    </span>
                  )}
                </div>

                <div
                  className="flip-scene"
                  onClick={() => {
                    if (didSwipe.current) {
                      didSwipe.current = false;
                      return;
                    }
                    setIsFlipped((f) => !f);
                  }}
                  onTouchStart={(e) => {
                    touchStartX.current = e.touches[0].clientX;
                    didSwipe.current = false;
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartX.current === null) return;
                    const dx = e.changedTouches[0].clientX - touchStartX.current;
                    touchStartX.current = null;
                    if (Math.abs(dx) > 48) {
                      didSwipe.current = true;
                      if (dx < 0) handleNextCard();
                      else handlePrevCard();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setIsFlipped((f) => !f);
                    }
                  }}
                >
                  <div className={`flip-card ${isFlipped ? 'flipped' : ''}`}>
                    {/* Front */}
                    <div className="flip-face flip-front surface-card">
                      <div className="sign-canvas">
                        <img src={currentSign.imageUrl} alt={currentSign.name} className="sign-svg" />
                      </div>
                      <div className="flip-prompt">
                        <RotateCcw size={15} /> Tap to flip · Swipe left/right
                      </div>
                    </div>

                    {/* Back */}
                    <div className="flip-face flip-back surface-card">
                      <div className="back-badges">
                        <span className="pill pill-blue">{currentSign.category}</span>
                        <span className="pill pill-gold">Shape: {currentSign.shape}</span>
                      </div>
                      <h2 className="back-title">{currentSign.name}</h2>
                      <p className="back-desc">{currentSign.description}</p>
                      <div className="back-meta-box">
                        <div>
                          <strong>Color Rule:</strong> {currentSign.colorMeaning}
                        </div>
                        <div>
                          <strong>Texas DPS Exam Tip:</strong> {currentSign.dpsTip}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="deck-controls">
                  <button type="button" className="btn btn-secondary" onClick={handlePrevCard}>
                    <ArrowLeft size={18} /> Prev
                  </button>

                  <div className="mastery-actions">
                    <button
                      type="button"
                      className={`btn ${!isCurrentMastered ? 'btn-danger' : 'btn-secondary'}`}
                      onClick={() => {
                        toggleSignMastered(currentSign.id, false);
                        handleNextCard();
                      }}
                    >
                      <HelpCircle size={16} /> Still Learning
                    </button>
                    <button
                      type="button"
                      className={`btn ${isCurrentMastered ? 'btn-success' : 'btn-primary'}`}
                      onClick={() => {
                        toggleSignMastered(currentSign.id, true);
                        handleNextCard();
                      }}
                    >
                      <CheckCircle2 size={16} /> Got It!
                    </button>
                  </div>

                  <button type="button" className="btn btn-secondary" onClick={handleNextCard}>
                    Next <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            )
          )}
        </>
      ) : blitzDone ? (
        <div className="surface-card blitz-done">
          <div className={`results-badge-icon ${blitzScore >= 8 ? 'good' : 'low'}`}>
            {blitzScore >= 8 ? <CheckCircle2 size={42} /> : <XCircle size={42} />}
          </div>
          <h2>Sign Blitz Complete!</h2>
          <p className="blitz-score-big">
            {blitzScore} / {blitzQuestions.length} ({Math.round((blitzScore / blitzQuestions.length) * 100)}%)
          </p>
          <p className="blitz-sub">
            {blitzScore >= 8
              ? 'Awesome sign recognition! Every sign you answered right was marked Mastered.'
              : 'Good warmup! Flip through the Still Learning deck and try another blitz.'}
          </p>
          <div className="empty-actions">
            <button type="button" className="btn btn-gold" onClick={startBlitz}>
              <RefreshCw size={16} /> Play Again
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setViewMode('deck')}>
              Back to Flashcards
            </button>
          </div>
        </div>
      ) : (
        blitzQuestions[blitzIndex] && (
          <div className="surface-card blitz-stage">
            <div className="blitz-top">
              <span className="pill pill-gold">Sign {blitzIndex + 1} of {blitzQuestions.length}</span>
              <span className="pill pill-blue">Score: {blitzScore}</span>
            </div>

            <div className="sign-canvas blitz-canvas">
              <img
                src={blitzQuestions[blitzIndex].sign.imageUrl}
                alt="Identify this Texas road sign"
                className="sign-svg"
              />
            </div>

            <h2 className="blitz-prompt">What does this Texas road sign mean?</h2>

            <div className="blitz-options">
              {blitzQuestions[blitzIndex].options.map((opt, idx) => {
                let cls = 'option-card';
                if (blitzSelected !== null) {
                  if (idx === blitzQuestions[blitzIndex].correctIndex) cls += ' correct';
                  else if (idx === blitzSelected) cls += ' incorrect';
                  else cls += ' faded';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    onClick={() => handleBlitzAnswer(idx)}
                    disabled={blitzSelected !== null}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                    <span className="opt-copy">{opt}</span>
                  </button>
                );
              })}
            </div>

            {blitzSelected !== null && (
              <div className="blitz-feedback">
                <p>
                  <strong>{blitzQuestions[blitzIndex].sign.name}:</strong>{' '}
                  {blitzQuestions[blitzIndex].sign.description}
                </p>
                <button type="button" className="btn btn-primary" onClick={handleBlitzNext}>
                  {blitzIndex === blitzQuestions.length - 1 ? 'See Results' : 'Next Sign'}
                  <ArrowRight size={17} />
                </button>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};

export default Flashcards;
