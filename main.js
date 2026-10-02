'use strict';
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, clipboard, nativeImage } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ts = require('./src/tailscale');

const startHidden = process.argv.includes('--hidden');
let win = null;
let tray = null;
let lastState = null;
let pollTimer = null;
let loginProc = null;
let quitting = false;

if (!app.requestSingleInstanceLock()) {
  app.quit();
}
app.on('second-instance', () => showWindow());

// ---------------------------------------------------------------- i18n minimal (menu de la barre système)
const LANG = (app.getLocale() || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
const TT = {
  fr: { open: 'Ouvrir TailscaleUI', connect: 'Se connecter', disconnect: 'Se déconnecter', copyIp: 'Copier mon adresse IP', quit: 'Quitter',
    connected: 'Connecté', disconnected: 'Déconnecté', 'needs-login': 'Connexion requise', 'not-installed': 'Tailscale non installé', other: 'Indisponible' },
  en: { open: 'Open TailscaleUI', connect: 'Connect', disconnect: 'Disconnect', copyIp: 'Copy my IP address', quit: 'Quit',
    connected: 'Connected', disconnected: 'Disconnected', 'needs-login': 'Sign-in required', 'not-installed': 'Tailscale not installed', other: 'Unavailable' },
}[LANG];

// ---------------------------------------------------------------- utilitaires
function openExternalSafe(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' || u.protocol === 'http:') shell.openExternal(u.toString());
  } catch { /* ignore */ }
}

function autostartFile() {
  return path.join(os.homedir(), '.config', 'autostart', 'tailscaleui.desktop');
}
function getAutostart() {
  if (process.platform === 'linux') return fs.existsSync(autostartFile());
  return app.getLoginItemSettings().openAtLogin;
}
function setAutostart(enabled) {
  if (process.platform === 'linux') {
    const file = autostartFile();
    if (enabled) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const exe = process.env.APPIMAGE || process.execPath;
      fs.writeFileSync(file, `[Desktop Entry]\nType=Application\nName=TailscaleUI\nExec="${exe}" --hidden\nX-GNOME-Autostart-enabled=true\n`);
    } else if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  } else {
    app.setLoginItemSettings({ openAtLogin: enabled, args: ['--hidden'] });
  }
  return getAutostart();
}

// ---------------------------------------------------------------- fenêtre
function createWindow() {
  win = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 780,
    minHeight: 540,
    show: false,
    backgroundColor: '#0e151d',
    title: 'TailscaleUI',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    autoHideMenuBar: true,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { if (!startHidden) win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { openExternalSafe(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.on('close', (e) => {
    if (!quitting) { e.preventDefault(); win.hide(); schedule(); }
  });
  win.on('show', () => { refresh(); });
}

function showWindow() {
  if (!win) createWindow();
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

// ---------------------------------------------------------------- tray
function trayIcon(on) {
  const dir = path.join(__dirname, 'assets');
  if (process.platform === 'darwin') {
    const img = nativeImage.createFromPath(path.join(dir, on ? 'tray-onTemplate.png' : 'tray-offTemplate.png'));
    img.setTemplateImage(true);
    return img;
  }
  return nativeImage.createFromPath(path.join(dir, on ? 'tray-on.png' : 'tray-off.png')).resize({ width: 22, height: 22 });
}

function createTray() {
  try {
    tray = new Tray(trayIcon(false));
    tray.on('click', () => showWindow());
    updateTray();
  } catch (e) {
    console.warn('Tray unavailable:', e.message);
    tray = null;
  }
}

function updateTray() {
  if (!tray) return;
  const s = lastState || {};
  const connected = s.phase === 'connected';
  const label = TT[s.phase] || TT.other;
  const ip = s.self && s.self.ipv4;
  tray.setImage(trayIcon(connected));
  tray.setToolTip(`TailscaleUI — ${label}${ip ? ` (${ip})` : ''}`);
  const items = [{ label, enabled: false }];
  if (ip) items.push({ label: `${ip}`, click: () => clipboard.writeText(ip) });
  items.push({ type: 'separator' });
  if (s.phase === 'connected') items.push({ label: TT.disconnect, click: async () => { await ts.down(); refresh(); } });
  if (s.phase === 'disconnected') items.push({ label: TT.connect, click: async () => { await ts.up(); refresh(); } });
  if (ip) items.push({ label: TT.copyIp, click: () => clipboard.writeText(ip) });
  items.push({ label: TT.open, click: () => showWindow() }, { type: 'separator' }, { label: TT.quit, click: () => { quitting = true; app.quit(); } });
  tray.setContextMenu(Menu.buildFromTemplate(items));
}

// ---------------------------------------------------------------- polling
async function refresh() {
  try {
    lastState = await ts.getState();
  } catch (e) {
    lastState = { phase: 'error', platform: process.platform, message: String(e.message || e) };
  }
  if (win && !win.isDestroyed()) win.webContents.send('state', lastState);
  updateTray();
  return lastState;
}

function schedule() {
  clearTimeout(pollTimer);
  const visible = win && !win.isDestroyed() && win.isVisible() && !win.isMinimized();
  pollTimer = setTimeout(async () => { await refresh(); schedule(); }, visible ? 2500 : 15000);
}

// ---------------------------------------------------------------- IPC
const handle = (channel, fn) => ipcMain.handle(channel, async (_e, ...args) => {
  try { return await fn(...args); } catch (e) { return { ok: false, kind: 'error', stderr: String(e.message || e) }; }
});
const pack = (r) => ({ ok: !!r.ok, kind: r.kind || null, error: (r.stderr || r.error || '').toString().trim().slice(0, 500) });

function registerIpc() {
  handle('app:info', () => ({ locale: LANG, platform: process.platform, appVersion: app.getVersion(), autostart: getAutostart() }));
  handle('app:open-external', (url) => { openExternalSafe(url); return { ok: true }; });
  handle('app:copy', (text) => { clipboard.writeText(String(text)); return { ok: true }; });
  handle('app:set-autostart', (v) => ({ ok: true, autostart: setAutostart(!!v) }));

  handle('ts:state', () => refresh());
  handle('ts:version', () => ts.version());
  handle('ts:up', async () => pack(await ts.up()));
  handle('ts:down', async () => pack(await ts.down()));
  handle('ts:logout', async () => pack(await ts.logout()));
  handle('ts:set', async (key, value) => pack(await ts.set(key, value)));
  handle('ts:ping', (target) => ts.ping(target));
  handle('ts:netcheck', () => ts.netcheck());
  handle('ts:fix-access', async () => pack(await ts.fixAccess()));
  handle('ts:start-daemon', async () => pack(await ts.startDaemon()));

  handle('ts:install', async () => {
    const r = await ts.install((txt) => win && win.webContents.send('install-log', txt));
    if (r.manual === 'url') openExternalSafe(r.url);
    return { ok: !!r.ok, manual: r.manual || null, url: r.url || null, command: r.command || null, error: r.error || '' };
  });

  handle('ts:send-file', async (target) => {
    const res = await dialog.showOpenDialog(win, { properties: ['openFile', 'multiSelections'] });
    if (res.canceled || !res.filePaths.length) return { ok: false, cancelled: true };
    return pack(await ts.sendFiles(target, res.filePaths));
  });
  handle('ts:receive-files', async () => {
    const res = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'], defaultPath: app.getPath('downloads') });
    if (res.canceled || !res.filePaths.length) return { ok: false, cancelled: true };
    return pack(await ts.receiveFiles(res.filePaths[0]));
  });

  handle('ts:login', ({ loginServer } = {}) => {
    if (loginProc) { try { loginProc.child.kill(); } catch { /* ignore */ } loginProc = null; }
    const proc = ts.login({
      loginServer: loginServer || '',
      onUrl: (url) => { openExternalSafe(url); if (win) win.webContents.send('login-url', url); },
    });
    if (!proc) return { ok: false, kind: 'not-installed' };
    loginProc = proc;
    proc.done.then(async (r) => {
      const cancelled = loginProc !== proc || r.signal === 'SIGTERM';
      if (loginProc === proc) loginProc = null;
      if (win) win.webContents.send('login-done', { ok: !!r.ok, cancelled });
      await refresh();
    });
    return { ok: true };
  });
  handle('ts:login-cancel', () => {
    if (loginProc) { try { loginProc.child.kill(); } catch { /* ignore */ } }
    return { ok: true };
  });
}

// ---------------------------------------------------------------- cycle de vie
app.whenReady().then(() => {
  registerIpc();
  createWindow();
  createTray();
  refresh().then(schedule);
  app.on('activate', () => showWindow());
});
app.on('before-quit', () => { quitting = true; if (loginProc) { try { loginProc.child.kill(); } catch { /* ignore */ } } });
app.on('window-all-closed', () => { /* reste dans la barre système */ });
