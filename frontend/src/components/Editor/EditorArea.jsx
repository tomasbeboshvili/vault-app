import { useRef, forwardRef } from 'react'
import MarkdownPreview from './MarkdownPreview'
import GraphView from './GraphView'
import './EditorArea.css'

export default function EditorArea({
  currentNote, currentView, allNotes,
  onContentChange, onOpenNote, editorRef
}) {
  const showEditor = currentNote && (currentView === 'edit' || currentView === 'split')
  const showPreview = currentNote && (currentView === 'preview' || currentView === 'split')
  const showGraph = currentNote && currentView === 'graph'

  if (!currentNote) {
    return (
      <div id="editor-area">
        <div id="empty-state">
          <div className="empty-hex">⬡</div>
          <div>Selecciona una nota o crea una nueva</div>
          <div className="empty-hint">← usa el sidebar izquierdo</div>
        </div>
      </div>
    )
  }

  return (
    <div id="editor-area">
      <textarea
        key={currentNote.id}
        id="editor"
        ref={editorRef}
        spellCheck={false}
        style={{ display: showEditor ? 'block' : 'none' }}
        placeholder={'Escribe en Markdown...\n\nUsa [[nombre]] para enlazar notas\nUsa #etiqueta para organizar ideas\n\n--- separador\n**negrita** *cursiva* `código`'}
        defaultValue={currentNote.content}
        onChange={e => onContentChange(e.target.value)}
      />
      {currentView === 'split' && <div className="split-bar" />}
      <MarkdownPreview
        content={currentNote.content}
        allNotes={allNotes}
        onOpenNote={onOpenNote}
        visible={showPreview}
      />
      <GraphView
        allNotes={allNotes}
        currentNoteId={currentNote.id}
        onOpenNote={onOpenNote}
        visible={showGraph}
      />
    </div>
  )
}
