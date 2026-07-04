import { useState, useEffect, useRef } from 'react';

export function useAnimatedPosition(target: { lat: number; lng: number }, durationMs = 800) {
  const displayedRef = useRef({ ...target });
  const [displayed, setDisplayed] = useState(() => ({ ...target }));
  const targetRef = useRef(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    targetRef.current = target;
  });

  useEffect(() => {
    const from = { ...displayedRef.current };
    const startTime = performance.now();

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    function tick(now: number) {
      const t = Math.min((now - startTime) / durationMs, 1);
      // ease-in-out cubic
      const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

      const pos = {
        lat: from.lat + (targetRef.current.lat - from.lat) * ease,
        lng: from.lng + (targetRef.current.lng - from.lng) * ease,
      };

      displayedRef.current = pos;
      setDisplayed({ ...pos });

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    }

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target.lat, target.lng, durationMs]);

  return displayed;
}
