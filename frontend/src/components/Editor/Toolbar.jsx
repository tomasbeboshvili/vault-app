import './Toolbar.css'

export default function Toolbar({ note, currentView, editorRef, onTitleChange, onViewChange }) {
  function fmt(before, after) {
    const ed = editorRef.current
    if (!ed) return
    const s = ed.selectionStart, e = ed.selectionEnd
    const sel = ed.value.substring(s, e)
    ed.value = ed.value.substring(0, s) + before + sel + after + ed.value.substring(e)
    ed.selectionStart = ed.selectionEnd = s + before.length + sel.length
    ed.focus()
    ed.dispatchEvent(new Event('input', { bubbles: true }))
  }

  function fmtLine(prefix) {
    const ed = editorRef.current
    if (!ed) return
    const s = ed.selectionStart
    const lineStart = ed.value.lastIndexOf('\n', s - 1) + 1
    ed.value = ed.value.substring(0, lineStart) + prefix + ed.value.substring(lineStart)
    ed.selectionStart = ed.selectionEnd = s + prefix.length
    ed.focus()
    ed.dispatchEvent(new Event('input', { bubbles: true }))
  }

  return (
    <div id="toolbar">
      <button className="t-btn" onClick={() => fmt('**','**')} title="Negrita"><b>B</b></button>
      <button className="t-btn" onClick={() => fmt('*','*')} title="Cursiva"><i>I</i></button>
      <button className="t-btn" onClick={() => fmt('~~','~~')} title="Tachado"><s>S</s></button>
      <button className="t-btn" onClick={() => fmt('`','`')} title="Código">⌥</button>
      <div className="t-sep" />
      <button className="t-btn" onClick={() => fmtLine('# ')}>H1</button>
      <button className="t-btn" onClick={() => fmtLine('## ')}>H2</button>
      <button className="t-btn" onClick={() => fmtLine('### ')}>H3</button>
      <div className="t-sep" />
      <button className="t-btn" onClick={() => fmtLine('- ')}>• Lista</button>
      <button className="t-btn" onClick={() => fmtLine('1. ')}>1. Lista</button>
      <button className="t-btn" onClick={() => fmtLine('> ')}>❝ Cita</button>
      <button className="t-btn" onClick={() => fmtLine('- [ ] ')}>☐ Tarea</button>
      <button className="t-btn" onClick={() => fmt('[[',']]')} title="Enlace wiki">{'[[ ]]'}</button>
      <div className="t-sep" />
      <input
        id="note-title-input"
        type="text"
        placeholder="Título de la nota..."
        value={note?.title || ''}
        onChange={e => onTitleChange(e.target.value)}
      />
      <div className="view-group">
        {[
          { key: 'edit', label: '✎', title: 'Editar (Ctrl+E desde preview)' },
          { key: 'split', label: '⊟', title: 'Dividido (Ctrl+Shift+E)' },
          { key: 'preview', label: '◉', title: 'Preview (Ctrl+E)' },
          { key: 'graph', label: '⬡', title: 'Grafo (Ctrl+Shift+G)' },
        ].map(v => (
          <button
            key={v.key}
            className={`v-btn ${currentView === v.key ? 'active' : ''}`}
            onClick={() => onViewChange(v.key)}
            title={v.title}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  )
}
