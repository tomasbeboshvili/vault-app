import { useState } from 'react'
import SearchBox from './SearchBox'
import FilePanel from './FilePanel'
import TagPanel from './TagPanel'
import './Sidebar.css'

export default function Sidebar({
  collapsed, vault, allNotes, activeTag, currentNoteId,
  onOpenNote, onNewNote, onSetTag, onClearTag
}) {
  const [tab, setTab] = useState('files')

  return (
    <div id="sidebar" className={collapsed ? 'collapsed' : ''}>
      <div id="sidebar-top">
        <SearchBox allNotes={allNotes} onOpenNote={onOpenNote} />
      </div>

      <div id="sidebar-tabs">
        <button
          className={`stab ${tab === 'files' ? 'active' : ''}`}
          onClick={() => setTab('files')}
        >
          Archivos
        </button>
        <button
          className={`stab ${tab === 'tags' ? 'active' : ''}`}
          onClick={() => setTab('tags')}
        >
          Etiquetas
        </button>
      </div>

      {tab === 'files' ? (
        <FilePanel
          vault={vault}
          activeTag={activeTag}
          currentNoteId={currentNoteId}
          onOpenNote={onOpenNote}
          onNewNote={onNewNote}
        />
      ) : (
        <TagPanel
          allNotes={allNotes}
          activeTag={activeTag}
          onSetTag={onSetTag}
          onClearTag={onClearTag}
        />
      )}
    </div>
  )
}
