import { useEffect, useState } from 'react';
import { number } from '../../i18n';

/** A figure that climbs to its value, so losses are watched rather than read at once. */
export function CountUp({ to, ms = 1500 }: { to: number; ms?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      setShown(Math.round(to * t));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [to, ms]);
  return <>{number(shown)}</>;
}
