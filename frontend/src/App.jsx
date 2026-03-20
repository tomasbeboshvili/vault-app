import { useRef, useEffect, useState } from 'react'
import { useVault } from './store/useVault'
import Topbar from './components/Topbar'
import Sidebar from './components/Sidebar/Sidebar'
import Toolbar from './components/Editor/Toolbar'
import EditorArea from './components/Editor/EditorArea'
import StatusBar from './components/StatusBar'
import Modal from './components/Modal'
import './App.css'

export default function App() {
  const {
    vault, loading,
    currentNote, currentNoteId, currentView, activeTag, sidebarCollapsed,
    allNotes, folderOf,
    openNote, updateNoteContent, updateNoteTitle, saveNote,
    newNote, deleteNote, exportNote,
    setCurrentView, setActiveTag, setSidebarCollapsed,
  } = useVault()

  const editorRef      = useRef(null)
  const contentTimer   = useRef(null)   // debounce content saves
  const titleTimer     = useRef(null)   // debounce title saves
  const noteRef        = useRef(null)   // always points to latest currentNote
  const [deletingNote, setDeletingNote] = useState(null)

  useEffect(() => { noteRef.current = currentNote }, [currentNote])

  // ── Keyboard shortcuts ─────────────────────────────────────────────────
  useEffect(() => {
    function onKeyDown(e) {
      const ctrl = e.metaKey || e.ctrlKey

      if (ctrl && e.key === 's') {
        e.preventDefault()
        // flush pending saves immediately
        const note = noteRef.current
        if (note) {
          clearTimeout(contentTimer.current)
          clearTimeout(titleTimer.current)
          saveNote(note.id, note.title, note.content)
        }
      }

      if (ctrl && e.key === 'b' && currentNote) { e.preventDefault(); fmtFromApp('**', '**') }
      if (ctrl && e.key === 'i' && currentNote) { e.preventDefault(); fmtFromApp('*', '*') }

      if (ctrl && currentNote) {
        if (e.key === 'e' && !e.shiftKey) { e.preventDefault(); setCurrentView(v => v === 'preview' ? 'edit' : 'preview') }
        if (e.key === 'e' &&  e.shiftKey) { e.preventDefault(); setCurrentView('split') }
        if (e.key === 'g' &&  e.shiftKey) { e.preventDefault(); setCurrentView('graph') }
      }

      if (ctrl && e.key === 'n') { e.preventDefault(); handleNewNote() }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [currentNote])

  // ── Handlers ───────────────────────────────────────────────────────────

  function fmtFromApp(before, after) {
    const ed = editorRef.current
    if (!ed || !currentNote) return
    const s = ed.selectionStart, e = ed.selectionEnd
    const sel = ed.value.substring(s, e)
    const newVal = ed.value.substring(0, s) + before + sel + after + ed.value.substring(e)
    ed.value = newVal
    ed.selectionStart = ed.selectionEnd = s + before.length + sel.length
    ed.focus()
    handleContentChange(newVal)
  }

  function handleContentChange(content) {
    if (!currentNote) return
    const { id, title } = currentNote
    updateNoteContent(id, content)           // immediate: keeps preview in sync

    clearTimeout(contentTimer.current)
    contentTimer.current = setTimeout(() => {
      saveNote(id, title, content)           // debounced: write to disk
    }, 800)
  }

  function handleTitleChange(title) {
    if (!currentNote) return
    const { id } = currentNote
    updateNoteTitle(id, title)               // immediate: update sidebar

    clearTimeout(titleTimer.current)
    titleTimer.current = setTimeout(() => {
      const note = noteRef.current
      if (note) saveNote(id, title, note.content)  // debounced: may rename file
    }, 600)
  }

  async function handleNewNote() {
    const id = await newNote()
    openNote(id)
  }

  async function handleDeleteConfirm() {
    if (deletingNote) {
      await deleteNote(deletingNote.id)
      setDeletingNote(null)
    }
  }

  // ── Loading ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div id="app-root" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <span style={{ color: 'var(--text2)', fontSize: 13 }}>Cargando vault…</span>
      </div>
    )
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div id="app-root">
      <Topbar
        currentNote={currentNote}
        folderOf={folderOf}
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        onExport={() => currentNote && exportNote(currentNote.id)}
        onDelete={() => currentNote && setDeletingNote(currentNote)}
      />

      <div id="app">
        <Sidebar
          collapsed={sidebarCollapsed}
          vault={vault}
          allNotes={allNotes}
          activeTag={activeTag}
          currentNoteId={currentNoteId}
          onOpenNote={openNote}
          onNewNote={handleNewNote}
          onSetTag={setActiveTag}
          onClearTag={() => setActiveTag(null)}
        />

        <div id="main">
          {currentNote && (
            <Toolbar
              note={currentNote}
              currentView={currentView}
              editorRef={editorRef}
              onTitleChange={handleTitleChange}
              onViewChange={setCurrentView}
            />
          )}

          <EditorArea
            currentNote={currentNote}
            currentView={currentView}
            allNotes={allNotes}
            onContentChange={handleContentChange}
            onOpenNote={openNote}
            editorRef={editorRef}
          />

          <StatusBar currentNote={currentNote} folderOf={folderOf} />
        </div>
      </div>

      {deletingNote && (
        <Modal
          note={deletingNote}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingNote(null)}
        />
      )}
    </div>
  )
}
