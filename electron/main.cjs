const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const isDev = process.env.ELECTRON_DEV === '1' || !app.isPackaged;
const DEV_URL = 'http://localhost:5173';
const PROD_URL = 'http://localhost:3001';

// 生产（打包）模式下，由主进程直接启动 Express 服务（前端 + /api）
async function startServer() {
  const { createApp } = await import(pathToFileURL(path.join(__dirname, '../server/app.mjs')).href);
  const srv = createApp();
  await new Promise((resolve) => srv.listen(3001, resolve));
  console.log('[electron] server listening on', PROD_URL);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0f0f12',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (isDev) {
    // 开发模式：加载 Vite 开发服务器（需先运行 npm run dev）
    win.loadURL(DEV_URL);
    win.webContents.openDevTools({ mode: 'detach' });
  } else {
    startServer().then(() => win.loadURL(PROD_URL));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
