# ⬡ Vault

Editor de notas personal estilo Obsidian. Escribe en Markdown, conecta ideas con `[[wikilinks]]`, visualiza el grafo de conocimiento y edita archivos `.md` reales de tu disco.

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Spring Boot 3 + Java 21 |
| Frontend | React 18 + Vite |
| Desktop | Electron 32 |
| Contenedor | Docker (imagen ~200MB) |

## Características

- Editor Markdown con vista dividida y preview renderizado
- Grafo de conexiones entre notas
- Búsqueda full-text
- Etiquetas (`#tag`) y carpetas
- Wikilinks (`[[Nombre de nota]]`)
- Atajos de teclado (`Ctrl+E` preview, `Ctrl+B` negrita, `Ctrl+N` nueva nota…)
- Los archivos se guardan como `.md` reales en tu disco

## Levantar con Docker

```bash
docker run -d \
  -p 8080:8080 \
  -v ~/mis-notas:/vault \
  tomasbeboshvili/vault-app
```

Abre [http://localhost:8080](http://localhost:8080).

La carpeta `~/mis-notas` es donde se guardan tus notas. Cada subcarpeta es una sección del vault y cada archivo `.md` es una nota.

## Desarrollo local

Requisitos: Java 21, Maven, Node 20.

```bash
# Backend
cd backend && mvn spring-boot:run

# Frontend (en otra terminal)
cd frontend && npm install && npm run dev
# → http://localhost:5173 (proxy a :8080)
```

## App de escritorio (Electron)

```bash
# Primero levanta el backend (ver arriba), luego:
cd electron && npm install && DEV_PORT=8080 npm run dev
```

### Build del instalador

```bash
# 1. Compilar
cd frontend && npm run build
cd ../backend && mvn package -DskipTests

# 2. Empaquetar
cd ../electron && npm run dist
```

Genera en `electron/dist/`:
- `Vault-0.1.0.AppImage` (Linux)
- `Vault-0.1.0.dmg` (macOS)
- `Vault Setup 0.1.0.exe` (Windows)

## Estructura del proyecto

```
vault-app/
├── backend/          # Spring Boot — API REST de archivos
├── frontend/         # React + Vite — UI
├── electron/         # Electron — wrapper de escritorio
├── Dockerfile        # Multi-stage: Node → Maven → JRE
└── docker-compose.yml
```

## Atajos de teclado

| Atajo | Acción |
|---|---|
| `Ctrl+E` | Toggle editor / preview |
| `Ctrl+Shift+E` | Vista dividida |
| `Ctrl+Shift+G` | Grafo |
| `Ctrl+N` | Nueva nota |
| `Ctrl+B` | Negrita |
| `Ctrl+I` | Cursiva |
| `Ctrl+S` | Guardar ahora |
| `Ctrl+Z` | Deshacer |
