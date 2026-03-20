function escHtml(s) {
  return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}

export function parseMarkdown(text, notes = [], onOpenNote) {
  let h = text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/```([\s\S]*?)```/g, (_, c) => `<pre><code>${c.trim()}</code></pre>`)
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/^#{3} (.+)$/gm, '<h3>$1</h3>')
    .replace(/^#{2} (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/~~(.+?)~~/g, '<s>$1</s>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^---$/gm, '<hr>')
    .replace(/\|(.+)\|/g, (m) => {
      const cells = m.split('|').filter(c => c.trim() !== '')
      return '<tr>' + cells.map(c =>
        c.trim().match(/^[-:]+$/) ? '' : `<td>${c.trim()}</td>`
      ).join('') + '</tr>'
    })
    .replace(/(<tr>.*<\/tr>)/gs, '<table>$1</table>')
    .replace(/- \[x\]/gi, '<li><input type="checkbox" checked disabled>')
    .replace(/- \[ \]/g, '<li><input type="checkbox" disabled>')
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (_, target, label) => {
      const found = notes.find(n => n.title.toLowerCase() === target.toLowerCase())
      return found
        ? `<span class="wikilink" data-note-id="${found.id}">${escHtml(label)}</span>`
        : `<span class="wikilink broken">[[${escHtml(label)}]]</span>`
    })
    .replace(/\[\[([^\]]+)\]\]/g, (_, t) => {
      const found = notes.find(n => n.title.toLowerCase() === t.toLowerCase())
      return found
        ? `<span class="wikilink" data-note-id="${found.id}">[[${escHtml(t)}]]</span>`
        : `<span class="wikilink broken">[[${escHtml(t)}]]</span>`
    })
    .replace(/#([a-záéíóúñA-Z0-9_-]+)/g, '<span class="tag-inline">#$1</span>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank">$1</a>')

  return h.split('\n').map(line => {
    if (line.match(/^<(h[123]|pre|ul|ol|li|blockquote|hr|table|tr|div)/)) return line
    if (line.trim() === '') return '<br>'
    return `<p>${line}</p>`
  }).join('\n')
}
