import markdownit from './vendor/markdown-it.min.mjs';
import hljs from './vendor/highlight.min.mjs';
import createDOMPurify from './vendor/dompurify.es.mjs';
import './vendor/katex/katex.min.js';

const md = markdownit({
  html: true,
  breaks: true,
  highlight(source, language) {
    const name = language.toLowerCase();
    if (!name || !hljs.getLanguage(name)) return '';
    return hljs.highlight(source, { language: name, ignoreIllegals: true }).value;
  },
});

const htmlContainerTag = /^<\/?(?:article|aside|blockquote|details|div|figcaption|figure|section|summary)(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*>$/i;
const htmlSummary = /^(?:<details(?=[\s>])[^<>]*>\s*)?<summary(?=[\s>])[^<>]*>.*<\/summary\s*>$/i;

function htmlContainerLine(state, start, end, silent) {
  if (state.sCount[start] - state.blkIndent >= 4) return false;
  const line = state.src.slice(state.bMarks[start] + state.tShift[start], state.eMarks[start]).trimEnd();
  const summary = htmlSummary.test(line);
  if (!summary && !htmlContainerTag.test(line)) return false;
  if (silent) return true;

  // HTML containers keep their tags while the lines inside them still use Markdown.
  const token = state.push(summary ? 'inline' : 'html_block', '', 0);
  token.content = summary ? line : line + '\n';
  if (summary) token.children = [];
  state.line = start + 1;
  return true;
}

md.block.ruler.before('html_block', 'note_html_container', htmlContainerLine, {
  alt: ['paragraph', 'reference', 'blockquote'],
});

const renderFence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const info = md.utils.unescapeAll(token.info);
  const title = info.match(/\s+title=(?:"([^"]*)"|'([^']*)')/);
  if (title) token.attrSet('data-block-title', title[1] ?? title[2]);
  return renderFence(tokens, index, options, env, renderer);
};

function inlineMath(state, silent) {
  const start = state.pos;
  const dollar = state.src[start] === '$';
  const open = dollar ? '$' : '\\(';
  const close = dollar ? '$' : '\\)';
  if (!state.src.startsWith(open, start)) return false;
  const from = start + open.length;
  if (dollar && (state.src[start - 1] === '$' || state.src[from] === '$')) return false;

  for (let end = from; end < state.posMax && state.src[end] !== '\n'; end++) {
    if (state.src.startsWith(close, end)) {
      const content = state.src.slice(from, end).trim();
      if (!content || (dollar && /[\d$]/.test(state.src[end + 1] ?? ''))) return false;
      if (!silent) state.push('math_inline', 'span', 0).content = content;
      state.pos = end + close.length;
      return true;
    }
    if (state.src[end] === '\\') end++;
  }
  return false;
}

function blockMath(state, start, end, silent) {
  if (state.sCount[start] - state.blkIndent >= 4) return false;

  const first = state.src.slice(state.bMarks[start] + state.tShift[start], state.eMarks[start]).trimEnd();
  const open = first.match(/^(\$\$|\\\[|\$$)/)?.[0];
  if (!open) return false;

  const close = open === '\\[' ? '\\]' : open;
  const closes = (text) => open === '$' ? text === close : text.endsWith(close);
  const opening = first.slice(open.length);
  let content = opening;
  let line = start;
  if (!closes(content)) {
    do {
      line++;
      if (line >= end || state.sCount[line] < state.blkIndent && !state.isEmpty(line)) return false;
      content = state.src.slice(state.bMarks[line] + state.tShift[line], state.eMarks[line]).trimEnd();
    } while (!closes(content));
    content = opening + '\n' + state.getLines(start + 1, line, state.blkIndent, true) + content;
  }

  if (!silent) {
    const token = state.push('math_block', 'div', 0);
    token.block = true;
    token.map = [start, line + 1];
    token.content = content.slice(0, -close.length).trim();
    state.line = line + 1;
  }
  return true;
}

md.inline.ruler.before('escape', 'math_inline', inlineMath);
md.block.ruler.after('fence', 'math_block', blockMath, { alt: ['paragraph'] });
md.renderer.rules.math_inline = (tokens, index) =>
  `<span class="note-math">${md.utils.escapeHtml(tokens[index].content)}</span>`;
md.renderer.rules.math_block = (tokens, index) =>
  `<div class="note-math note-math-display">${md.utils.escapeHtml(tokens[index].content)}</div>\n`;

export function parseMarkdown(source) {
  return createDOMPurify(document.defaultView).sanitize(md.render(source), {
    RETURN_DOM_FRAGMENT: true,
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style'],
  });
}

function quoteTitle(quote) {
  const first = quote.firstElementChild;
  if (first?.matches('h1, h2, h3, h4, h5, h6')) return first;

  const lead = first?.firstChild;
  if (first?.tagName !== 'P' || lead?.nodeName !== 'STRONG' || !/[:：]$/.test(lead.textContent.trim())) return null;
  const next = lead.nextSibling;
  if (next && next.nodeName !== 'BR' && !/^\s*\n/.test(next.nodeValue ?? '')) return null;
  if (next?.nodeName === 'BR') next.remove();
  const title = document.createElement('div');
  title.append(lead);
  if (!first.textContent.trim() && !first.firstElementChild) first.remove();
  return title;
}

export function formatNoteBlocks(content) {
  for (const block of content.querySelectorAll('table, ul, ol, blockquote, pre, .note-math-display')) {
    // The outer list already contains its nested items.
    if (block.matches('ul, ol') && block.parentElement?.closest('ul, ol')) continue;

    const panel = document.createElement('div');
    panel.className = 'note-block';
    if (block.classList.contains('note-math-display')) panel.classList.add('note-block-math');
    const title = (block.tagName === 'BLOCKQUOTE' && quoteTitle(block)) || document.createElement('div');
    title.classList.add('note-block-heading');
    if (block.tagName === 'PRE') {
      const code = block.firstElementChild;
      const languageClass = [...(code?.classList ?? [])].find((name) => name.startsWith('language-'));
      const language = languageClass?.slice('language-'.length);
      const name = language && (hljs.getLanguage(language.toLowerCase())?.name || language);
      title.textContent = [name || '纯文本', code?.dataset.blockTitle].filter(Boolean).join(' · ');
      if (code) {
        const lineCount = code.textContent.replace(/\n$/, '').split('\n').length;
        const gutter = document.createElement('span');
        gutter.className = 'note-code-lines';
        gutter.setAttribute('aria-hidden', 'true');
        gutter.dataset.lineNumbers = Array.from({ length: lineCount }, (_, index) => index + 1).join('\n');
        block.prepend(gutter);
      }
    }

    block.replaceWith(panel);
    panel.append(title);
    if (block.tagName === 'TABLE') {
      const scroll = document.createElement('div');
      scroll.className = 'note-table-scroll';
      panel.append(scroll);
      scroll.append(block);
    } else {
      panel.append(block);
    }
  }
}

export function renderMath(article) {
  for (const math of article.querySelectorAll('.note-math')) {
    self.katex.render(math.textContent, math, {
      displayMode: math.classList.contains('note-math-display'),
      throwOnError: false,
      trust: false,
    });
  }
}
