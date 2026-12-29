// The desktop version: a window around the same files the website uses. Nothing here goes online.
const { app, BrowserWindow, ipcMain, protocol, net, Menu, session } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
if (process.env.BUTT_DATA) app.setPath('userData', process.env.BUTT_DATA); // for the test
const GAME = app.isPackaged ? path.join(process.resourcesPath, 'game') : path.join(__dirname, '..', 'dist'), HOME = 'game://play/';
const saves = require('./files.js')(path.join(app.getPath('userData'), 'saves'));
const RULES = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'";
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
let win = null;
const from = e => { if (!e.senderFrame?.url.startsWith(HOME)) throw new Error('not the game'); };

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  // The game has no reason to open other pages or windows, or to use a camera, microphone or location.
  app.on('web-contents-created', (_, c) => { c.setWindowOpenHandler(() => ({ action: 'deny' })); c.on('will-navigate', (e, url) => { if (!url.startsWith(HOME)) e.preventDefault(); }); c.on('will-attach-webview', e => e.preventDefault()); });
  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_, what, done) => done(what === 'fullscreen'));
    // Not even the browser underneath: it would otherwise fetch spelling dictionaries.
    session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (_, done) => done({ cancel: true }));
    protocol.handle('game', async req => {
      const u = new URL(req.url), file = path.normalize(path.join(GAME, decodeURIComponent(u.pathname) === '/' ? 'index.html' : decodeURIComponent(u.pathname)));
      if (u.host !== 'play' || !file.startsWith(GAME + path.sep)) return new Response('', { status: 404 });
      try { const r = await net.fetch(pathToFileURL(file).href), h = new Headers(r.headers); h.set('content-security-policy', RULES); return new Response(r.body, { status: r.status, headers: h }); } catch { return new Response('', { status: 404 }); }
    });
    ipcMain.handle('load', (e, key) => { from(e); return saves.load(key); });
    ipcMain.handle('save', (e, key, text) => { from(e); saves.save(key, text); });
    ipcMain.handle('fullscreen', e => { from(e); win.setFullScreen(!win.isFullScreen()); });
    ipcMain.handle('quit', e => { from(e); win.close(); });
    Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'windowMenu' }]) : null);
    win = new BrowserWindow({ width: 1280, height: 800, minWidth: 480, minHeight: 480, backgroundColor: '#122842', title: 'Butt Survivors', show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, spellcheck: false, contextIsolation: true, nodeIntegration: false, devTools: !app.isPackaged } });
    win.once('ready-to-show', () => win.show()); win.on('page-title-updated', e => e.preventDefault());
    win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); } });
    win.loadURL(HOME);
  });
}
