import { loadNotesDirectory } from './notes-data.js';
import { createTreeEntrance } from './note-tree-motion.js';

const directory = document.querySelector('.notes-directory');
const empty = document.querySelector('#notes-empty');
const search = document.querySelector('#note-query');
empty.textContent = '正在加载笔记目录…';
empty.hidden = false;
const catalog = await loadNotesDirectory().catch((error) => {
  console.error('Could not load the notes directory:', error);
  return null;
});
const { notes, topics } = catalog ?? { notes: [], topics: {} };
const params = new URLSearchParams(location.search);
const requestedTopic = params.get('topic');
const requestedNote = params.get('note');
const topicId = Object.hasOwn(topics, requestedTopic) ? requestedTopic : null;
const topic = topics[topicId];
const selectedNote = (topic ? topic.articles : notes).find((note) => note.id === requestedNote);
const missingRoute = (requestedTopic && !topic) || (requestedNote && !selectedNote);

function directoryUrl(id, noteId) {
  const query = new URLSearchParams();
  if (id) query.set('topic', id);
  if (noteId) query.set('note', noteId);
  return query.size ? 'notes.html?' + query : 'notes.html';
}

if (topic || selectedNote) {
  document.querySelector('.terminal-disclosure').hidden = true;
  document.querySelector('#notes-index').hidden = false;
}

if (topic) {
  document.querySelector('#notes-separator').hidden = false;
  const path = document.querySelector('#topic-path');
  path.hidden = false;
  path.textContent = topic.title;
  path.href = directoryUrl(topicId);
  if (!selectedNote) path.setAttribute('aria-current', 'page');
  document.querySelector('#topic-note-separator').hidden = !selectedNote;
  directory.setAttribute('aria-label', topic.title + '文章目录');
  document.title += '/' + topic.title;
}

const topicLinks = document.querySelector('#topic-links');
for (const [id, { title }] of Object.entries(topics)) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = directoryUrl(id);
  link.textContent = title;
  if (id === topicId) link.setAttribute('aria-current', 'page');
  item.append(link);
  topicLinks.append(item);
}

function createNoteLink(note) {
  const link = document.createElement('a');
  link.href = directoryUrl(topicId, note.id);
  link.textContent = note.title;
  return link;
}

function initTopicDirectory() {
  const list = document.querySelector('#topic-articles');
  for (const article of topic.articles) {
    const item = document.createElement('li');
    item.append(createNoteLink(article));
    list.append(item);
  }

  list.hidden = !topic.articles.length;
  empty.hidden = !list.hidden;
  empty.textContent = '暂无文章。';
}

function createTimelineItem(note) {
  const item = document.createElement('li');
  const link = createNoteLink(note);
  const day = document.createElement('time');
  day.dateTime = note.date;
  day.textContent = note.date.slice(8);
  const title = document.createElement('span');
  title.textContent = note.title;

  link.replaceChildren(day, title);
  item.append(link);
  return {
    item,
    tags: note.tags ?? [],
    searchText: (note.title + ' ' + note.date).normalize('NFKC').toLocaleLowerCase(),
  };
}

function setFolderOpen(group, open) {
  group.toggle.setAttribute('aria-expanded', String(open));
  group.list.inert = !open;
}

function initTimeline() {
  const tree = document.querySelector('#notes-tree');
  const months = new Map();
  const sortedNotes = [...notes].sort((first, second) => second.date.localeCompare(first.date));
  for (const note of sortedNotes) {
    const month = note.date.slice(0, 7);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(note);
  }

  const folders = [];
  const entrance = createTreeEntrance(directory, folders, setFolderOpen);

  for (const month of [...months.keys()].sort().reverse()) {
    const item = document.createElement('li');
    const toggle = document.createElement('button');
    toggle.className = 'notes-folder-toggle';
    toggle.type = 'button';
    toggle.textContent = month;
    const content = document.createElement('div');
    content.className = 'notes-folder-content';
    const list = document.createElement('ul');
    list.id = 'notes-month-' + month;
    toggle.setAttribute('aria-controls', list.id);
    const entries = months.get(month).map(createTimelineItem);
    list.append(...entries.map((result) => result.item));

    content.append(list);
    item.append(toggle, content);
    tree.append(item);
    const group = { item, toggle, list, entries, wasOpen: true };
    setFolderOpen(group, true);
    toggle.addEventListener('click', () => {
      entrance.cancelOpening(group);
      setFolderOpen(group, toggle.getAttribute('aria-expanded') !== 'true');
    });
    folders.push(group);
  }

  const tagGroup = document.querySelector('#timeline-tags');
  const controls = document.querySelector('#tag-options');
  const resetTags = document.querySelector('#reset-tags');
  const tags = new Set(notes.flatMap((note) => note.tags ?? []));
  for (const tag of tags) {
    const label = document.createElement('label');
    const option = document.createElement('input');
    const caption = document.createElement('span');
    option.type = 'checkbox';
    option.name = 'timeline-tag';
    option.value = tag;
    caption.textContent = tag;
    label.append(option, caption);
    controls.append(label);
  }

  let filtering = false;
  function updateFilters() {
    entrance.finishOpening();
    const selectedTags = Array.from(controls.querySelectorAll('input:checked'), (option) => option.value);
    resetTags.setAttribute('aria-pressed', String(!selectedTags.length));
    const query = search.value.normalize('NFKC').trim().toLocaleLowerCase();
    const terms = query ? query.split(/\s+/) : [];
    const filtered = Boolean(selectedTags.length || query);
    let matches = 0;
    for (const group of folders) {
      if (!filtering && filtered) group.wasOpen = group.toggle.getAttribute('aria-expanded') === 'true';
      let groupMatches = 0;
      for (const { item, searchText, tags: noteTags } of group.entries) {
        const matchesTag = !selectedTags.length || selectedTags.some((tag) => noteTags.includes(tag));
        item.hidden = !matchesTag || !terms.every((term) => searchText.includes(term));
        if (!item.hidden) groupMatches++;
      }
      group.item.hidden = filtered && groupMatches === 0;
      if (filtered && groupMatches) setFolderOpen(group, true);
      if (!filtered && filtering) setFolderOpen(group, group.wasOpen);
      matches += groupMatches;
    }

    filtering = filtered;
    tagGroup.hidden = !tags.size;
    tree.hidden = matches === 0 && (filtered || !folders.length);
    empty.hidden = !tree.hidden;
    directory.scrollTop = 0;
  }

  search.addEventListener('input', updateFilters);
  controls.addEventListener('change', updateFilters);
  resetTags.addEventListener('click', () => {
    for (const option of controls.querySelectorAll('input:checked')) option.checked = false;
    updateFilters();
  });
  updateFilters();

  return (typingDuration) => entrance.show(typingDuration, !filtering);
}

function initSearchCaret() {
  const measure = document.querySelector('.notes-search-measure');
  const caret = document.querySelector('.notes-search-caret');

  function updateCaret() {
    const focused = document.activeElement === search;
    caret.hidden = focused ? search.selectionStart !== search.selectionEnd : Boolean(search.value);
    if (caret.hidden) return;
    measure.textContent = focused ? search.value.slice(0, search.selectionStart) : '';
    const offset = measure.getBoundingClientRect().width - search.scrollLeft;
    caret.style.setProperty('--caret-offset', Math.max(0, offset) + 'px');
  }

  for (const event of ['focus', 'blur', 'input', 'select', 'scroll']) {
    search.addEventListener(event, updateCaret, { passive: true });
  }
  document.addEventListener('selectionchange', () => {
    if (document.activeElement === search) updateCaret();
  });
  new ResizeObserver(updateCaret).observe(search);
  document.fonts.ready.then(updateCaret);
  updateCaret();
}

let showTree;
if (!catalog) {
  document.querySelector('.notes-search').hidden = true;
  empty.textContent = '笔记目录加载失败，请刷新后重试。';
} else if (missingRoute) {
  document.querySelector('.notes-search').hidden = true;
  empty.textContent = '未找到该专题或笔记。';
} else if (selectedNote) {
  const reader = document.querySelector('.note-reader');
  document.body.classList.add('note-page');
  document.querySelector('.notes-main').hidden = true;
  document.querySelector('.notes-search').hidden = true;
  reader.hidden = false;
  import('./note-reader.js').then(({ loadNote }) => loadNote(selectedNote, topic?.title));
} else if (topic) {
  document.querySelector('#notes-tree').hidden = true;
  document.querySelector('.notes-search').hidden = true;
  initTopicDirectory();
  showTree = createTreeEntrance(directory).show;
} else {
  showTree = initTimeline();
  initSearchCaret();
}

if (!selectedNote || missingRoute || !catalog) {
  function enterDirectory() {
    const typingDuration = window.playPageIntro?.(
      document.querySelector('.terminal-nav'),
      document.querySelector('.notes-sidebar'),
      document.querySelector('.notes-search'),
    );
    showTree?.(typingDuration);
  }

  enterDirectory();
  if (showTree) {
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted) return;
      document.documentElement.classList.add('page-intro-pending');
      enterDirectory();
    });
  }
}
