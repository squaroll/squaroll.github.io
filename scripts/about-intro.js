document.documentElement.classList.add('about-intro-pending', 'about-art-pending');

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const title = document.querySelector('.about-title');
  const finalCaret = document.querySelector('.about-bio-caret');
  const glyphs = [];
  const replacements = [];
  let titleEnd = 0;

  for (const block of document.querySelectorAll('[data-about-type]')) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest('.terminal-links, .about-bio-caret')) nodes.push(node);
    }

    for (const node of nodes) {
      if (!node.data.trim()) continue;
      const fragment = document.createDocumentFragment();
      const spans = [];
      for (const character of node.data) {
        const span = document.createElement('span');
        span.className = 'about-type-glyph';
        span.textContent = character;
        fragment.append(span);
        spans.push(span);
        glyphs.push(span);
      }
      node.replaceWith(fragment);
      replacements.push({ node, spans });
    }
    if (block === title) titleEnd = glyphs.length;
  }

  root.classList.add('about-typing');
  let typed = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const timer = setInterval(() => {
      glyphs[typed - 1]?.classList.remove('about-type-current');
      const glyph = glyphs[typed++];
      glyph.classList.add('about-type-visible', 'about-type-current');
      if (typed === titleEnd) root.classList.remove('about-art-pending');
      if (typed < glyphs.length) return;

      clearInterval(timer);
      for (const { node, spans } of replacements) {
        spans[0].replaceWith(node);
        for (const span of spans.slice(1)) span.remove();
      }
      root.classList.remove('about-intro-pending', 'about-typing');
      finalCaret.classList.add('caret-blinking');
    }, 34);
  }));
});
