import { useEffect, useState } from 'react';
import { lessonStatusLabel } from '../domain/progress.ts';
import type { LessonStatus } from '../domain/progress.ts';
import { getStatuses, subscribeProgress } from '../lib/course-progress.ts';
import { withBase } from '../lib/with-base.ts';

interface LessonItemProps {
  number: number;
  id: string;
  title: string;
  description: string;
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

// One lesson row on the course map. Server-renders the neutral not-started
// state (design D7); after hydration it reads saved progress through the
// shared storage module, so only the row class, marker and status label
// change — never the layout.
export default function LessonItem({ number, id, title, description }: LessonItemProps) {
  const [status, setStatus] = useState<LessonStatus>('todo');

  useEffect(() => {
    let ignore = false;
    const refresh = () => {
      void getStatuses().then(statuses => {
        if (!ignore) setStatus(statuses.get(id) ?? 'todo');
      });
    };
    refresh();
    const unsubscribe = subscribeProgress(refresh);
    return () => {
      ignore = true;
      unsubscribe();
    };
  }, [id]);

  return (
    <li className={`lesson-item is-${status}`} aria-current={status === 'next' ? 'step' : undefined}>
      <span className="lesson-marker" aria-hidden="true">
        {status === 'done' ? <CheckIcon /> : number}
      </span>
      <div className="lesson-body">
        <a href={withBase(`/lesson.html?id=${id}`)}>
          <span className="visually-hidden">Lesson {number}: </span>
          {title}
        </a>
        <p className="lesson-description">{description}</p>
      </div>
      <span className={`lesson-status${status === 'todo' ? ' visually-hidden' : ''}`}>
        {lessonStatusLabel(status)}
      </span>
    </li>
  );
}
