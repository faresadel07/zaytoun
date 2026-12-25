import { useCallback, useEffect, useRef, useState } from 'react';
import { chime, readyChime } from '../lib/chime';

export function useCountdown() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const interval = useRef<number | undefined>(undefined);

  const stop = useCallback(() => { window.clearInterval(interval.current); setRunning(false); }, []);

  const start = useCallback((seed: number) => {
    // The end is a time on the clock, so a sleeping tab cannot make it late.
    const end = Date.now() + seed * 1000;
    readyChime();
    setSeconds(seed);
    setRunning(true);
    window.clearInterval(interval.current);
    interval.current = window.setInterval(() => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      setSeconds(left);
      if (left > 0) return;
      window.clearInterval(interval.current);
      setRunning(false);
      chime();
    }, 250);
  }, []);

  useEffect(() => () => window.clearInterval(interval.current), []);

  return { seconds, running, start, stop };
}
