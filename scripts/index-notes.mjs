import { readdir, readFile, writeFile } from 'node:fs/promises';
import { readNoteSource } from './note-source.mjs';

async function readArticleFields(file, directory) {
  const path = file.split('/').map(encodeURIComponent).join('/');
  const { fields } = readNoteSource(await readFile(new URL(path, directory), 'utf8'));
  if (!fields.title) throw new Error(`${file} needs a title in its front matter.`);
  return fields;
}

const timeDirectory = new URL('../notes/time/', import.meta.url);
const themeDirectory = new URL('../notes/theme/', import.meta.url);
const topicIndex = new URL('topics.json', themeDirectory);
const [files, topics] = await Promise.all([
  readdir(timeDirectory, { withFileTypes: true }),
  readFile(topicIndex, 'utf8').then(JSON.parse),
]);
const articles = [];
for (const file of files) {
  if (!file.isFile() || !file.name.endsWith('.md')) continue;

  const fields = await readArticleFields(file.name, timeDirectory);
  if (!/^\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2}:\d{2})?$/.test(fields.date ?? '')) {
    throw new Error(`${file.name} needs a date in YYYY-MM-DD or YYYY-MM-DD HH:mm:ss format.`);
  }
  articles.push({
    file: file.name,
    title: fields.title,
    date: fields.date,
    tags: fields.tags ? [fields.tags] : [],
  });
}

let topicCount = 0;
for (const entries of Object.values(topics)) {
  for (const entry of entries) {
    const { title } = await readArticleFields(entry.file, themeDirectory);
    entry.title = title;
    topicCount++;
  }
}

articles.sort((first, second) => second.date.localeCompare(first.date) || first.file.localeCompare(second.file));
for (const article of articles) article.date = article.date.slice(0, 10);
await Promise.all([
  writeFile(new URL('index.json', timeDirectory), JSON.stringify(articles, null, 2) + '\n'),
  writeFile(topicIndex, JSON.stringify(topics, null, 2) + '\n'),
]);
console.log(`Indexed ${articles.length} timeline notes and ${topicCount} topic notes.`);
