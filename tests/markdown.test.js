import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderInline, renderMarkdown } from '../public/js/domain/markdown.js';

test('raw HTML is escaped instead of injected', () => {
  assert.equal(renderMarkdown('<img src=x onerror="alert(1)"> & <script>x</script>'),
    '<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &lt;script&gt;x&lt;/script&gt;</p>');
});

test('inline code, bold, emphasis and safe links render', () => {
  assert.equal(renderInline('Use `let mut` for **mutable** *bindings*, see [the book](https://doc.rust-lang.org/book/).'),
    'Use <code>let mut</code> for <strong>mutable</strong> <em>bindings</em>, see <a href="https://doc.rust-lang.org/book/">the book</a>.');
});

test('markup inside inline code is escaped and not formatted', () => {
  assert.equal(renderInline('`<T> **x**`'), '<code>&lt;T&gt; **x**</code>');
});

test('unsafe link schemes and attribute breakouts stay plain text', () => {
  assert.equal(renderInline('[click](javascript:alert(1))'), '[click](javascript:alert(1))');
  assert.equal(renderInline('[x](https://a.example/"onclick="y)'),
    '<a href="https://a.example/&quot;onclick=&quot;y">x</a>');
});

test('paragraphs, headings, lists and fenced code blocks', () => {
  const source = '## Moves\n\nOne\nline\n\n- first\n- `second`\n\n```rust\nlet s = "<a>";\n```';
  assert.equal(renderMarkdown(source),
    '<h3>Moves</h3><p>One line</p><ul><li>first</li><li><code>second</code></li></ul>' +
    '<pre><code class="language-rust">let s = &quot;&lt;a&gt;&quot;;</code></pre>');
});

test('bold and emphasis may wrap inline code', () => {
  assert.equal(renderInline('**error: moved `name`** and *see `x`*'),
    '<strong>error: moved <code>name</code></strong> and <em>see <code>x</code></em>');
});

test('stray NUL characters in source cannot forge code placeholders', () => {
  assert.equal(renderInline('a\u00000\u0000b `c`'), 'a0b <code>c</code>');
});
