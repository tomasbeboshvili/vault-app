import { useEffect, useRef } from 'react'
import { parseMarkdown } from '../../utils/markdown'
import './MarkdownPreview.css'

export default function MarkdownPreview({ content, allNotes, onOpenNote, visible }) {
  const ref = useRef(null)

  const html = visible ? parseMarkdown(content || '', allNotes()) : ''

  useEffect(() => {
    if (!ref.current) return
    function handleClick(e) {
      const el = e.target.closest('[data-note-id]')
      if (el) {
        const id = el.dataset.noteId
        onOpenNote(id)
      }
    }
    ref.current.addEventListener('click', handleClick)
    return () => ref.current?.removeEventListener('click', handleClick)
  }, [onOpenNote])

  return (
    <div
      id="preview"
      ref={ref}
      style={{ display: visible ? 'block' : 'none' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
