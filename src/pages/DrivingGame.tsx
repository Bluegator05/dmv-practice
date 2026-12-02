import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Gauge,
  RefreshCw,
} from 'lucide-react';
import { scenarios, type ScenarioChoice, type Scenario } from '../data/scenarios';
import { useProgressStore } from '../store/progress';
import './DrivingGame.css';

const shuffle = <T,>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const DrivingGame: React.FC = () => {
  const navigate = useNavigate();
  const { saveTestAttempt } = useProgressStore();

  const [deck, setDeck] = useState<Scenario[]>(() => shuffle(scenarios));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<ScenarioChoice | null>(null);
  const [score, setScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);
  const [isDriving, setIsDriving] = useState(false);

  const scenario = deck[currentIndex];

  const handleSelectAction = (choice: ScenarioChoice) => {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    if (choice.isCorrect) setScore((s) => s + 1);
  };

  const handleTransitionToNext = () => {
    setIsDriving(true);
    setTimeout(async () => {
      setIsDriving(false);
      if (currentIndex < deck.length - 1) {
        setCurrentIndex((c) => c + 1);
        setSelectedChoice(null);
      } else {
        setGameFinished(true);
        const passed = score >= Math.ceil(deck.length * 0.7);
        await saveTestAttempt({
          type: 'simulator',
          mode: 'simulator',
          score,
          total: deck.length,
          passed,
          weakCategories: [],
          categoryStats: {},
        });
      }
    }, 900);
  };

  const handleRestart = () => {
    setDeck(shuffle(scenarios));
    setCurrentIndex(0);
    setSelectedChoice(null);
    setScore(0);
    setGameFinished(false);
    setIsDriving(false);
  };

  if (gameFinished) {
    const passed = score >= Math.ceil(deck.length * 0.7);
    const pct = Math.round((score / deck.length) * 100);
    return (
      <div className="sim-results-wrap animate-in">
        <div className="surface-card sim-results-card">
          <div className={`results-badge-icon ${passed ? 'good' : 'low'}`}>
            {passed ? <CheckCircle2 size={44} /> : <XCircle size={44} />}
          </div>
          <span className={`pill ${passed ? 'pill-green' : 'pill-gold'}`}>
            {passed ? 'SAFE TEXAS DRIVER' : 'MORE ROAD PRACTICE RECOMMENDED'}
          </span>
          <h1>Trip Complete!</h1>
          <div className="sim-final-score">
            <strong>{pct}%</strong>
            <span>{score} / {deck.length} safe decisions</span>
          </div>
          <p className="sim-final-desc">
            {passed
              ? 'Great instincts on Texas roads! Your score has been saved to your history.'
              : 'You had a few close calls—drive through the scenarios again to lock in safe habits.'}
          </p>
          <div className="sim-final-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={handleRestart}>
              <RefreshCw size={18} /> Drive Again
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/')}>
              <Home size={18} /> Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="sim-shell animate-in">
      <div className="sim-stage surface-card">
        <div
          className={`sim-backdrop ${isDriving ? 'driving' : ''}`}
          style={
            !isDriving
              ? { backgroundImage: `url(${scenario.bgImageUrl})` }
              : undefined
          }
        >
          <div className="sim-scrim" />
          {isDriving && <div className="sim-drive-banner">Driving to next Texas scenario...</div>}
        </div>

        <div className={`sim-hud ${isDriving ? 'hidden' : ''}`}>
          <div className="sim-hud-top">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
              <Home size={15} /> Exit
            </button>
            <div className="sim-hud-badges">
              <span className="pill pill-gold">
                <ShieldAlert size={13} /> {scenario.type.toUpperCase()}
              </span>
              <span className="pill pill-blue">
                Scenario {currentIndex + 1} / {deck.length}
              </span>
              <span className="pill pill-green">
                <Gauge size={13} /> Score: {score}
              </span>
            </div>
          </div>

          <div className="sim-prompt-card">
            <h2>{scenario.title}</h2>
            <p>{scenario.description}</p>
          </div>

          <div className="sim-choices">
            {scenario.choices.map((choice, idx) => {
              let cls = 'sim-choice-btn';
              if (selectedChoice) {
                if (choice.id === selectedChoice.id) {
                  cls += choice.isCorrect ? ' correct' : ' incorrect';
                } else if (choice.isCorrect) {
                  cls += ' highlight';
                } else {
                  cls += ' faded';
                }
              }
              return (
                <button
                  key={choice.id}
                  type="button"
                  className={cls}
                  onClick={() => handleSelectAction(choice)}
                  disabled={!!selectedChoice}
                >
                  <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="opt-copy">{choice.text}</span>
                  {selectedChoice && choice.id === selectedChoice.id && (
                    choice.isCorrect ? (
                      <CheckCircle2 size={19} className="opt-status good" />
                    ) : (
                      <XCircle size={19} className="opt-status bad" />
                    )
                  )}
                </button>
              );
            })}
          </div>

          {selectedChoice && (
            <div className={`sim-feedback ${selectedChoice.isCorrect ? 'good' : 'bad'}`}>
              <p>
                <strong>Driving Instructor:</strong> {selectedChoice.explanation}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleTransitionToNext}
              >
                {currentIndex === deck.length - 1 ? 'Finish Drive' : 'Keep Driving'}
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DrivingGame;
