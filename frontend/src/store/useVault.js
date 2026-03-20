import { useState, useEffect, useCallback } from 'react'
import { extractTags } from '../utils/tags'

// ── API helpers ───────────────────────────────────────────────────────────

function noteUrl(id) {
  const slash = id.indexOf('/')
  const folder = id.slice(0, slash)
  const file   = id.slice(slash + 1)
  return `/api/notes/${encodeURIComponent(folder)}/${encodeURIComponent(file)}`
}

// ── Hook ──────────────────────────────────────────────────────────────────

export function useVault() {
  const [vault,            setVault]            = useState({ folders: {} })
  const [loading,          setLoading]          = useState(true)
  const [currentNoteId,    setCurrentNoteId]    = useState(null)
  const [currentView,      setCurrentView]      = useState('edit')
  const [activeTag,        setActiveTag]        = useState(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // ── Initial load ────────────────────────────────────────────────────────
  useEffect(() => {
    fetch('/api/vault')
      .then(r => r.json())
      .then(data => { setVault(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // ── Derived ─────────────────────────────────────────────────────────────
  const allNotes = useCallback(() => Object.values(vault.folders).flat(), [vault])
  const findNote = useCallback((id) => allNotes().find(n => n.id === id) ?? null, [allNotes])
  const folderOf = useCallback((id) =>
    Object.entries(vault.folders).find(([, ns]) => ns.find(n => n.id === id))?.[0] ?? null,
    [vault]
  )
  const currentNote = findNote(currentNoteId)

  // ── Optimistic state update (no API call) ───────────────────────────────
  const updateNoteContent = useCallback((id, content) => {
    setVault(prev => {
      const next = { ...prev, folders: {} }
      for (const [f, notes] of Object.entries(prev.folders)) {
        next.folders[f] = notes.map(n =>
          n.id === id ? { ...n, content, tags: extractTags(content) } : n
        )
      }
      return next
    })
  }, [])

  const updateNoteTitle = useCallback((id, title) => {
    setVault(prev => {
      const next = { ...prev, folders: {} }
      for (const [f, notes] of Object.entries(prev.folders)) {
        next.folders[f] = notes.map(n => n.id === id ? { ...n, title } : n)
      }
      return next
    })
  }, [])

  // ── Persist to server ───────────────────────────────────────────────────
  const saveNote = useCallback(async (id, title, content) => {
    const res = await fetch(noteUrl(id), {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ title, content }),
    })
    const updated = await res.json()

    // If the title changed the filename the server returns a new ID — sync it
    if (updated.id !== id) {
      setVault(prev => {
        const next = { ...prev, folders: {} }
        for (const [f, notes] of Object.entries(prev.folders)) {
          next.folders[f] = notes.map(n => n.id === id ? updated : n)
        }
        return next
      })
      setCurrentNoteId(updated.id)
    }

    return updated
  }, [])

  // ── Create ──────────────────────────────────────────────────────────────
  const newNote = useCallback(async () => {
    const folder = Object.keys(vault.folders)[0] ?? 'Personal'
    const res = await fetch('/api/notes', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ folder, title: 'Nueva nota', content: '# Nueva nota\n\n' }),
    })
    const note = await res.json()
    setVault(prev => ({
      ...prev,
      folders: {
        ...prev.folders,
        [folder]: [...(prev.folders[folder] ?? []), note],
      },
    }))
    return note.id
  }, [vault.folders])

  // ── Delete ──────────────────────────────────────────────────────────────
  const deleteNote = useCallback(async (id) => {
    await fetch(noteUrl(id), { method: 'DELETE' })
    setVault(prev => {
      const next = { ...prev, folders: {} }
      for (const [f, notes] of Object.entries(prev.folders)) {
        next.folders[f] = notes.filter(n => n.id !== id)
      }
      return next
    })
    if (currentNoteId === id) setCurrentNoteId(null)
  }, [currentNoteId])

  // ── Export ──────────────────────────────────────────────────────────────
  const exportNote = useCallback((id) => {
    const note = findNote(id)
    if (!note) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([note.content], { type: 'text/markdown' }))
    a.download = note.title.replace(/[^a-z0-9]/gi, '_') + '.md'
    a.click()
  }, [findNote])

  return {
    vault, loading,
    currentNote, currentNoteId, currentView, activeTag, sidebarCollapsed,
    allNotes, findNote, folderOf,
    openNote: setCurrentNoteId,
    updateNoteContent, updateNoteTitle, saveNote,
    newNote, deleteNote, exportNote,
    setCurrentView, setActiveTag, setSidebarCollapsed,
  }
}
