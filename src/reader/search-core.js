export function prepareIndex(index) {
  return {
    chapters: index.chapters.map(c => ({ ...c, search: (c.title + " " + c.subtitle).toLowerCase() })),
    passages: index.passages.map(p => {
      const fields = {};
      for (const key of ["original", "modern", "note"]) {
        const text = (p[key] || "").replace(/\s+/g, " ");
        fields[key] = { text, lower: text.toLowerCase() };
      }
      return { canto: p.canto, start: p.start, end: p.end, fields };
    }),
  };
}

export function search(index, query, scope) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return { total: 0, chapters: [], passages: [] };
  const words = q.split(/\s+/);
  const keys = scope === "all" ? ["original", "modern", "note"] : [scope];
  let total = 0;
  const passages = [];
  for (const p of index.passages) {
    for (const key of keys) {
      const field = p.fields[key];
      if (!field || !words.every(word => field.lower.includes(word))) continue;
      total++;
      if (passages.length < 100) {
        const at = Math.max(0, field.lower.indexOf(words[0]));
        const start = Math.max(0, at - 65);
        const end = Math.min(field.text.length, at + 200);
        passages.push({ canto:p.canto, start:p.start, end:p.end, key,
          snippet:(start ? "…" : "") + field.text.slice(start,end) + (end < field.text.length ? "…" : "") });
      }
      break;
    }
  }
  const chapters = scope === "all" ? index.chapters.filter(c => c.search.includes(q)).map(c => ({ number:c.number, title:c.title })) : [];
  return { total, chapters, passages };
}
