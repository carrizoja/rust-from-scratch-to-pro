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

  const ready = Promise.all([
    import('codemirror'), import('@codemirror/lang-rust'), import('@codemirror/language'), import('@lezer/highlight'),
  ])
    .then(([{ basicSetup, EditorView }, { rust }, { HighlightStyle, syntaxHighlighting }, { tags }]) => {
      // Token colors come from theme variables so both color schemes keep readable contrast.
      const highlight = HighlightStyle.define([
        { tag: [tags.keyword, tags.controlKeyword, tags.moduleKeyword, tags.self], color: 'var(--code-keyword)' },
        { tag: [tags.string, tags.special(tags.string), tags.character], color: 'var(--code-string)' },
        { tag: [tags.number, tags.bool, tags.null, tags.atom], color: 'var(--code-literal)' },
        { tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment], color: 'var(--code-comment)', fontStyle: 'italic' },
        { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.macroName], color: 'var(--code-function)' },
        { tag: [tags.typeName, tags.className, tags.namespace, tags.labelName], color: 'var(--code-type)' },
        { tag: [tags.definition(tags.variableName), tags.propertyName, tags.variableName, tags.operator, tags.punctuation], color: 'var(--ink)' },
      ]);
      view = new EditorView({
        doc: textarea.value,
        extensions: [
          basicSetup,
          rust(),
          syntaxHighlighting(highlight),
          EditorView.updateListener.of(update => {
            if (update.docChanged) onChange(update.state.doc.toString());
          }),
        ],
        parent: element,
      });
      view.contentDOM.setAttribute('aria-labelledby', labelId);
      view.contentDOM.setAttribute('aria-multiline', 'true');
      view.contentDOM.setAttribute('spellcheck', 'false');
      // Editable content is already a tab stop; the explicit tabindex states it for tools
      // that only count tabindex, so the scrolling editor is recognised as keyboard reachable.
      view.contentDOM.setAttribute('tabindex', '0');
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
