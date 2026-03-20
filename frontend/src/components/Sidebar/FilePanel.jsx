import { useState } from 'react'
import './FilePanel.css'

function FolderItem({ folder, notes, currentNoteId, onOpenNote }) {
  const [open, setOpen] = useState(true)

  return (
    <div>
      <div className="folder-header" onClick={() => setOpen(!open)}>
        <span className={`folder-arrow ${open ? 'open' : ''}`}>▶</span>
        <span style={{ fontSize: '10px', marginRight: '4px' }}>📁</span>
        <span>{folder}</span>
        <span className="folder-count">{notes.length}</span>
      </div>
      {open && (
        <div className="folder-body">
          {notes.map(n => (
            <div
              key={n.id}
              className={`note-item ${currentNoteId === n.id ? 'active' : ''}`}
              onClick={() => onOpenNote(n.id)}
            >
              <span className="note-icon">◈</span>
              {n.title}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FilePanel({ vault, activeTag, currentNoteId, onOpenNote, onNewNote }) {
  return (
    <div id="file-panel" className="panel-active">
      <button className="new-btn" onClick={onNewNote}>+ Nueva nota</button>
      <div id="file-scroll">
        {Object.entries(vault.folders).map(([folder, notes]) => {
          const filtered = activeTag ? notes.filter(n => n.tags.includes(activeTag)) : notes
          return (
            <FolderItem
              key={folder}
              folder={folder}
              notes={filtered}
              currentNoteId={currentNoteId}
              onOpenNote={onOpenNote}
            />
          )
        })}
      </div>
    </div>
  )
}
