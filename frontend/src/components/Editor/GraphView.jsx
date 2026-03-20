import { useEffect, useRef, useState } from 'react'
import './GraphView.css'

function buildGraph(notes) {
  const nodes = notes.map(n => ({
    id: n.id, title: n.title,
    x: 0, y: 0, links: 0
  }))
  const edges = []
  const re = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g

  notes.forEach(n => {
    let m; const seen = new Set()
    re.lastIndex = 0
    while ((m = re.exec(n.content)) !== null) {
      const t = notes.find(x => x.title.toLowerCase() === m[1].toLowerCase())
      if (t && t.id !== n.id && !seen.has(t.id)) {
        seen.add(t.id)
        edges.push({ from: n.id, to: t.id })
        const fn = nodes.find(x => x.id === n.id)
        const tn = nodes.find(x => x.id === t.id)
        if (fn) fn.links++
        if (tn) tn.links++
      }
    }
  })
  return { nodes, edges }
}

function drawGraph(ctx, W, H, nodes, edges, currentNoteId, offX, offY, scale) {
  ctx.clearRect(0, 0, W, H)
  ctx.save()
  ctx.translate(offX, offY)
  ctx.scale(scale, scale)

  edges.forEach(e => {
    const a = nodes.find(n => n.id === e.from)
    const b = nodes.find(n => n.id === e.to)
    if (!a || !b) return
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.strokeStyle = 'rgba(60,56,53,0.8)'
    ctx.lineWidth = 1
    ctx.stroke()
  })

  nodes.forEach(nd => {
    const isActive = currentNoteId === nd.id
    const r = 5 + Math.min(nd.links * 2.5, 12)
    ctx.beginPath()
    ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2)
    if (isActive) ctx.fillStyle = '#7c6af7'
    else if (nd.links > 2) ctx.fillStyle = '#4a3fb5'
    else if (nd.links > 0) ctx.fillStyle = '#2e2a6e'
    else ctx.fillStyle = '#222'
    ctx.fill()
    ctx.strokeStyle = isActive ? '#a89ff7' : (nd.links > 0 ? '#3d3580' : '#3a3835')
    ctx.lineWidth = isActive ? 2 : 1
    ctx.stroke()

    ctx.fillStyle = isActive ? '#e8e6df' : '#5c5955'
    ctx.font = `${isActive ? '500 ' : ''}11px -apple-system,sans-serif`
    ctx.textAlign = 'center'
    const label = nd.title.length > 18 ? nd.title.substring(0, 16) + '…' : nd.title
    ctx.fillText(label, nd.x, nd.y + r + 14)
  })

  ctx.restore()
}

export default function GraphView({ allNotes, currentNoteId, onOpenNote, visible }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({ nodes: [], edges: [], offX: 0, offY: 0, scale: 1, dragging: false, dragStart: null })

  useEffect(() => {
    if (!visible || !canvasRef.current) return
    const canvas = canvasRef.current
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const notes = allNotes()
    const { nodes, edges } = buildGraph(notes)
    const n = nodes.length
    const cx = canvas.width / 2, cy = canvas.height / 2
    const R = Math.min(canvas.width, canvas.height) * 0.33

    nodes.forEach((nd, i) => {
      const a = (2 * Math.PI * i / n) - Math.PI / 2
      const jitter = nd.links > 0 ? 0 : R * 0.15
      nd.x = cx + R * Math.cos(a) + (Math.random() - 0.5) * jitter
      nd.y = cy + R * Math.sin(a) + (Math.random() - 0.5) * jitter
    })

    stateRef.current.nodes = nodes
    stateRef.current.edges = edges

    const ctx = canvas.getContext('2d')
    drawGraph(ctx, canvas.width, canvas.height, nodes, edges, currentNoteId,
      stateRef.current.offX, stateRef.current.offY, stateRef.current.scale)
  }, [visible, allNotes, currentNoteId])

  function redraw() {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const s = stateRef.current
    drawGraph(ctx, canvas.width, canvas.height, s.nodes, s.edges, currentNoteId, s.offX, s.offY, s.scale)
  }

  function onMouseDown(e) {
    const s = stateRef.current
    s.dragging = true
    s.dragStart = { x: e.clientX - s.offX, y: e.clientY - s.offY }
  }

  function onMouseMove(e) {
    const s = stateRef.current
    if (!s.dragging) return
    s.offX = e.clientX - s.dragStart.x
    s.offY = e.clientY - s.dragStart.y
    redraw()
  }

  function onMouseUp(e) {
    const s = stateRef.current
    if (!s.dragging) return
    s.dragging = false
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const mx = (e.clientX - rect.left - s.offX) / s.scale
    const my = (e.clientY - rect.top - s.offY) / s.scale
    const hit = s.nodes.find(nd => {
      const r = 5 + Math.min(nd.links * 2.5, 12) + 6
      return Math.hypot(mx - nd.x, my - nd.y) < r
    })
    if (hit) onOpenNote(hit.id)
  }

  function onWheel(e) {
    e.preventDefault()
    const s = stateRef.current
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    s.scale = Math.min(Math.max(s.scale * delta, 0.3), 3)
    redraw()
  }

  return (
    <div id="graph-wrap" style={{ display: visible ? 'flex' : 'none' }}>
      <canvas
        id="graph-canvas"
        ref={canvasRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onWheel={onWheel}
      />
      <div id="graph-legend">
        <div className="legend-item"><div className="legend-dot" style={{ background: '#7c6af7' }} />Nota activa</div>
        <div className="legend-item"><div className="legend-dot" style={{ background: '#5a4fd4' }} />Muy conectada</div>
        <div className="legend-item"><div className="legend-dot" style={{ background: '#2a2a2a', border: '1px solid #444' }} />Sin enlaces</div>
        <div style={{ marginLeft: 'auto', color: 'var(--text3)' }}>Clic en nodo para abrir · Rueda para zoom · Arrastra para mover</div>
      </div>
    </div>
  )
}
