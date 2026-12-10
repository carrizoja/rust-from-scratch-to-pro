import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { getSummary, subscribeProgress } from '../lib/course-progress.ts';

interface LevelBarProps {
  levelId: string;
}

// The filled fraction under a level heading. Server-renders empty (design
// D7); after hydration the CSS `scaleX(var(--done))` fill reflects saved
// progress. A transform never moves layout.
export default function LevelBar({ levelId }: LevelBarProps) {
  const [fraction, setFraction] = useState(0);

  useEffect(() => {
    let ignore = false;
    const refresh = () => {
      void getSummary().then(({ levels }) => {
        if (!ignore) {
          const level = levels.find(entry => entry.id === levelId);
          setFraction(level && level.total > 0 ? level.completed / level.total : 0);
        }
      });
    };
    refresh();
    const unsubscribe = subscribeProgress(refresh);
    return () => {
      ignore = true;
      unsubscribe();
    };
  }, [levelId]);

  return <div className="level-bar" aria-hidden="true" style={{ '--done': fraction } as CSSProperties} />;
}
