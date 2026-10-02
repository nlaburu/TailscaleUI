'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const call = (channel, ...args) => ipcRenderer.invoke(channel, ...args);
const on = (channel, cb) => {
  const handler = (_e, ...a) => cb(...a);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};

contextBridge.exposeInMainWorld('tsui', {
  platform: process.platform,
  info: () => call('app:info'),
  copy: (text) => call('app:copy', text),
  openExternal: (url) => call('app:open-external', url),
  setAutostart: (v) => call('app:set-autostart', v),

  state: () => call('ts:state'),
  version: () => call('ts:version'),
  up: () => call('ts:up'),
  down: () => call('ts:down'),
  logout: () => call('ts:logout'),
  set: (key, value) => call('ts:set', key, value),
  ping: (target) => call('ts:ping', target),
  netcheck: () => call('ts:netcheck'),
  sendFile: (target) => call('ts:send-file', target),
  receiveFiles: () => call('ts:receive-files'),
  fixAccess: () => call('ts:fix-access'),
  startDaemon: () => call('ts:start-daemon'),
  install: () => call('ts:install'),
  login: (opts) => call('ts:login', opts),
  cancelLogin: () => call('ts:login-cancel'),

  onState: (cb) => on('state', cb),
  onInstallLog: (cb) => on('install-log', cb),
  onLoginUrl: (cb) => on('login-url', cb),
  onLoginDone: (cb) => on('login-done', cb),
});
