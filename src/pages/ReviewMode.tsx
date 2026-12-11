import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Home,
  BookOpen,
  Sparkles,
  PlayCircle,
} from 'lucide-react';
import { questions, type Question } from '../data/questions';
import { getSignById } from '../data/signs';
import { useProgressStore } from '../store/progress';
import './ReviewMode.css';

const shuffle = <T,>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const shuffleOptions = (q: Question): Question => {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctAnswer }));
  const shuffled = shuffle(indexed);
  return {
    ...q,
    options: shuffled.map((o) => o.text) as [string, string, string, string],
    correctAnswer: shuffled.findIndex((o) => o.isCorrect),
  };
};

const ReviewMode: React.FC = () => {
  const navigate = useNavigate();
  const { missedQuestions, recordAnswer } = useProgressStore();

  // Snapshot and shuffle the drill queue + A/B/C/D options on entry
  const [queue, setQueue] = useState<Question[]>(() =>
    shuffle(questions.filter((q) => missedQuestions.includes(q.id))).map(shuffleOptions)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [clearedCount, setClearedCount] = useState(0);
  const [drillDone, setDrillDone] = useState(false);

  const remainingGlobalCount = useMemo(
    () => questions.filter((q) => missedQuestions.includes(q.id)).length,
    [missedQuestions]
  );

  if (queue.length === 0) {
    return (
      <div className="review-page animate-in">
        <div className="surface-card review-empty-card">
          <div className="empty-badge good">
            <Sparkles size={40} />
          </div>
          <h1>Zero Weak Areas!</h1>
          <p>
            You have no missed questions waiting to be reviewed. Take an Official 30-Question
            Texas DPS Exam to test your knowledge—anything you miss will appear right here to master.
          </p>
          <div className="review-empty-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/quiz?mode=exam')}
            >
              <PlayCircle size={18} /> Start 30-Q DPS Exam
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/')}>
              <Home size={18} /> Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (drillDone) {
    return (
      <div className="review-page animate-in">
        <div className="surface-card review-empty-card">
          <div className="empty-badge good">
            <CheckCircle2 size={42} />
          </div>
          <h1>Weak Areas Drill Complete!</h1>
          <p>
            You mastered and cleared <strong>{clearedCount}</strong> of{' '}
            <strong>{queue.length}</strong> missed questions.{' '}
            {remainingGlobalCount > 0
              ? `You still have ${remainingGlobalCount} question${remainingGlobalCount === 1 ? '' : 's'} left to clear.`
              : 'Every single missed question is now cleared!'}
          </p>
          <div className="review-empty-actions">
            {remainingGlobalCount > 0 ? (
              <button
                type="button"
                className="btn btn-gold btn-lg"
                onClick={() => {
                  const nextQueue = shuffle(
                    questions.filter((q) => missedQuestions.includes(q.id))
                  ).map(shuffleOptions);
                  setQueue(nextQueue);
                  setCurrentIndex(0);
                  setSelectedAnswer(null);
                  setClearedCount(0);
                  setDrillDone(false);
                }}
              >
                Drill Remaining ({remainingGlobalCount})
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/quiz?mode=exam')}
              >
                <PlayCircle size={18} /> Take Official DPS Exam
              </button>
            )}
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/')}>
              <Home size={18} /> Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = queue[currentIndex];
  const currentSign = currentQuestion?.signId ? getSignById(currentQuestion.signId) : undefined;
  const isAnswered = selectedAnswer !== null;
  const isCorrect = isAnswered && selectedAnswer === currentQuestion.correctAnswer;
  const progressPct = ((currentIndex + (isAnswered ? 1 : 0)) / queue.length) * 100;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelectedAnswer(idx);
    const correct = idx === currentQuestion.correctAnswer;
    // Clear from missedQuestions automatically when answered correctly in Review Drill!
    recordAnswer(currentQuestion.id, currentQuestion.category, correct, true);
    if (correct) {
      setClearedCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < queue.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
    } else {
      setDrillDone(true);
    }
  };

  return (
    <div className="review-page animate-in">
      <div className="review-top">
        <div>
          <span className="pill pill-red">Weak Areas Mastery Drill</span>
          <h1>Clear Your Missed Questions</h1>
          <p>Answer each question correctly to remove it from your Weak Areas list.</p>
        </div>
        <div className="review-counters">
          <span className="pill pill-green">Cleared: {clearedCount}</span>
          <span className="pill pill-muted">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill good" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="surface-card review-stage">
        <div className="question-meta-row">
          <span className="pill pill-gold">{currentQuestion.category}</span>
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
            if (isAnswered) {
              if (idx === currentQuestion.correctAnswer) cls += ' correct';
              else if (idx === selectedAnswer) cls += ' incorrect';
              else cls += ' faded';
            }
            return (
              <button
                key={idx}
                type="button"
                className={cls}
                onClick={() => handleSelect(idx)}
                disabled={isAnswered}
              >
                <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                <span className="opt-copy">{opt}</span>
                {isAnswered && idx === currentQuestion.correctAnswer && (
                  <CheckCircle2 size={20} className="opt-status good" />
                )}
                {isAnswered && idx === selectedAnswer && idx !== currentQuestion.correctAnswer && (
                  <XCircle size={20} className="opt-status bad" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className={`coach-box ${isCorrect ? 'good' : 'bad'}`}>
            <div className="coach-head">
              {isCorrect ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <strong>
                {isCorrect
                  ? 'Mastered! Removed from your Weak Areas list.'
                  : 'Still tricky — keeping this in your Weak Areas list to retry.'}
              </strong>
            </div>
            <p>{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      <div className="review-footer">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
          <Home size={16} /> Exit Drill
        </button>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          disabled={!isAnswered}
          onClick={handleNext}
        >
          {currentIndex === queue.length - 1 ? 'Finish Drill' : 'Next Missed Question'}
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

export default ReviewMode;
