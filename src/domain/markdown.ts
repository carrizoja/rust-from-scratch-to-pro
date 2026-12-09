// Markdown-lite: a small, safe subset. All source text is escaped before any
// markup is added, so lesson content can never inject raw HTML.
const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = (text: string): string => String(text).replace(/[&<>"']/g, char => entities[char]);

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const SAFE_URL = /^(?:https?:\/\/|\.{0,2}\/|#)/i;

const emphasis = (escaped: string): string => escaped
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>');

function formatText(text: string): string {
  let html = '';
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const [whole, label, url] = match;
    if (!SAFE_URL.test(url)) continue;
    html += emphasis(escapeHtml(text.slice(last, match.index)));
    html += `<a href="${escapeHtml(url)}">${emphasis(escapeHtml(label))}</a>`;
    last = match.index + whole.length;
  }
  return html + emphasis(escapeHtml(text.slice(last)));
}

// Code spans are swapped for NUL-delimited placeholders so emphasis can wrap them
// without formatting their contents; NUL is stripped from the source first.
export function renderInline(text: string): string {
  const spans: string[] = [];
  const source = String(text).replace(/\0/g, '')
    .replace(/`([^`]+)`/g, (_, code) => `\0${spans.push(`<code>${escapeHtml(code)}</code>`) - 1}\0`);
  return formatText(source).replace(/\0(\d+)\0/g, (_, index) => spans[index]);
}

export function renderMarkdown(source: string): string {
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
  const html: string[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (paragraph.length) html.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
    if (list.length) html.push(`<ul>${list.map(item => `<li>${renderInline(item)}</li>`).join('')}</ul>`);
    paragraph = [];
    list = [];
  };

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const fence = line.match(/^```\s*([a-z0-9-]*)\s*$/i);
    if (fence) {
      flush();
      const code: string[] = [];
      while (++index < lines.length && !/^```\s*$/.test(lines[index])) code.push(lines[index]);
      const language = fence[1] ? ` class="language-${escapeHtml(fence[1].toLowerCase())}"` : '';
      html.push(`<pre><code${language}>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    const item = line.match(/^[-*]\s+(.+)$/);
    if (heading) {
      flush();
      const level = heading[1].length + 1; // The lesson title owns <h1>.
      html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
    } else if (item) {
      if (paragraph.length) flush();
      list.push(item[1]);
    } else if (!line.trim()) {
      flush();
    } else {
      if (list.length) flush();
      paragraph.push(line.trim());
    }
  }
  flush();
  return html.join('');
}
