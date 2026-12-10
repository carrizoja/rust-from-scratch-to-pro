import { useEffect, useState } from 'react';
import { curriculum, getNextLesson, getSummary, subscribeProgress } from '../lib/course-progress.ts';
import { withBase } from '../lib/with-base.ts';

interface ResumeState {
  completed: number;
  total: number;
  next: { id: string; title: string } | null;
}

const totalLessons = curriculum.reduce((sum, level) => sum + level.lessons.length, 0);
const firstLesson = curriculum[0].lessons[0];

// The overall progress line and Start/Continue button above the map. The
// server render is the zero-progress state (design D7 neutral), so a first
// visit is already correct and a returning learner's island update changes
// text only. Hydration reads saved progress through the shared storage.
export default function Resume() {
  const [state, setState] = useState<ResumeState>({
    completed: 0,
    total: totalLessons,
    next: { id: firstLesson.id, title: firstLesson.title },
  });

  useEffect(() => {
    let ignore = false;
    const refresh = () => {
      void Promise.all([getSummary(), getNextLesson()]).then(([summary, next]) => {
        if (!ignore) {
          setState({ completed: summary.overall.completed, total: summary.overall.total, next });
        }
      });
    };
    refresh();
    const unsubscribe = subscribeProgress(refresh);
    return () => {
      ignore = true;
      unsubscribe();
    };
  }, []);

  const verb = state.completed === 0 ? 'Start' : 'Continue';
  return (
    <>
      <p className="progress-overall">
        <strong>
          {state.completed} of {state.total}
        </strong>{' '}
        lessons complete
      </p>
      {state.next ? (
        <a className="button button-large" href={withBase(`/lesson.html?id=${state.next.id}`)}>
          {verb}: {state.next.title}
        </a>
      ) : (
        <p className="course-done">You have finished every lesson.</p>
      )}
    </>
  );
}
