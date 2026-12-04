import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Quiz from './pages/Quiz';
import Flashcards from './pages/Flashcards';
import ReviewMode from './pages/ReviewMode';
import DrivingGame from './pages/DrivingGame';
import StudyGuide from './pages/StudyGuide';
import History from './pages/History';
import ParentDashboard from './pages/ParentDashboard';
import Login from './pages/Login';
import { supabase } from './lib/supabase';
import { useActiveStudyTimer } from './lib/useActiveStudyTimer';
import { useProgressStore } from './store/progress';
import './App.css';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const hydrateForUser = useProgressStore((s) => s.hydrateForUser);
  const resetOnSignOut = useProgressStore((s) => s.resetOnSignOut);

  useActiveStudyTimer(session?.user?.id ?? null);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      if (initialSession?.user) {
        hydrateForUser(initialSession.user.id, initialSession.user.email);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        hydrateForUser(nextSession.user.id, nextSession.user.email);
      } else {
        resetOnSignOut();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [hydrateForUser, resetOnSignOut]);

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner" />
        <p>Loading Texas DPS Prep...</p>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/driving" element={<DrivingGame />} />
          <Route path="/review" element={<ReviewMode />} />
          <Route path="/study" element={<StudyGuide />} />
          <Route path="/history" element={<History />} />
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
