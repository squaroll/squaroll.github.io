export function readNoteSource(source) {
  const header = source.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m);
  if (header?.index !== 0) return { fields: {}, body: source };

  const fields = {};
  for (const line of header[1].split(/\r?\n/)) {
    const field = line.match(/^(title|date|tags):[ \t]*(.*)$/);
    if (field) fields[field[1]] = field[2].trim();
  }
  return { fields, body: source.slice(header[0].length) };
}
