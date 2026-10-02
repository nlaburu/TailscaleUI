'use strict';
// Wrapper autour du CLI `tailscale` : détection, état, actions, installation.
const { execFile, spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PLATFORM = process.platform;

// ---------------------------------------------------------------- binaire
function candidatePaths() {
  switch (PLATFORM) {
    case 'darwin':
      return [
        '/Applications/Tailscale.app/Contents/MacOS/Tailscale',
        '/opt/homebrew/bin/tailscale',
        '/usr/local/bin/tailscale',
      ];
    case 'win32': {
      const pf = process.env.ProgramFiles || 'C:\\Program Files';
      const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
      return [path.join(pf, 'Tailscale', 'tailscale.exe'), path.join(pf86, 'Tailscale', 'tailscale.exe')];
    }
    default:
      return ['/usr/bin/tailscale', '/usr/local/bin/tailscale', '/usr/sbin/tailscale', '/snap/bin/tailscale'];
  }
}

// Les applis graphiques (macOS surtout) n'héritent pas du PATH du shell.
function richEnv() {
  const extra =
    PLATFORM === 'darwin' ? ['/opt/homebrew/bin', '/usr/local/bin'] :
    PLATFORM === 'linux' ? ['/usr/local/bin', '/usr/sbin', '/snap/bin'] : [];
  const PATH = [...extra, process.env.PATH || ''].filter(Boolean).join(path.delimiter);
  return { ...process.env, PATH };
}

function hasCmd(name) {
  const exe = PLATFORM === 'win32' ? `${name}.exe` : name;
  return (richEnv().PATH || '').split(path.delimiter).some((d) => d && fs.existsSync(path.join(d, exe)));
}

let cachedBin = null;
function findBinary(force = false) {
  if (cachedBin && !force && fs.existsSync(cachedBin)) return cachedBin;
  cachedBin = null;
  for (const p of candidatePaths()) {
    if (fs.existsSync(p)) return (cachedBin = p);
  }
  const exe = PLATFORM === 'win32' ? 'tailscale.exe' : 'tailscale';
  for (const d of (richEnv().PATH || '').split(path.delimiter)) {
    const p = d && path.join(d, exe);
    if (p && fs.existsSync(p)) return (cachedBin = p);
  }
  return null;
}

// ---------------------------------------------------------------- exécution
function run(args, { timeout = 15000 } = {}) {
  const bin = findBinary();
  if (!bin) return Promise.resolve({ ok: false, stdout: '', stderr: 'tailscale not found', kind: 'not-installed' });
  return new Promise((resolve) => {
    execFile(bin, args, { timeout, env: richEnv(), windowsHide: true, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      const text = `${stderr || ''}\n${stdout || ''}${err && !stderr ? `\n${err.message}` : ''}`;
      resolve({ ok: !err, stdout: stdout || '', stderr: stderr || '', kind: err ? classifyError(text) : null });
    });
  });
}

function stream(cmd, args, onData, opts = {}) {
  const child = spawn(cmd, args, { env: richEnv(), windowsHide: true, ...opts });
  const feed = (buf) => onData && onData(buf.toString());
  if (child.stdout) child.stdout.on('data', feed);
  if (child.stderr) child.stderr.on('data', feed);
  const done = new Promise((resolve) => {
    child.on('error', (e) => resolve({ ok: false, code: -1, error: e.message }));
    child.on('close', (code, signal) => resolve({ ok: code === 0, code, signal }));
  });
  return { child, done };
}

function classifyError(text) {
  const s = String(text || '');
  if (/access denied|requires root|use 'sudo tailscale'|operator/i.test(s)) return 'no-permission';
  if (/failed to connect to local|is tailscaled running|no such file or directory.*tailscaled|IPN is not running|failed to load preferences|cannot connect|Tailscale service/i.test(s)) return 'daemon-down';
  return 'error';
}

// ---------------------------------------------------------------- état
function validDate(s) {
  if (!s || String(s).startsWith('0001-')) return null;
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

function toDevice(p, users) {
  const ips = p.TailscaleIPs || [];
  const u = users[p.UserID] || {};
  return {
    id: String(p.ID || p.PublicKey || p.DNSName || p.HostName),
    hostName: p.HostName || '',
    dnsName: (p.DNSName || '').replace(/\.$/, ''),
    os: p.OS || '',
    ips,
    ipv4: ips.find((i) => !i.includes(':')) || '',
    ipv6: ips.find((i) => i.includes(':')) || '',
    online: !!p.Online,
    active: !!p.Active,
    exitNode: !!p.ExitNode,
    exitNodeOption: !!p.ExitNodeOption,
    relay: p.Relay || '',
    direct: !!p.CurAddr,
    curAddr: p.CurAddr || '',
    rxBytes: p.RxBytes || 0,
    txBytes: p.TxBytes || 0,
    lastSeen: validDate(p.LastSeen),
    tags: p.Tags || [],
    user: u.DisplayName || u.LoginName || '',
    expired: !!p.Expired,
  };
}

function normalizePrefs(p) {
  if (!p || typeof p !== 'object') return null;
  return {
    acceptRoutes: !!p.RouteAll,
    acceptDns: p.CorpDNS !== false,
    ssh: !!p.RunSSH,
    shieldsUp: !!p.ShieldsUp,
    exitNodeLan: !!p.ExitNodeAllowLANAccess,
    advertiseExitNode: (p.AdvertiseRoutes || []).includes('0.0.0.0/0'),
    hostname: p.Hostname || '',
    operatorUser: p.OperatorUser || '',
  };
}

const PHASES = {
  Running: 'connected',
  Stopped: 'disconnected',
  NeedsLogin: 'needs-login',
  NeedsMachineAuth: 'needs-approval',
  Starting: 'starting',
  NoState: 'starting',
};

function normalizeStatus(json, prefs) {
  const users = json.User || {};
  const peers = Object.values(json.Peer || {}).map((p) => toDevice(p, users));
  return {
    phase: PHASES[json.BackendState] || 'starting',
    backendState: json.BackendState || '',
    platform: PLATFORM,
    self: json.Self ? toDevice(json.Self, users) : null,
    peers,
    tailnet: (json.CurrentTailnet && json.CurrentTailnet.Name) || '',
    magicDnsSuffix: json.MagicDNSSuffix || (json.CurrentTailnet && json.CurrentTailnet.MagicDNSSuffix) || '',
    version: json.Version || '',
    health: Array.isArray(json.Health) ? json.Health : [],
    authUrl: json.AuthURL || '',
    prefs: normalizePrefs(prefs),
  };
}

async function getState() {
  if (!findBinary(true)) return { phase: 'not-installed', platform: PLATFORM };
  const r = await run(['status', '--json']);
  let json = null;
  try { json = JSON.parse(r.stdout); } catch { /* non-JSON */ }
  if (!json) {
    const kind = r.kind === 'no-permission' || r.kind === 'daemon-down' ? r.kind : 'error';
    const phase = kind === 'no-permission' ? 'no-permission' : kind === 'daemon-down' ? 'daemon-down' : 'error';
    return { phase, platform: PLATFORM, message: (r.stderr || r.stdout).trim().slice(0, 400) };
  }
  let prefs = null;
  if (json.BackendState && json.BackendState !== 'NoState') {
    const pr = await run(['debug', 'prefs']);
    if (pr.ok) { try { prefs = JSON.parse(pr.stdout); } catch { /* ignore */ } }
  }
  return normalizeStatus(json, prefs);
}

// ---------------------------------------------------------------- actions
const up = () => run(['up'], { timeout: 30000 });
const down = () => run(['down']);
const logout = () => run(['logout']);

const SETTERS = {
  acceptRoutes: (v) => [`--accept-routes=${!!v}`],
  acceptDns: (v) => [`--accept-dns=${!!v}`],
  ssh: (v) => [`--ssh=${!!v}`],
  shieldsUp: (v) => [`--shields-up=${!!v}`],
  exitNodeLan: (v) => [`--exit-node-allow-lan-access=${!!v}`],
  advertiseExitNode: (v) => [`--advertise-exit-node=${!!v}`],
  exitNode: (v) => {
    if (v && !/^[0-9a-fA-F:.]+$/.test(v)) throw new Error('invalid exit node');
    return [`--exit-node=${v || ''}`];
  },
  hostname: (v) => {
    if (!/^[A-Za-z0-9-]{1,63}$/.test(v || '')) throw new Error('invalid hostname');
    return [`--hostname=${v}`];
  },
};

async function set(key, value) {
  if (!Object.prototype.hasOwnProperty.call(SETTERS, key)) return { ok: false, kind: 'error', stderr: 'unknown setting' };
  let flags;
  try { flags = SETTERS[key](value); } catch (e) { return { ok: false, kind: 'error', stderr: e.message }; }
  return run(['set', ...flags], { timeout: 20000 });
}

function parsePing(out) {
  const pongs = [];
  for (const line of String(out).split(/\r?\n/)) {
    const m = line.match(/^pong from (.+?) \(([^)]+)\) via (.+?) in ([\d.]+)\s*(ms|µs|us|s)\b/);
    if (!m) continue;
    const n = parseFloat(m[4]);
    const ms = m[5] === 's' ? n * 1000 : m[5] === 'ms' ? n : n / 1000;
    pongs.push({ via: m[3], ms, direct: !/^DERP/i.test(m[3]) });
  }
  const last = pongs[pongs.length - 1] || null;
  return {
    count: pongs.length,
    ms: last ? Math.round(last.ms * 10) / 10 : null,
    via: last ? last.via : '',
    direct: last ? last.direct : false,
  };
}

async function ping(target) {
  if (!/^[A-Za-z0-9._:-]{1,255}$/.test(target || '')) return { ok: false, kind: 'error', stderr: 'invalid target' };
  const r = await run(['ping', '--c', '4', '--timeout', '3s', target], { timeout: 30000 });
  const parsed = parsePing(r.stdout);
  return { ok: parsed.count > 0, ...parsed, raw: (r.stdout || r.stderr).trim() };
}

async function netcheck() {
  const r = await run(['netcheck', '--format=json'], { timeout: 45000 });
  if (!r.ok) return { ok: false, kind: r.kind, stderr: r.stderr };
  try {
    const j = JSON.parse(r.stdout);
    const lat = Object.values(j.RegionLatency || {}).filter((n) => n > 0);
    return {
      ok: true,
      udp: !!j.UDP,
      ipv4: !!j.IPv4,
      ipv6: !!j.IPv6,
      globalV4: j.GlobalV4 || '',
      mappingVaries: j.MappingVariesByDestIP === true,
      minLatencyMs: lat.length ? Math.round(Math.min(...lat) / 1e6) : null,
    };
  } catch {
    return { ok: false, kind: 'error', stderr: 'unexpected netcheck output' };
  }
}

const sendFiles = (target, files) => {
  if (!/^[A-Za-z0-9._:-]{1,255}$/.test(target || '')) return Promise.resolve({ ok: false, stderr: 'invalid target' });
  return run(['file', 'cp', ...files, `${target}:`], { timeout: 10 * 60 * 1000 });
};
const receiveFiles = (dir) => run(['file', 'get', '--conflict=rename', dir], { timeout: 60000 });

async function version() {
  const r = await run(['version']);
  return r.ok ? r.stdout.split(/\r?\n/)[0].trim() : '';
}

// ---------------------------------------------------------------- connexion
function login({ loginServer, onUrl, onLog } = {}) {
  const bin = findBinary();
  if (!bin) return null;
  const args = ['login'];
  if (loginServer) {
    if (!/^https?:\/\/[^\s]+$/.test(loginServer)) throw new Error('invalid login server');
    args.push('--login-server', loginServer);
  }
  let seen = false;
  return stream(bin, args, (txt) => {
    if (onLog) onLog(txt);
    if (!seen) {
      const m = txt.match(/https?:\/\/\S+/);
      if (m) { seen = true; if (onUrl) onUrl(m[0]); }
    }
  });
}

// ---------------------------------------------------------------- installation / droits
function safeUser() {
  const u = os.userInfo().username;
  if (!/^[A-Za-z_][A-Za-z0-9_.-]*\$?$/.test(u)) throw new Error('unsupported username');
  return u;
}

async function install(onLog) {
  if (PLATFORM === 'linux') {
    if (!hasCmd('pkexec')) return { ok: false, manual: 'cmd', command: 'curl -fsSL https://tailscale.com/install.sh | sh' };
    const user = safeUser();
    const url = 'https://tailscale.com/install.sh';
    const script = [
      'set -e',
      `if command -v curl >/dev/null 2>&1; then curl -fsSL ${url}; else wget -qO- ${url}; fi | sh`,
      'sleep 2',
      `tailscale set --operator='${user}' || echo "Warning: could not set operator for ${user}"`,
    ].join('\n');
    return stream('pkexec', ['sh', '-c', script], onLog).done;
  }
  if (PLATFORM === 'darwin') {
    if (!hasCmd('brew')) return { ok: false, manual: 'url', url: 'https://tailscale.com/download/mac' };
    const r = await stream('brew', ['install', '--cask', 'tailscale-app'], onLog).done;
    if (r.ok) execFile('open', ['-a', 'Tailscale'], () => {});
    return r;
  }
  if (PLATFORM === 'win32') {
    if (!hasCmd('winget')) return { ok: false, manual: 'url', url: 'https://tailscale.com/download/windows' };
    return stream('winget', ['install', '--id', 'Tailscale.Tailscale', '-e', '--accept-source-agreements', '--accept-package-agreements'], onLog).done;
  }
  return { ok: false, manual: 'url', url: 'https://tailscale.com/download' };
}

// Linux : autorise l'utilisateur courant à piloter tailscaled sans sudo.
async function fixAccess() {
  if (PLATFORM !== 'linux') return { ok: false, stderr: 'linux only' };
  const bin = findBinary();
  if (!bin || !hasCmd('pkexec')) return { ok: false, stderr: `sudo tailscale set --operator=$USER` };
  const { done } = stream('pkexec', [bin, 'set', `--operator=${safeUser()}`], null);
  return done;
}

async function startDaemon() {
  if (PLATFORM === 'linux') {
    if (!hasCmd('pkexec')) return { ok: false, stderr: 'sudo systemctl enable --now tailscaled' };
    return stream('pkexec', ['systemctl', 'enable', '--now', 'tailscaled'], null).done;
  }
  if (PLATFORM === 'darwin') {
    return new Promise((resolve) => execFile('open', ['-a', 'Tailscale'], (err) => resolve({ ok: !err, stderr: err ? err.message : '' })));
  }
  if (PLATFORM === 'win32') {
    const pf = process.env.ProgramFiles || 'C:\\Program Files';
    const exe = path.join(pf, 'Tailscale', 'tailscale-ipn.exe');
    if (!fs.existsSync(exe)) return { ok: false, stderr: 'tailscale-ipn.exe not found' };
    spawn(exe, [], { detached: true, stdio: 'ignore' }).unref();
    return { ok: true };
  }
  return { ok: false };
}

module.exports = {
  findBinary, getState, up, down, logout, set, ping, netcheck, sendFiles, receiveFiles,
  version, login, install, fixAccess, startDaemon,
  // exportés pour les tests
  normalizeStatus, parsePing, classifyError,
};
