import './TagPanel.css'

export default function TagPanel({ allNotes, activeTag, onSetTag, onClearTag }) {
  const counts = {}
  allNotes().forEach(n => (n.tags || []).forEach(t => counts[t] = (counts[t] || 0) + 1))
  const tags = Object.keys(counts).sort()

  return (
    <div id="tag-panel" className="panel-active">
      <div id="tag-scroll">
        <div className="tag-section-title">Todas las etiquetas</div>
        <div className="tag-cloud">
          {tags.map(t => (
            <span
              key={t}
              className={`tag-pill ${activeTag === t ? 'active' : ''}`}
              onClick={() => onSetTag(t)}
            >
              <span className="tag-hash">#</span>{t}
              <span className="tag-cnt">{counts[t]}</span>
            </span>
          ))}
        </div>
        {activeTag && (
          <button className="clear-filter" onClick={onClearTag}>
            ✕ Quitar filtro
          </button>
        )}
      </div>
    </div>
  )
}
