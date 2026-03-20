import './Topbar.css'

export default function Topbar({ currentNote, folderOf, onToggleSidebar, onExport, onDelete }) {
  const folder = currentNote ? folderOf(currentNote.id) : null

  return (
    <div id="topbar">
      <div id="vault-logo">
        <span className="logo-hex">⬡</span>Vault
      </div>
      <div id="breadcrumb">
        {currentNote
          ? <>{folder} / <span>{currentNote.title}</span></>
          : 'Selecciona una nota'
        }
      </div>
      <div id="topbar-actions">
        <button className="top-btn" onClick={onToggleSidebar} title="Mostrar/ocultar sidebar">
          ⊞ Sidebar
        </button>
        <button className="top-btn" onClick={onExport} title="Exportar nota como .md">
          ↓ Exportar
        </button>
        {currentNote && (
          <button className="top-btn danger" onClick={onDelete}>
            ✕ Eliminar
          </button>
        )}
      </div>
    </div>
  )
}
