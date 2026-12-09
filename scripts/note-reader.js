import { readNoteSource } from './note-source.mjs';
import { createTreeEntrance } from './note-tree-motion.js';

function showTitle(title, heading, path, topicTitle) {
  heading.textContent = title;
  path.textContent = title;
  document.title = '~/squaroll/notes/' + (topicTitle ? topicTitle + '/' : '') + title;
}

function normalizeHeadings(content) {
  if (!content.querySelector('h1')) return;

  for (const heading of content.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    if (!heading.textContent.trim()) {
      heading.remove();
      continue;
    }
    const level = Math.min(Number(heading.tagName[1]) + 1, 6);
    const section = document.createElement('h' + level);
    section.append(...heading.childNodes);
    heading.replaceWith(section);
  }
}

function buildOutline(article, outline) {
  const headings = article.querySelectorAll('h2, h3, h4, h5, h6');
  if (!headings.length) return;

  const reserved = new Set(Array.from(document.querySelectorAll('[id]'), (node) => node.id));
  const root = document.createElement('ul');
  const parents = [{ level: 1, list: root }];
  for (const heading of headings) {
    const level = Number(heading.tagName[1]);
    const title = heading.textContent.trim();
    const base = title.normalize('NFKC').toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
    let id = base;
    for (let suffix = 2; reserved.has(id); suffix++) id = base + '-' + suffix;
    reserved.add(id);
    heading.id = id;
    heading.tabIndex = -1;

    while (parents.at(-1).level >= level) parents.pop();
    const parent = parents.at(-1);
    if (!parent.list) {
      parent.list = document.createElement('ul');
      const children = document.createElement('div');
      children.className = 'note-outline-children';
      children.setAttribute('inert', '');
      children.append(parent.list);
      parent.item.append(children);
    }

    const item = document.createElement('li');
    const row = document.createElement('div');
    row.className = 'note-outline-row';
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(id);
    link.textContent = title || '章节';
    row.append(link);
    item.append(row);
    parent.list.append(item);
    parents.push({ level, item });
  }

  outline.append(root);
  outline.hidden = false;
}

function playReaderEntrance(breadcrumb, article, outline) {
  const branches = [...outline.querySelectorAll('.note-outline-children')];
  const entrance = createTreeEntrance(outline, branches, (branch, open) => {
    branch.toggleAttribute('inert', !open);
  });
  function enter() {
    const duration = window.playPageIntro?.(breadcrumb, article);
    if (!outline.hidden) entrance.show(duration);
  }
  enter();

  if (!outline.hidden) {
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      document.documentElement.classList.add('page-intro-pending');
      enter();
    });
  }
}

async function restoreFragment() {
  if (!location.hash) return;
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  const hash = location.hash;
  await document.fonts.ready;
  if (location.hash === hash) target.scrollIntoView();
}

export async function loadNote(note, topicTitle) {
  const breadcrumb = document.querySelector('.terminal-nav');
  const path = document.querySelector('#note-path');
  const article = document.querySelector('.note-article');
  const heading = document.querySelector('#note-title');
  const status = document.querySelector('#note-status');
  const outline = document.querySelector('.note-outline');
  document.querySelector('#notes-separator').hidden = false;
  path.href = location.pathname + location.search;
  path.hidden = false;
  showTitle(note.title, heading, path, topicTitle);

  function updateHeaderOffset() {
    document.body.style.setProperty('--note-header-height', breadcrumb.offsetHeight + 'px');
  }
  updateHeaderOffset();
  new ResizeObserver(updateHeaderOffset).observe(breadcrumb);

  status.textContent = '正在加载笔记…';
  try {
    const [response, { parseMarkdown, formatNoteBlocks, renderMath }] = await Promise.all([
      fetch(note.source),
      import('./note-markdown.js'),
    ]);
    if (!response.ok) throw new Error('HTTP ' + response.status);

    const { fields, body } = readNoteSource(await response.text());
    const content = parseMarkdown(body);
    for (const image of content.querySelectorAll('img[src]')) {
      image.src = new URL(image.getAttribute('src'), response.url).href;
    }
    showTitle(fields.title || note.title, heading, path, topicTitle);
    normalizeHeadings(content);
    formatNoteBlocks(content);
    for (const block of content.querySelectorAll('h2, h3, h4, h5, h6, p, li, dt, dd, td, th, pre, .note-math-display')) {
      block.classList.add('text-cursor');
    }

    status.hidden = true;
    article.append(content);
    buildOutline(article, outline);
    renderMath(article);
    updateHeaderOffset();
    await restoreFragment();
  } catch (error) {
    status.hidden = false;
    status.textContent = '笔记加载失败，请刷新后重试。';
    console.error('Could not load note:', note.id, error);
  } finally {
    playReaderEntrance(breadcrumb, article, outline);
  }
}
