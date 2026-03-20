import './StatusBar.css'

export default function StatusBar({ currentNote, folderOf }) {
  if (!currentNote) {
    return (
      <div id="statusbar">
        <span className="stat-pill">—</span>
        <span>—</span>
      </div>
    )
  }

  const text = currentNote.content || ''
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length
  const links = (text.match(/\[\[.+?\]\]/g) || []).length
  const folder = folderOf(currentNote.id)

  return (
    <div id="statusbar">
      <span className="stat-pill">Markdown</span>
      <span>{folder} / {currentNote.title}</span>
      <span className="stat-pill ml">{words} palabras</span>
      <span className="stat-pill">{chars} chars</span>
      <span className="stat-pill">{links} enlaces</span>
    </div>
  )
}
