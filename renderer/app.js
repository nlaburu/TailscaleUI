'use strict';
const api = window.tsui;
document.documentElement.classList.add(api.platform);

// ------------------------------------------------------------------ i18n
const T = {
  en: {
    'st.connected': 'Connected', 'st.disconnected': 'Disconnected', 'st.starting': 'Starting…',
    'st.needs-approval': 'Awaiting approval', 'st.needs-login': 'Sign-in required',
    'tab.peers': 'Devices', 'tab.network': 'Network', 'tab.tools': 'Tools',
    'btn.connect': 'Connect', 'btn.disconnect': 'Disconnect', 'btn.copy': 'Copy', 'btn.cancel': 'Cancel', 'btn.retry': 'Retry',
    'btn.ping': 'Ping', 'btn.sendFile': 'Send file', 'btn.useExit': 'Use as exit node', 'btn.stopExit': 'Stop exit node',
    'toast.copied': 'Copied', 'err.generic': 'Something went wrong.',
    'noip': 'No address yet', 'loading': 'Loading…',
    'inst.title': 'Tailscale is not installed',
    'inst.linux': 'Installs with the official script. An administrator password is requested, and your user is allowed to control Tailscale without sudo.',
    'inst.darwin': 'Installs the Tailscale app with Homebrew (cask tailscale-app). You will then approve the network extension in System Settings.',
    'inst.win32': 'Installs Tailscale with winget. Windows will ask for administrator approval.',
    'inst.btn': 'Install Tailscale', 'inst.running': 'Installing…',
    'inst.manualCmd': 'Run this command in a terminal, then retry:', 'inst.manualUrl': 'The download page was opened in your browser. Install Tailscale, then retry.',
    'inst.failed': 'Installation failed. Check the log below.',
    'daemon.title': 'Tailscale is not running',
    'daemon.body': 'The Tailscale service does not respond. Start it to continue.',
    'daemon.btn': 'Start Tailscale',
    'perm.title': 'Permission needed',
    'perm.body': 'Your user is not allowed to control Tailscale. Grant access once (administrator password required).',
    'perm.btn': 'Grant access',
    'err.title': 'Cannot read Tailscale status',
    'login.title': 'Sign in to Tailscale', 'login.body': 'A browser window opens so you can authenticate. This device then joins your tailnet.',
    'login.btn': 'Sign in', 'login.waiting': 'Waiting for authentication in your browser…', 'login.link': 'Authentication link',
    'login.server': 'Custom control server (Headscale)', 'login.serverHint': 'https://headscale.example.com — leave empty for Tailscale',
    'login.failed': 'Sign-in failed or was cancelled.',
    'approval.msg': 'This device must be approved by an admin of your tailnet.',
    'down.msg': 'Tailscale is disconnected. Connect to reach your devices.',
    'peers.search': 'Search a device…', 'peers.online': 'Online only', 'peers.count': '{n} of {m} online',
    'peers.empty': 'No device to show.', 'peers.self': 'This device',
    'peers.direct': 'direct', 'peers.relay': 'relay {r}', 'peers.offline': 'offline', 'peers.seen': 'seen {t}', 'peers.never': 'never seen',
    'peers.exit': 'exit node', 'peers.expired': 'key expired', 'peers.sendOk': 'File sent', 'peers.copyDns': 'Copy name',
    'ping.pending': 'Pinging…', 'ping.ok': '{ms} ms via {via}', 'ping.fail': 'No reply',
    'net.exit': 'Exit node', 'net.exitHint': 'Route all internet traffic through a device of your tailnet.', 'net.exitNone': 'None',
    'net.exitLan': 'Allow local network access', 'net.exitLanHint': 'Keep reaching printers and local devices while an exit node is active.',
    'net.routes': 'Accept subnet routes', 'net.routesHint': 'Reach networks advertised by other devices.',
    'net.dns': 'Use Tailscale DNS (MagicDNS)', 'net.dnsHint': 'Resolve device names and use your tailnet DNS settings.',
    'net.ssh': 'Tailscale SSH server', 'net.sshHint': 'Allow SSH to this device through Tailscale. Not available in the macOS app.',
    'net.shields': 'Shields up', 'net.shieldsHint': 'Block all incoming connections from your tailnet.',
    'net.advExit': 'Offer this device as exit node', 'net.advExitHint': 'Must also be approved in the admin console.',
    'net.hostname': 'Device name', 'net.save': 'Save', 'net.saved': 'Saved', 'net.noPrefs': 'Settings are unavailable with this Tailscale version.',
    'tools.ping': 'Ping a host', 'tools.pingPh': 'device name or IP', 'tools.netcheck': 'Network check', 'tools.run': 'Run',
    'tools.udp': 'UDP', 'tools.ipv4': 'IPv4', 'tools.ipv6': 'IPv6', 'tools.nat': 'Varies by destination (strict NAT)', 'tools.relayLat': 'Closest relay',
    'tools.files': 'File transfer', 'tools.receive': 'Receive files…', 'tools.receiveHint': 'Save files other devices sent you to a folder.', 'tools.received': 'Files received',
    'tools.admin': 'Open admin console', 'tools.autostart': 'Launch at login', 'tools.autostartHint': 'Start TailscaleUI in the system tray when you sign in.',
    'tools.about': 'About', 'tools.tailnet': 'Tailnet', 'tools.client': 'Tailscale version', 'tools.logout': 'Sign out', 'tools.logoutHint': 'Remove this device from your session. You will need to sign in again.',
    'tools.confirmLogout': 'Sign out of Tailscale on this device?',
    'health': 'Tailscale reports: {m}',
  },
  fr: {
    'st.connected': 'Connecté', 'st.disconnected': 'Déconnecté', 'st.starting': 'Démarrage…',
    'st.needs-approval': 'En attente d’approbation', 'st.needs-login': 'Connexion requise',
    'tab.peers': 'Appareils', 'tab.network': 'Réseau', 'tab.tools': 'Outils',
    'btn.connect': 'Se connecter', 'btn.disconnect': 'Se déconnecter', 'btn.copy': 'Copier', 'btn.cancel': 'Annuler', 'btn.retry': 'Réessayer',
    'btn.ping': 'Ping', 'btn.sendFile': 'Envoyer un fichier', 'btn.useExit': 'Utiliser comme exit node', 'btn.stopExit': 'Arrêter l’exit node',
    'toast.copied': 'Copié', 'err.generic': 'Une erreur est survenue.',
    'noip': 'Pas encore d’adresse', 'loading': 'Chargement…',
    'inst.title': 'Tailscale n’est pas installé',
    'inst.linux': 'Installation via le script officiel. Un mot de passe administrateur est demandé, et votre utilisateur est autorisé à piloter Tailscale sans sudo.',
    'inst.darwin': 'Installe l’application Tailscale avec Homebrew (cask tailscale-app). Vous devrez ensuite approuver l’extension réseau dans Réglages Système.',
    'inst.win32': 'Installe Tailscale avec winget. Windows demandera une approbation administrateur.',
    'inst.btn': 'Installer Tailscale', 'inst.running': 'Installation…',
    'inst.manualCmd': 'Lancez cette commande dans un terminal, puis réessayez :', 'inst.manualUrl': 'La page de téléchargement s’est ouverte dans votre navigateur. Installez Tailscale, puis réessayez.',
    'inst.failed': 'L’installation a échoué. Consultez le journal ci-dessous.',
    'daemon.title': 'Tailscale n’est pas démarré',
    'daemon.body': 'Le service Tailscale ne répond pas. Démarrez-le pour continuer.',
    'daemon.btn': 'Démarrer Tailscale',
    'perm.title': 'Autorisation requise',
    'perm.body': 'Votre utilisateur n’a pas le droit de piloter Tailscale. Accordez l’accès une fois (mot de passe administrateur requis).',
    'perm.btn': 'Accorder l’accès',
    'err.title': 'Impossible de lire l’état de Tailscale',
    'login.title': 'Connexion à Tailscale', 'login.body': 'Une fenêtre de navigateur s’ouvre pour vous authentifier. Cet appareil rejoint ensuite votre tailnet.',
    'login.btn': 'Se connecter', 'login.waiting': 'En attente de l’authentification dans votre navigateur…', 'login.link': 'Lien d’authentification',
    'login.server': 'Serveur de contrôle personnalisé (Headscale)', 'login.serverHint': 'https://headscale.exemple.com — vide pour Tailscale',
    'login.failed': 'La connexion a échoué ou a été annulée.',
    'approval.msg': 'Cet appareil doit être approuvé par un administrateur de votre tailnet.',
    'down.msg': 'Tailscale est déconnecté. Connectez-vous pour joindre vos appareils.',
    'peers.search': 'Rechercher un appareil…', 'peers.online': 'En ligne uniquement', 'peers.count': '{n} sur {m} en ligne',
    'peers.empty': 'Aucun appareil à afficher.', 'peers.self': 'Cet appareil',
    'peers.direct': 'direct', 'peers.relay': 'relais {r}', 'peers.offline': 'hors ligne', 'peers.seen': 'vu {t}', 'peers.never': 'jamais vu',
    'peers.exit': 'exit node', 'peers.expired': 'clé expirée', 'peers.sendOk': 'Fichier envoyé', 'peers.copyDns': 'Copier le nom',
    'ping.pending': 'Ping en cours…', 'ping.ok': '{ms} ms via {via}', 'ping.fail': 'Pas de réponse',
    'net.exit': 'Exit node', 'net.exitHint': 'Fait passer tout le trafic internet par un appareil de votre tailnet.', 'net.exitNone': 'Aucun',
    'net.exitLan': 'Autoriser l’accès au réseau local', 'net.exitLanHint': 'Continuer à joindre imprimantes et appareils locaux avec un exit node actif.',
    'net.routes': 'Accepter les routes de sous-réseau', 'net.routesHint': 'Joindre les réseaux annoncés par d’autres appareils.',
    'net.dns': 'Utiliser le DNS Tailscale (MagicDNS)', 'net.dnsHint': 'Résoudre les noms d’appareils et utiliser le DNS de votre tailnet.',
    'net.ssh': 'Serveur SSH Tailscale', 'net.sshHint': 'Autorise SSH vers cet appareil via Tailscale. Indisponible dans l’app macOS.',
    'net.shields': 'Mode bouclier', 'net.shieldsHint': 'Bloque toutes les connexions entrantes depuis votre tailnet.',
    'net.advExit': 'Proposer cet appareil comme exit node', 'net.advExitHint': 'À approuver aussi dans la console d’administration.',
    'net.hostname': 'Nom de l’appareil', 'net.save': 'Enregistrer', 'net.saved': 'Enregistré', 'net.noPrefs': 'Les réglages sont indisponibles avec cette version de Tailscale.',
    'tools.ping': 'Ping d’un hôte', 'tools.pingPh': 'nom d’appareil ou IP', 'tools.netcheck': 'Diagnostic réseau', 'tools.run': 'Lancer',
    'tools.udp': 'UDP', 'tools.ipv4': 'IPv4', 'tools.ipv6': 'IPv6', 'tools.nat': 'Varie selon la destination (NAT strict)', 'tools.relayLat': 'Relais le plus proche',
    'tools.files': 'Transfert de fichiers', 'tools.receive': 'Recevoir des fichiers…', 'tools.receiveHint': 'Enregistre dans un dossier les fichiers que d’autres appareils vous ont envoyés.', 'tools.received': 'Fichiers reçus',
    'tools.admin': 'Ouvrir la console d’administration', 'tools.autostart': 'Lancer au démarrage', 'tools.autostartHint': 'Démarre TailscaleUI dans la barre système à l’ouverture de session.',
    'tools.about': 'À propos', 'tools.tailnet': 'Tailnet', 'tools.client': 'Version de Tailscale', 'tools.logout': 'Se déconnecter du compte', 'tools.logoutHint': 'Retire cet appareil de votre session. Il faudra vous reconnecter.',
    'tools.confirmLogout': 'Se déconnecter de Tailscale sur cet appareil ?',
    'health': 'Tailscale signale : {m}',
  },
};
let lang = 'en';
const t = (k, p) => {
  let s = (T[lang] && T[lang][k]) ?? T.en[k] ?? k;
  if (p) for (const [a, b] of Object.entries(p)) s = s.split(`{${a}}`).join(b);
  return s;
};

// ------------------------------------------------------------------ état UI
let st = null;
let info = null;
let tab = 'peers';
let filter = '';
let onlyOnline = false;
let installing = false;
let installLog = '';
let installManual = null;
let installFailed = false;
let loginActive = false;
let loginUrl = '';
let loginServer = '';
let busy = false;
let needsAccess = false;
let netcheckRes = null;
let netcheckPending = false;
let clientVersion = '';
let hostnameDraft = null;
const pings = new Map();
const toolPing = { target: '', text: '', pending: false };
let lastSig = '';

// ------------------------------------------------------------------ helpers DOM
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('aria-') || k === 'role') el.setAttribute(k, v);
    else if (k in el) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

let toastTimer = null;
function toast(msg, isErr) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `show${isErr ? ' err' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ''; }, isErr ? 5000 : 1800);
}

async function copy(text) { await api.copy(text); toast(t('toast.copied')); }

function fmtBytes(n) {
  if (!n) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(u.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`;
}

function ago(iso) {
  if (!iso) return t('peers.never');
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  if (s < 60) return rtf.format(-Math.round(s), 'second');
  if (s < 3600) return rtf.format(-Math.round(s / 60), 'minute');
  if (s < 86400) return rtf.format(-Math.round(s / 3600), 'hour');
  return rtf.format(-Math.round(s / 86400), 'day');
}

// ------------------------------------------------------------------ actions
async function refreshState() {
  st = await api.state();
  render();
}

async function act(fn, okMsg) {
  busy = true; render();
  try {
    const r = await fn();
    if (r && r.ok === false && !r.cancelled) {
      if (r.kind === 'no-permission') needsAccess = true;
      toast(r.error || t('err.generic'), true);
    } else if (okMsg) {
      toast(okMsg);
    }
  } catch (e) {
    toast(String((e && e.message) || e), true);
  }
  busy = false;
  await refreshState();
}

async function doInstall() {
  installing = true; installLog = ''; installManual = null; installFailed = false; render();
  const r = await api.install();
  installing = false;
  if (!r.ok) {
    if (r.manual) installManual = r; else installFailed = true;
  }
  await refreshState();
}

async function doLogin() {
  loginActive = true; loginUrl = ''; render();
  const r = await api.login({ loginServer: loginServer.trim() });
  if (!r.ok) { loginActive = false; toast(r.error || t('login.failed'), true); render(); }
}

async function doPing(peer) {
  pings.set(peer.id, { pending: true, text: t('ping.pending') }); render();
  const r = await api.ping(peer.ipv4 || peer.dnsName);
  pings.set(peer.id, { pending: false, ok: r.ok, text: r.ok ? t('ping.ok', { ms: r.ms, via: r.direct ? t('peers.direct') : r.via }) : t('ping.fail') });
  render();
}

async function doToolPing() {
  if (!toolPing.target.trim()) return;
  toolPing.pending = true; toolPing.text = t('ping.pending'); render();
  const r = await api.ping(toolPing.target.trim());
  toolPing.pending = false;
  toolPing.text = r.ok ? t('ping.ok', { ms: r.ms, via: r.direct ? t('peers.direct') : r.via }) : (r.raw || r.error || t('ping.fail'));
  render();
}

async function doNetcheck() {
  netcheckPending = true; render();
  netcheckRes = await api.netcheck();
  netcheckPending = false; render();
}

// ------------------------------------------------------------------ vues : écrans d'accueil
function card(...kids) { return h('div', { class: 'center' }, h('div', { class: 'card' }, ...kids)); }

function viewInstall() {
  const manual = installManual && (installManual.manual === 'cmd'
    ? h('div', { class: 'stack' }, h('p', {}, t('inst.manualCmd')), h('div', { class: 'url' }, h('code', { class: 'kbd' }, installManual.command), h('button', { class: 'btn small', onclick: () => copy(installManual.command) }, t('btn.copy'))))
    : h('p', {}, t('inst.manualUrl')));
  return card(
    h('h1', {}, t('inst.title')),
    h('p', {}, t(`inst.${['linux', 'darwin', 'win32'].includes(api.platform) ? api.platform : 'linux'}`)),
    h('div', { class: 'btns' },
      h('button', { class: 'btn primary', disabled: installing, onclick: doInstall }, installing ? t('inst.running') : t('inst.btn')),
      h('button', { class: 'btn', disabled: installing, onclick: refreshState }, t('btn.retry'))),
    manual,
    installFailed && h('p', {}, t('inst.failed')),
    (installing || installLog) && h('pre', { class: 'log', id: 'log' }, installLog));
}

function viewDaemon() {
  return card(
    h('h1', {}, t('daemon.title')), h('p', {}, t('daemon.body')),
    st.message && h('pre', { class: 'log' }, st.message),
    h('div', { class: 'btns' },
      h('button', { class: 'btn primary', disabled: busy, onclick: () => act(() => api.startDaemon()) }, t('daemon.btn')),
      h('button', { class: 'btn', onclick: refreshState }, t('btn.retry'))));
}

function viewPermission() {
  return card(
    h('h1', {}, t('perm.title')), h('p', {}, t('perm.body')),
    h('div', { class: 'btns' },
      h('button', { class: 'btn primary', disabled: busy, onclick: () => act(async () => { const r = await api.fixAccess(); if (r.ok) needsAccess = false; return r; }) }, t('perm.btn')),
      h('button', { class: 'btn', onclick: refreshState }, t('btn.retry'))));
}

function viewError() {
  return card(h('h1', {}, t('err.title')), st.message && h('pre', { class: 'log' }, st.message),
    h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: refreshState }, t('btn.retry'))));
}

function viewLogin() {
  const url = loginUrl || st.authUrl;
  return card(
    h('h1', {}, t('login.title')), h('p', {}, t('login.body')),
    !loginActive && h('div', { class: 'stack' },
      h('details', {}, h('summary', {}, t('login.server')),
        h('input', { type: 'text', id: 'loginServer', value: loginServer, placeholder: t('login.serverHint'), oninput: (e) => { loginServer = e.target.value; } })),
      h('div', { class: 'btns' }, h('button', { class: 'btn primary', onclick: doLogin }, t('login.btn')))),
    loginActive && h('div', { class: 'stack' },
      h('p', {}, t('login.waiting')),
      url && h('div', { class: 'url' }, h('code', { class: 'kbd', title: url }, url), h('button', { class: 'btn small', onclick: () => copy(url) }, t('btn.copy')),
        h('button', { class: 'btn small', onclick: () => api.openExternal(url) }, '↗')),
      h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => { api.cancelLogin(); } }, t('btn.cancel')))));
}

// ------------------------------------------------------------------ vues : principal
function ledClass() {
  if (st.phase === 'connected') return 'on';
  if (st.phase === 'disconnected') return 'err';
  return 'warn';
}

function header() {
  const me = st.self;
  const ip = me && me.ipv4;
  const toggle = st.phase === 'connected'
    ? h('button', { class: 'btn', disabled: busy, onclick: () => act(() => api.down()) }, t('btn.disconnect'))
    : st.phase === 'disconnected'
      ? h('button', { class: 'btn primary', disabled: busy, onclick: () => act(() => api.up()) }, t('btn.connect'))
      : null;
  return h('header', { class: 'top' },
    h('div', { class: 'status' }, h('span', { class: `led big ${ledClass()}${st.phase === 'starting' ? ' blink' : ''}` }), t(`st.${st.phase}`)),
    h('button', { class: 'addr', disabled: !ip, title: ip ? t('btn.copy') : '', onclick: () => ip && copy(ip) },
      h('span', { class: 'ip' }, ip || t('noip')),
      h('span', { class: 'dns' }, me ? (me.dnsName || me.hostName) : '')),
    toggle);
}

function tabs() {
  return h('nav', { class: 'tabs', role: 'tablist' },
    ['peers', 'network', 'tools'].map((k) => h('button', { role: 'tab', 'aria-selected': String(tab === k), onclick: () => { tab = k; if (k === 'tools' && !clientVersion) api.version().then((v) => { clientVersion = v; render(); }); render(); } }, t(`tab.${k}`))));
}

function banners() {
  const out = [];
  if (st.phase === 'needs-approval') out.push(h('div', { class: 'banner' }, h('span', { class: 'grow' }, t('approval.msg'))));
  if (st.phase === 'disconnected') out.push(h('div', { class: 'banner' }, h('span', { class: 'grow' }, t('down.msg'))));
  if (needsAccess) out.push(h('div', { class: 'banner err' }, h('span', { class: 'grow' }, t('perm.body')), h('button', { class: 'btn small', onclick: () => act(async () => { const r = await api.fixAccess(); if (r.ok) needsAccess = false; return r; }) }, t('perm.btn'))));
  for (const m of (st.health || []).slice(0, 3)) out.push(h('div', { class: 'banner' }, h('span', { class: 'grow' }, t('health', { m }))));
  return out;
}

function pathTag(p) {
  if (!p.online) return h('span', { class: 'tag' }, t('peers.offline'));
  if (p.direct) return h('span', { class: 'tag green' }, t('peers.direct'));
  if (p.relay) return h('span', { class: 'tag blue' }, t('peers.relay', { r: p.relay }));
  return h('span', { class: 'tag' }, '—');
}

function portRow(p, isSelf) {
  const ping = pings.get(p.id);
  const canSend = !isSelf && p.online && !!(p.ipv4 || p.dnsName);
  return h('div', { class: `port${isSelf ? ' self' : ''}${p.online || isSelf ? '' : ' offline'}` },
    h('div', { class: 'port-row' },
      h('div', { class: 'rj45', 'aria-hidden': 'true' }, h('div', { class: 'leds' }, h('span', { class: `led ${p.online || isSelf ? 'on' : ''}` }), h('span', { class: `led ${p.active ? 'warn blink' : ''}` }))),
      h('div', { class: 'name' }, h('b', {}, p.hostName || p.dnsName, isSelf && ` · ${t('peers.self')}`), h('small', {}, p.user ? `${p.dnsName}  —  ${p.user}` : p.dnsName)),
      h('div', { class: 'os' }, p.os),
      h('div', { class: 'ipcell mono' }, p.ipv4 || '—'),
      h('div', { class: 'path' },
        isSelf ? null : pathTag(p), ' ',
        p.exitNode && h('span', { class: 'tag green' }, t('peers.exit')), ' ',
        p.expired && h('span', { class: 'tag' }, t('peers.expired')), ' ',
        !isSelf && !p.online && h('small', { class: 'os' }, p.lastSeen ? t('peers.seen', { t: ago(p.lastSeen) }) : t('peers.never')),
        !isSelf && p.online && (p.rxBytes || p.txBytes) ? h('small', { class: 'os', dataset: { bytes: p.id } }, `↓ ${fmtBytes(p.rxBytes)}  ↑ ${fmtBytes(p.txBytes)}`) : null),
      h('div', { class: 'actions' },
        p.ipv4 && h('button', { class: 'btn small', onclick: () => copy(p.ipv4) }, t('btn.copy')),
        p.dnsName && h('button', { class: 'btn small', title: p.dnsName, onclick: () => copy(p.dnsName) }, t('peers.copyDns')),
        canSend && h('button', { class: 'btn small', disabled: pings.get(p.id)?.pending, onclick: () => doPing(p) }, t('btn.ping')),
        canSend && h('button', { class: 'btn small', onclick: () => act(() => api.sendFile(p.dnsName || p.ipv4), t('peers.sendOk')) }, t('btn.sendFile')),
        !isSelf && p.exitNodeOption && p.online && (p.exitNode
          ? h('button', { class: 'btn small', onclick: () => act(() => api.set('exitNode', '')) }, t('btn.stopExit'))
          : h('button', { class: 'btn small', onclick: () => act(() => api.set('exitNode', p.ipv4)) }, t('btn.useExit'))))),
    ping && h('div', { class: 'sub' }, ping.text));
}

function viewPeers() {
  const q = filter.trim().toLowerCase();
  const all = st.peers || [];
  const online = all.filter((p) => p.online).length;
  const list = all
    .filter((p) => (!onlyOnline || p.online) && (!q || [p.hostName, p.dnsName, p.ipv4, p.os, p.user].join(' ').toLowerCase().includes(q)))
    .sort((a, b) => Number(b.online) - Number(a.online) || a.hostName.localeCompare(b.hostName));
  return h('div', {},
    h('div', { class: 'toolbar' },
      h('input', { type: 'search', id: 'filter', value: filter, placeholder: t('peers.search'), oninput: (e) => { filter = e.target.value; render(); } }),
      h('label', {}, h('input', { type: 'checkbox', checked: onlyOnline, onchange: (e) => { onlyOnline = e.target.checked; render(); } }), t('peers.online')),
      h('span', { class: 'count' }, t('peers.count', { n: online, m: all.length }))),
    h('div', { class: 'ports' },
      st.self && portRow(st.self, true),
      list.length ? list.map((p) => portRow(p, false)) : h('div', { class: 'empty' }, t('peers.empty'))));
}

function toggleRow(key, label, hint, value, disabled) {
  return h('div', { class: 'row' },
    h('div', { class: 'grow' }, label, h('span', { class: 'hint' }, hint)),
    h('label', { class: 'switch' },
      h('input', { type: 'checkbox', checked: !!value, disabled: busy || disabled, onchange: (e) => act(() => api.set(key, e.target.checked)) }),
      h('span', {})));
}

function viewNetwork() {
  const pr = st.prefs;
  if (!pr) return h('div', { class: 'empty' }, t('net.noPrefs'));
  const exitOptions = (st.peers || []).filter((p) => p.exitNodeOption);
  const current = (st.peers || []).find((p) => p.exitNode);
  const draft = hostnameDraft ?? pr.hostname;
  return h('div', {},
    h('div', { class: 'panel' }, h('h3', {}, t('net.exit')),
      h('div', { class: 'row' },
        h('div', { class: 'grow' }, t('net.exit'), h('span', { class: 'hint' }, t('net.exitHint'))),
        h('select', { id: 'exitSel', disabled: busy, onchange: (e) => act(() => api.set('exitNode', e.target.value)) },
          h('option', { value: '', selected: !current }, t('net.exitNone')),
          exitOptions.map((p) => h('option', { value: p.ipv4, selected: !!(current && current.id === p.id) }, `${p.hostName}${p.online ? '' : ` (${t('peers.offline')})`}`)))),
      toggleRow('exitNodeLan', t('net.exitLan'), t('net.exitLanHint'), pr.exitNodeLan, !current)),
    h('div', { class: 'panel' }, h('h3', {}, t('tab.network')),
      toggleRow('acceptRoutes', t('net.routes'), t('net.routesHint'), pr.acceptRoutes),
      toggleRow('acceptDns', t('net.dns'), t('net.dnsHint'), pr.acceptDns),
      toggleRow('ssh', t('net.ssh'), t('net.sshHint'), pr.ssh, api.platform === 'win32'),
      toggleRow('shieldsUp', t('net.shields'), t('net.shieldsHint'), pr.shieldsUp),
      toggleRow('advertiseExitNode', t('net.advExit'), t('net.advExitHint'), pr.advertiseExitNode, api.platform === 'darwin' || api.platform === 'win32')),
    h('div', { class: 'panel' }, h('h3', {}, t('net.hostname')),
      h('div', { class: 'row' },
        h('div', { class: 'grow' }, h('input', { type: 'text', id: 'hostname', value: draft, maxLength: 63, oninput: (e) => { hostnameDraft = e.target.value; } })),
        h('button', { class: 'btn', disabled: busy, onclick: () => act(async () => { const r = await api.set('hostname', (hostnameDraft ?? pr.hostname).trim()); if (r.ok) hostnameDraft = null; return r; }, t('net.saved')) }, t('net.save')))));
}

function viewTools() {
  const nc = netcheckRes;
  const yn = (v) => (v ? '✓' : '✗');
  return h('div', {},
    h('div', { class: 'panel' }, h('h3', {}, t('tools.ping')),
      h('div', { class: 'row' },
        h('input', { type: 'text', id: 'toolTarget', value: toolPing.target, placeholder: t('tools.pingPh'), oninput: (e) => { toolPing.target = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') doToolPing(); } }),
        h('button', { class: 'btn', disabled: toolPing.pending, onclick: doToolPing }, t('tools.run'))),
      toolPing.text && h('pre', { class: 'out' }, toolPing.text)),
    h('div', { class: 'panel' }, h('h3', {}, t('tools.netcheck')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, nc && nc.ok
        ? h('span', { class: 'mono' }, `${t('tools.udp')} ${yn(nc.udp)}   ${t('tools.ipv4')} ${yn(nc.ipv4)}   ${t('tools.ipv6')} ${yn(nc.ipv6)}${nc.globalV4 ? `   ${nc.globalV4}` : ''}${nc.minLatencyMs != null ? `   ${t('tools.relayLat')}: ${nc.minLatencyMs} ms` : ''}`)
        : (nc && !nc.ok ? (nc.stderr || t('err.generic')) : ''),
        nc && nc.ok && nc.mappingVaries && h('span', { class: 'hint' }, t('tools.nat'))),
      h('button', { class: 'btn', disabled: netcheckPending, onclick: doNetcheck }, t('tools.run')))),
    h('div', { class: 'panel' }, h('h3', {}, t('tools.files')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, t('tools.receive'), h('span', { class: 'hint' }, t('tools.receiveHint'))),
        h('button', { class: 'btn', disabled: busy, onclick: () => act(() => api.receiveFiles(), t('tools.received')) }, t('tools.receive')))),
    h('div', { class: 'panel' }, h('h3', {}, t('tools.about')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, `${t('tools.tailnet')} : `, h('span', { class: 'mono' }, st.tailnet || '—'), h('span', { class: 'hint' }, `${t('tools.client')} : ${clientVersion || st.version || '—'}`)),
        h('button', { class: 'btn', onclick: () => api.openExternal('https://login.tailscale.com/admin/machines') }, t('tools.admin'))),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, t('tools.autostart'), h('span', { class: 'hint' }, t('tools.autostartHint'))),
        h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: !!(info && info.autostart), onchange: async (e) => { const r = await api.setAutostart(e.target.checked); info.autostart = r.autostart; render(); } }), h('span', {}))),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, t('tools.logout'), h('span', { class: 'hint' }, t('tools.logoutHint'))),
        h('button', { class: 'btn danger', disabled: busy, onclick: () => { if (window.confirm(t('tools.confirmLogout'))) act(() => api.logout()); } }, t('tools.logout')))));
}

function viewMain() {
  return h('div', { class: 'shell' },
    header(), tabs(), ...banners(),
    h('main', {}, tab === 'peers' ? viewPeers() : tab === 'network' ? viewNetwork() : viewTools()));
}

// ------------------------------------------------------------------ rendu
function currentView() {
  if (!st) return h('div', { class: 'center' }, t('loading'));
  switch (st.phase) {
    case 'not-installed': return viewInstall();
    case 'daemon-down': return viewDaemon();
    case 'no-permission': return viewPermission();
    case 'error': return viewError();
    case 'needs-login': return viewLogin();
    default: return viewMain();
  }
}

function signature() {
  return JSON.stringify([st, tab, filter, onlyOnline, installing, installLog.length, installManual, installFailed, loginActive, loginUrl, busy, needsAccess,
    [...pings.entries()], netcheckRes, netcheckPending, toolPing, info && info.autostart, clientVersion], (k, v) => (k === 'rxBytes' || k === 'txBytes' ? undefined : v));
}

function updateBytes() {
  if (!st || !st.peers) return;
  for (const p of st.peers) {
    const el = document.querySelector(`[data-bytes="${CSS.escape(p.id)}"]`);
    if (el) el.textContent = `↓ ${fmtBytes(p.rxBytes)}  ↑ ${fmtBytes(p.txBytes)}`;
  }
}

function render(force) {
  const sig = signature();
  if (!force && sig === lastSig) { updateBytes(); return; }
  lastSig = sig;
  const ae = document.activeElement;
  const focusId = ae && ae.id;
  const sel = ae && typeof ae.selectionStart === 'number' ? [ae.selectionStart, ae.selectionEnd] : null;
  const root = document.getElementById('app');
  const scroller = root.querySelector('main');
  const scrollTop = scroller ? scroller.scrollTop : 0;
  root.replaceChildren(currentView());
  const main = root.querySelector('main');
  if (main) main.scrollTop = scrollTop;
  if (focusId) {
    const n = document.getElementById(focusId);
    if (n) { n.focus(); if (sel) { try { n.setSelectionRange(sel[0], sel[1]); } catch { /* ignore */ } } }
  }
  const log = document.getElementById('log');
  if (log) log.scrollTop = log.scrollHeight;
}

// ------------------------------------------------------------------ démarrage
api.onState((s) => { st = s; render(); });
api.onInstallLog((txt) => { installLog = (installLog + txt).slice(-20000); render(); });
api.onLoginUrl((u) => { loginUrl = u; render(); });
api.onLoginDone((r) => {
  loginActive = false; loginUrl = '';
  if (!r.ok && !r.cancelled) toast(t('login.failed'), true);
  refreshState();
});

(async () => {
  info = await api.info();
  lang = info.locale === 'fr' ? 'fr' : 'en';
  document.documentElement.lang = lang;
  render(true);
  await refreshState();
})();
