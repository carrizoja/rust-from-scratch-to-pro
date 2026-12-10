// The shape of a lesson and its blocks, shared by the content modules, the scripts
// that validate them, and the UI that renders them.

export interface BlockBase {
  key: string;
}

export interface TextBlock extends BlockBase {
  type: 'text';
  markdown: string;
}

export interface DiagramBlock extends BlockBase {
  type: 'diagram';
  diagramId: string;
  caption: string;
}

export interface McqOption {
  text: string;
  correct: boolean;
}

export interface McqBlock extends BlockBase {
  type: 'mcq';
  prompt: string;
  explanation: string;
  options: McqOption[];
}

export interface FillBlock extends BlockBase {
  type: 'fill';
  prompt: string;
  explanation: string;
  answers: string[][];
}

export interface CodeBlock extends BlockBase {
  type: 'code';
  instructions: string;
  starter: string;
  tests: string;
  solution: string;
  kind?: 'fix-error';
}

export interface CheckpointFile {
  path: string;
  contents: string;
}

export interface CheckpointBlock extends BlockBase {
  type: 'checkpoint';
  instructions: string;
  command: string;
  files?: CheckpointFile[];
}

export type Block =
  | TextBlock
  | DiagramBlock
  | McqBlock
  | FillBlock
  | CodeBlock
  | CheckpointBlock;

export interface Lesson {
  id: string;
  title: string;
  description: string;
  blocks: Block[];
}

export interface LessonEntry {
  id: string;
  title: string;
  description: string;
  planned?: boolean;
}

export interface Level {
  id: string;
  title: string;
  description: string;
  lessons: LessonEntry[];
}

export type Curriculum = Level[];
