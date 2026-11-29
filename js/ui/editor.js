import { h, uniqueId } from './dom.js';

export function createCodeEditor({ value, labelId, onChange }) {
  const textareaId = uniqueId('rust-editor');
  const textarea = h('textarea', {
    id: textareaId,
    class: 'code-editor-fallback',
    'aria-labelledby': labelId,
    autocapitalize: 'none',
    autocorrect: 'off',
    spellcheck: 'false',
  }, value);
  const element = h('div', { class: 'code-editor' }, textarea);
  let view = null;
  let disabled = false;

  textarea.addEventListener('input', () => onChange(textarea.value));

  const ready = Promise.all([import('codemirror'), import('@codemirror/lang-rust')])
    .then(([{ basicSetup, EditorView }, { rust }]) => {
      view = new EditorView({
        doc: textarea.value,
        extensions: [
          basicSetup,
          rust(),
          EditorView.updateListener.of(update => {
            if (update.docChanged) onChange(update.state.doc.toString());
          }),
        ],
        parent: element,
      });
      view.contentDOM.setAttribute('aria-labelledby', labelId);
      view.contentDOM.setAttribute('aria-multiline', 'true');
      view.contentDOM.setAttribute('spellcheck', 'false');
      view.contentDOM.contentEditable = String(!disabled);
      textarea.remove();
      element.classList.add('is-enhanced');
    })
    .catch(error => {
      console.warn('Code editor unavailable; using the plain text fallback.', error);
      element.classList.add('is-fallback');
    });

  return {
    element,
    textareaId,
    ready,
    getValue: () => view ? view.state.doc.toString() : textarea.value,
    setValue(next) {
      if (view) {
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: next } });
      } else {
        textarea.value = next;
        onChange(next);
      }
    },
    setDisabled(next) {
      disabled = next;
      if (view) view.contentDOM.contentEditable = String(!next);
      else textarea.disabled = next;
      element.classList.toggle('is-disabled', next);
    },
  };
}
