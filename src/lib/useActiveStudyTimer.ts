import { useEffect, useRef } from 'react';
import { supabase } from './supabase';

const IDLE_TIMEOUT_MS = 90_000; // Pause counting after 90s of no touch/click/scroll/key activity
const FLUSH_INTERVAL_SECONDS = 20; // Sync to Supabase every 20 active seconds

export const getLocalDateKey = (date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Tracks real active study time per local calendar day and syncs to `public.user_study_sessions`.
 * Automatically pauses when the tab is hidden, the iPhone screen locks, or the user is idle.
 */
export function useActiveStudyTimer(userId: string | null) {
  const unsavedRef = useRef(0);
  const dateKeyRef = useRef(getLocalDateKey());
  const lastActivityRef = useRef(Date.now());
  const flushingRef = useRef(false);

  useEffect(() => {
    if (!userId) return;

    unsavedRef.current = 0;
    dateKeyRef.current = getLocalDateKey();
    lastActivityRef.current = Date.now();

    const markActive = () => {
      lastActivityRef.current = Date.now();
    };

    const flush = async (dateKeyOverride?: string) => {
      const delta = unsavedRef.current;
      if (delta <= 0 || flushingRef.current) return;

      const targetDate = dateKeyOverride || dateKeyRef.current;
      unsavedRef.current = 0;
      flushingRef.current = true;

      try {
        const { data: existing } = await supabase
          .from('user_study_sessions')
          .select('active_seconds')
          .eq('user_id', userId)
          .eq('study_date', targetDate)
          .maybeSingle();

        const currentTotal = Number(existing?.active_seconds) || 0;
        const { error } = await supabase.from('user_study_sessions').upsert(
          {
            user_id: userId,
            study_date: targetDate,
            active_seconds: currentTotal + delta,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,study_date' }
        );

        if (error) {
          // Put unsaved seconds back so next flush retries cleanly
          unsavedRef.current += delta;
        }
      } catch {
        unsavedRef.current += delta;
      } finally {
        flushingRef.current = false;
      }
    };

    const tick = setInterval(() => {
      const todayKey = getLocalDateKey();
      if (todayKey !== dateKeyRef.current) {
        const prevDate = dateKeyRef.current;
        dateKeyRef.current = todayKey;
        void flush(prevDate);
      }

      const isVisible = document.visibilityState === 'visible';
      const isRecentlyActive = Date.now() - lastActivityRef.current < IDLE_TIMEOUT_MS;

      if (isVisible && isRecentlyActive) {
        unsavedRef.current += 1;
        if (unsavedRef.current >= FLUSH_INTERVAL_SECONDS) {
          void flush();
        }
      }
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void flush();
      } else {
        markActive();
      }
    };

    const handlePageHide = () => {
      void flush();
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(tick);
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      void flush();
    };
  }, [userId]);
}
