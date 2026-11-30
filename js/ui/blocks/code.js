import { execute } from '../../adapters/playground-client.js';
import { composeHiddenTests } from '../../domain/hidden-tests.js';
import { renderMarkdown } from '../../domain/markdown.js';
import { h, uniqueId } from '../dom.js';
import { createCodeEditor } from '../editor.js';
import { blockHeader, completedBadge, createFeedback } from './feedback.js';

export function renderCode(block, context) {
  const id = uniqueId('code-exercise');
  const feedback = createFeedback(`${id}-feedback`);
  const badge = completedBadge(context.isComplete);
  const header = blockHeader(block, badge, context.name);
  const outputLabel = `${id}-output-label`;
  const output = h('pre', { class: 'code-output', role: 'region', 'aria-labelledby': outputLabel,
    tabindex: '0', hidden: true }, h('code'));
  // The hidden suffix names the activity, so each output region on a lesson has a unique name.
  const outputHeading = h('p', { id: outputLabel, class: 'code-output-label', hidden: true },
    'Compiler and program output', h('span', { class: 'visually-hidden' }, ` (${header.name})`));
  const initial = context.getDraft() ?? block.starter;
  const editor = createCodeEditor({ value: initial, labelId: `${id}-label`, onChange: context.saveDraft });
  let inFlight = false;
  let retry = null;

  const runButton = h('button', { type: 'button', class: 'button button-secondary' }, 'Run');
  const checkButton = h('button', { type: 'button', class: 'button' }, 'Check');
  const resetButton = h('button', { type: 'button', class: 'button button-quiet' }, 'Reset');
  const controls = [runButton, checkButton, resetButton];

  function setLoading(loading, message = '') {
    inFlight = loading;
    controls.forEach(control => { control.disabled = loading; });
    editor.setDisabled(loading);
    if (loading) feedback.note(message);
  }

  function showOutput(stdout, stderr) {
    const text = [stdout, stderr].filter(Boolean).join(stdout && stderr ? '\n' : '');
    output.querySelector('code').textContent = text;
    output.hidden = text.length === 0;
    outputHeading.hidden = output.hidden;
  }

  function showRetry(kind, action) {
    retry = action;
    const message = kind === 'rate-limited'
      ? 'The Rust Playground is busy or rate-limiting requests. Wait a moment, then retry.'
      : 'Cannot reach the Rust Playground. Code execution needs an internet connection and the Playground service.';
    feedback.note(message);
    feedback.element.append(h('button', { type: 'button', class: 'button button-quiet', onclick: () => retry?.() }, 'Retry'));
  }

  async function submit(tests) {
    if (inFlight) return;
    const action = () => submit(tests);
    setLoading(true, tests ? 'Checking your code…' : 'Running your code…');
    showOutput('', '');
    const learnerCode = editor.getValue();
    const code = tests ? composeHiddenTests(learnerCode, block.tests) : learnerCode;
    const result = await execute({ code, tests });
    setLoading(false);
    showOutput(result.stdout, result.stderr);

    if (result.kind === 'ok') {
      if (tests) {
        feedback.show(true, 'All hidden tests passed.');
        context.markComplete();
        badge.hidden = false;
      } else {
        // A run that compiles says nothing about the answer, so it must not read as "Correct".
        feedback.note('The program ran. Click Check to test your answer.');
      }
    } else if (result.kind === 'compile-error') {
      feedback.show(false, 'The code did not finish successfully. Review the compiler or runtime output and try again.');
    } else if (result.kind === 'test-failed') {
      const names = result.failingTests.map(name => `“${name}”`).join(', ');
      feedback.show(false, `Failing tests: ${names}. Update the code and check again.`);
    } else {
      showRetry(result.kind, action);
    }
  }

  runButton.addEventListener('click', () => submit(false));
  checkButton.addEventListener('click', () => submit(true));
  resetButton.addEventListener('click', () => editor.setValue(block.starter));

  return h('section', { class: `block block-activity block-code is-${header.kind}`, 'aria-label': header.name },
    header.element,
    h('div', { class: 'prose', html: renderMarkdown(block.instructions) }),
    h('label', { id: `${id}-label`, for: editor.textareaId, class: 'code-editor-label' }, 'Rust code'),
    editor.element,
    h('div', { class: 'code-actions' }, ...controls),
    feedback.element,
    outputHeading,
    output);
}
