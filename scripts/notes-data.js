const timeIndex = new URL('../notes/time/index.json', import.meta.url);
const themeIndex = new URL('../notes/theme/topics.json', import.meta.url);

async function readIndex(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url.pathname}: HTTP ${response.status}`);
  return response.json();
}

function articleFromFile({ file, ...metadata }, index) {
  const parts = file.split('/');
  return {
    ...metadata,
    id: parts.at(-1).slice(0, -'.md'.length),
    source: new URL(parts.map(encodeURIComponent).join('/'), index).href,
  };
}

export async function loadNotesDirectory() {
  const [timeline, themes] = await Promise.all([readIndex(timeIndex), readIndex(themeIndex)]);
  const topics = Object.fromEntries(Object.entries(themes).map(([title, files]) => {
    const folder = files[0]?.file.split('/').slice(0, -1).join('/');
    return [folder || title, {
      title,
      articles: files.map((file) => articleFromFile(file, themeIndex)),
    }];
  }));

  return {
    topics,
    notes: timeline.map((file) => articleFromFile(file, timeIndex)),
  };
}
