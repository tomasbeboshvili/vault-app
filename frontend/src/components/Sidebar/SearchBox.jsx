import { useState, useEffect, useRef } from 'react'
import { escHtml } from '../../utils/escHtml'
import './SearchBox.css'

export default function SearchBox({ allNotes, onOpenNote }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const wrapRef = useRef(null)

  useEffect(() => {
    const q = query.trim().toLowerCase()
    if (!q) { setResults([]); return }
    const matches = allNotes().filter(n =>
      n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    ).slice(0, 8)
    setResults(matches)
  }, [query, allNotes])

  useEffect(() => {
    function handleClick(e) {
      if (!wrapRef.current?.contains(e.target)) {
        setQuery('')
        setResults([])
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  function highlight(text, q) {
    return text.replace(new RegExp(q, 'gi'), m => `<mark>${m}</mark>`)
  }

  function handleSelect(id) {
    onOpenNote(id)
    setQuery('')
    setResults([])
  }

  const q = query.trim().toLowerCase()

  return (
    <div id="search-wrap" ref={wrapRef}>
      <span id="search-icon">⌕</span>
      <input
        id="search-box"
        type="text"
        placeholder="Buscar notas..."
        autoComplete="off"
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      {results.length > 0 && (
        <div id="search-results">
          {results.map(n => {
            const idx = n.content.toLowerCase().indexOf(q)
            const snippet = idx >= 0
              ? '...' + n.content.substring(Math.max(0, idx - 20), idx + 40).replace(/\n/g, ' ') + '...'
              : ''
            return (
              <div key={n.id} className="search-result-item" onClick={() => handleSelect(n.id)}>
                <span dangerouslySetInnerHTML={{ __html: highlight(escHtml(n.title), q) }} />
                {snippet && (
                  <div className="search-result-path"
                    dangerouslySetInnerHTML={{ __html: highlight(escHtml(snippet), q) }}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
