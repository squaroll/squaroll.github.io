const pageIntroRoot = document.documentElement;
pageIntroRoot.classList.add('page-intro-pending');
let finishActivePageIntro;

function playPageIntro(...regions) {
  if (!pageIntroRoot.classList.contains('page-intro-pending')) return 0;
  finishActivePageIntro?.();

  const replacements = [];
  const glyphs = [];
  const range = document.createRange();
  if (typeof range.getClientRects !== 'function') {
    pageIntroRoot.classList.remove('page-intro-pending');
    return 0;
  }
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;
  const inViewport = ({ top, bottom, left, right }) =>
    top < window.innerHeight && bottom > 0 && left < window.innerWidth && right > 0;
  const nodes = new Set();

  try {
    for (const region of regions) {
      const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!node.data.trim() || parent.closest('[hidden], .sr-only, .katex, pre, script, style, svg')) continue;
        const disclosure = parent.closest('details:not([open])');
        if (disclosure && !disclosure.firstElementChild?.contains(parent)) continue;
        range.selectNodeContents(node);
        if ([...range.getClientRects()].some(inViewport)) nodes.add(node);
      }
    }

    for (const node of nodes) {
      const wrapper = document.createElement('span');
      wrapper.className = 'page-type-text';
      const characters = segmenter
        ? Array.from(segmenter.segment(node.data), ({ segment }) => segment)
        : Array.from(node.data);
      for (const character of characters) {
        const span = document.createElement('span');
        span.textContent = character;
        wrapper.append(span);
      }
      node.replaceWith(wrapper);
      replacements.push({ node, wrapper });
    }

    for (const { wrapper } of replacements) {
      const navigation = Boolean(wrapper.closest('.terminal-nav'));
      for (const span of wrapper.children) {
        if (!span.textContent.trim()) continue;
        const rect = span.getBoundingClientRect();
        if (!inViewport(rect)) continue;
        // Breadcrumb separators are separate flex items, so keep their document order.
        glyphs.push({
          span,
          lane: navigation ? 0 : 1,
          row: navigation ? 0 : Math.round(rect.top / 4),
          left: navigation ? 0 : rect.left,
        });
      }
    }
    glyphs.sort((first, second) => first.lane - second.lane || first.row - second.row || first.left - second.left);
    for (const { span } of glyphs) span.classList.add('page-type-glyph');
  } finally {
    pageIntroRoot.classList.remove('page-intro-pending');
  }

  let frame = 0;
  let typed = 0;
  let start;
  const duration = Math.min(glyphs.length * 34, 1500);

  function finish() {
    cancelAnimationFrame(frame);
    window.removeEventListener('click', finish);
    window.removeEventListener('keydown', finish, true);
    for (const { node, wrapper } of replacements) wrapper.replaceWith(node);
    finishActivePageIntro = null;
  }

  function type(now) {
    start ??= now;
    const next = Math.min(glyphs.length, 1 + Math.floor((now - start) / duration * glyphs.length));
    if (next > typed) {
      glyphs[typed - 1]?.span.classList.remove('page-type-current');
      while (typed < next) glyphs[typed++].span.classList.remove('page-type-glyph');
      glyphs[typed - 1].span.classList.add('page-type-current');
    }
    if (typed < glyphs.length) {
      frame = requestAnimationFrame(type);
    } else {
      finish();
    }
  }

  if (!glyphs.length) {
    finish();
    return 0;
  }
  finishActivePageIntro = finish;
  window.addEventListener('click', finish);
  window.addEventListener('keydown', finish, true);
  frame = requestAnimationFrame(type);
  return duration;
}

if (!document.currentScript?.hasAttribute('data-manual')) {
  document.addEventListener('DOMContentLoaded', () => playPageIntro(...document.querySelectorAll('[data-page-type]')));
}
