import { useEffect, useState } from 'react';
import { lessonStatusLabel } from '../domain/progress.ts';
import type { LessonStatus } from '../domain/progress.ts';
import { getStatuses, subscribeProgress } from '../lib/course-progress.ts';
import { withBase } from '../lib/with-base.ts';

export interface LessonEntry {
  number: number;
  id: string;
  title: string;
  description: string;
}

interface LevelLessonsProps {
  start: number;
  lessons: LessonEntry[];
}

// The check drawn on a completed lesson's marker. Same path the legacy icons
// module produces; duplicated here because islands must not depend on the
// legacy string icons (removed in PR 7).
function CheckIcon() {
  return (
    <svg className="icon" viewBox="0 0 20 20" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

// One level's lesson list on the course map. A single island renders the
// whole <ol>: per-lesson islands would each be wrapped in <astro-island>
// inside the list, leaving <li> elements outside their <ol> (invalid list
// markup, flagged by axe). Server-renders the neutral not-started state
// (design D7); after hydration it reads saved progress through the shared
// storage module, so only row classes, markers and status labels change.
export default function LevelLessons({ start, lessons }: LevelLessonsProps) {
  const [statuses, setStatuses] = useState<Record<string, LessonStatus>>({});

  useEffect(() => {
    let ignore = false;
    const refresh = () => {
      void getStatuses().then(map => {
        if (!ignore) setStatuses(Object.fromEntries(map));
      });
    };
    refresh();
    const unsubscribe = subscribeProgress(refresh);
    return () => {
      ignore = true;
      unsubscribe();
    };
  }, []);

  return (
    <ol className="lesson-list" start={start}>
      {lessons.map(entry => {
        const status = statuses[entry.id] ?? 'todo';
        return (
          <li key={entry.id} className={`lesson-item is-${status}`} aria-current={status === 'next' ? 'step' : undefined}>
            <span className="lesson-marker" aria-hidden="true">
              {status === 'done' ? <CheckIcon /> : entry.number}
            </span>
            <div className="lesson-body">
              <a href={withBase(`/lesson.html?id=${entry.id}`)}>
                <span className="visually-hidden">Lesson {entry.number}: </span>
                {entry.title}
              </a>
              <p className="lesson-description">{entry.description}</p>
            </div>
            <span className={`lesson-status${status === 'todo' ? ' visually-hidden' : ''}`}>
              {lessonStatusLabel(status)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
