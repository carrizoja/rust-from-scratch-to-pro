import { useEffect, useState } from 'react';
import { getSummary, subscribeProgress } from '../lib/course-progress.ts';

interface LevelCountProps {
  levelId: string;
  total: number;
}

// The "N / M" summary beside a level heading. Server-renders the neutral
// "0 / M" (design D7); after hydration it shows saved progress by changing
// only this text (tabular numerals keep the width stable).
export default function LevelCount({ levelId, total }: LevelCountProps) {
  const [completed, setCompleted] = useState(0);

  useEffect(() => {
    let ignore = false;
    const refresh = () => {
      void getSummary().then(({ levels }) => {
        if (!ignore) setCompleted(levels.find(level => level.id === levelId)?.completed ?? 0);
      });
    };
    refresh();
    const unsubscribe = subscribeProgress(refresh);
    return () => {
      ignore = true;
      unsubscribe();
    };
  }, [levelId]);

  return (
    <p className="level-count">
      <span className="visually-hidden">Completed lessons: </span>
      {completed} / {total}
    </p>
  );
}
