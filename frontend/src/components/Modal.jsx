import './Modal.css'

export default function Modal({ note, onConfirm, onCancel }) {
  if (!note) return null

  return (
    <div id="modal-overlay" className="visible" onClick={onCancel}>
      <div id="modal" onClick={e => e.stopPropagation()}>
        <h3>Eliminar nota</h3>
        <p>¿Eliminar "{note.title}"? Esta acción no se puede deshacer.</p>
        <div className="modal-actions">
          <button className="modal-btn" onClick={onCancel}>Cancelar</button>
          <button className="modal-btn confirm" onClick={onConfirm}>Eliminar</button>
        </div>
      </div>
    </div>
  )
}
