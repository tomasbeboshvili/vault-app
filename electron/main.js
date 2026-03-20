const { app, BrowserWindow, dialog, Menu } = require('electron')

Menu.setApplicationMenu(null)
const { spawn } = require('child_process')
const path = require('path')
const net  = require('net')
const http = require('http')

const isDev = process.env.NODE_ENV === 'development'

let mainWindow
let springProcess
let serverPort

// ── Find a free port ──────────────────────────────────────────────────────

function findFreePort(from = 18080) {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.listen(from, '127.0.0.1', () => {
      const port = srv.address().port
      srv.close(() => resolve(port))
    })
    srv.on('error', () => findFreePort(from + 1).then(resolve).catch(reject))
  })
}

// ── Wait until Spring Boot responds ───────────────────────────────────────

function waitForServer(port, timeout = 60000) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + timeout
    function probe() {
      const req = http.get(`http://127.0.0.1:${port}/api/vault`, res => {
        res.resume()
        if (res.statusCode < 500) resolve()
        else retry()
      })
      req.on('error', retry)
      req.setTimeout(1000, () => { req.destroy(); retry() })
    }
    function retry() {
      if (Date.now() > deadline) return reject(new Error('Spring Boot no respondió a tiempo'))
      setTimeout(probe, 600)
    }
    probe()
  })
}

// ── Launch Spring Boot JAR ─────────────────────────────────────────────────

function startSpringBoot(port) {
  const jarPath = app.isPackaged
    ? path.join(process.resourcesPath, 'app.jar')
    : path.join(__dirname, '..', 'backend', 'target', 'vault-backend-0.0.1-SNAPSHOT.jar')

  const vaultDir = app.isPackaged
    ? path.join(app.getPath('userData'), 'vault')
    : path.join(__dirname, '..', 'vault')

  console.log(`JAR:   ${jarPath}`)
  console.log(`Vault: ${vaultDir}`)
  console.log(`Port:  ${port}`)

  springProcess = spawn('java', ['-jar', jarPath], {
    env: { ...process.env, PORT: String(port), VAULT_DIR: vaultDir },
  })

  springProcess.stdout.on('data', d => process.stdout.write(`[spring] ${d}`))
  springProcess.stderr.on('data', d => process.stderr.write(`[spring] ${d}`))
  springProcess.on('exit', code => {
    if (code !== 0 && mainWindow) {
      mainWindow.webContents.executeJavaScript(
        `document.body.innerHTML = '<p style="color:#c0675a;font-family:monospace;padding:2rem">El servidor se cerró inesperadamente (code ${code}).</p>'`
      )
    }
  })
}

// ── Create window ─────────────────────────────────────────────────────────

async function createWindow() {
  mainWindow = new BrowserWindow({
    width:  1280,
    height: 820,
    minWidth: 800,
    minHeight: 500,
    show: false,
    backgroundColor: '#0e0e0e',
    titleBarStyle: 'hiddenInset',   // macOS: botones de tráfico integrados
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  // Show loading screen immediately
  mainWindow.loadFile(path.join(__dirname, 'loading.html'))
  mainWindow.show()

  if (isDev) {
    // Dev: Spring Boot ya está corriendo manualmente (ajusta el puerto si hace falta)
    serverPort = process.env.DEV_PORT ? parseInt(process.env.DEV_PORT) : 8080
  } else {
    serverPort = await findFreePort()
    startSpringBoot(serverPort)
  }

  try {
    await waitForServer(serverPort)
    mainWindow.loadURL(`http://127.0.0.1:${serverPort}`)
  } catch (err) {
    dialog.showErrorBox('Vault no pudo iniciar', err.message)
    app.quit()
  }
}

// ── App lifecycle ─────────────────────────────────────────────────────────

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (springProcess) springProcess.kill()
  app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
