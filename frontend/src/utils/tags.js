export function extractTags(content) {
  return [...new Set(
    (content.match(/#([a-záéíóúñA-Z0-9_-]+)/g) || []).map(t => t.slice(1))
  )]
}
