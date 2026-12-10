import type { Lesson } from '../../src/domain/types.ts';

export default {
  id: 'bad-lesson',
  title: 'Bad lesson',
  description: 'Missing a required block field.',
  blocks: [
    {
      type: 'mcq',
      key: 'q',
      prompt: 'Pick one.',
      options: [
        { text: 'A', correct: true },
        { text: 'B', correct: false },
      ],
      // explanation is intentionally missing
    },
  ],
} satisfies Lesson;
