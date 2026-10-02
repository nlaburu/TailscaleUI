'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { normalizeStatus, parsePing, classifyError } = require('../src/tailscale');

const sample = {
  Version: '1.80.0', BackendState: 'Running', MagicDNSSuffix: 'tail1234.ts.net',
  CurrentTailnet: { Name: 'noah@example.com', MagicDNSSuffix: 'tail1234.ts.net' },
  Health: ['Tailscale can\'t reach the configured DNS servers'],
  Self: { ID: 'n1', HostName: 'laptop', DNSName: 'laptop.tail1234.ts.net.', OS: 'macOS', UserID: 1, TailscaleIPs: ['100.64.0.1', 'fd7a::1'], Online: true },
  User: { 1: { ID: 1, LoginName: 'noah@example.com', DisplayName: 'Noah' } },
  Peer: {
    k1: { ID: 'n2', HostName: 'nas', DNSName: 'nas.tail1234.ts.net.', OS: 'linux', UserID: 1, TailscaleIPs: ['100.64.0.2'], Online: true, Active: true, CurAddr: '192.168.1.5:41641', RxBytes: 10, TxBytes: 20, ExitNodeOption: true, LastSeen: '0001-01-01T00:00:00Z' },
    k2: { ID: 'n3', HostName: 'phone', DNSName: 'phone.tail1234.ts.net.', OS: 'iOS', UserID: 1, TailscaleIPs: ['100.64.0.3'], Online: false, Relay: 'par', LastSeen: '2026-09-30T10:00:00Z' },
  },
};

test('normalizeStatus maps phase, self and peers', () => {
  const s = normalizeStatus(sample, { RouteAll: true, CorpDNS: true, AdvertiseRoutes: ['0.0.0.0/0'] });
  assert.equal(s.phase, 'connected');
  assert.equal(s.self.ipv4, '100.64.0.1');
  assert.equal(s.self.ipv6, 'fd7a::1');
  assert.equal(s.self.dnsName, 'laptop.tail1234.ts.net');
  assert.equal(s.peers.length, 2);
  const nas = s.peers.find((p) => p.hostName === 'nas');
  assert.ok(nas.direct && nas.active && nas.exitNodeOption);
  assert.equal(nas.lastSeen, null);
  assert.equal(nas.user, 'Noah');
  assert.equal(s.peers.find((p) => p.hostName === 'phone').relay, 'par');
  assert.equal(s.prefs.acceptRoutes, true);
  assert.equal(s.prefs.advertiseExitNode, true);
  assert.equal(s.health.length, 1);
});

test('normalizeStatus phases', () => {
  for (const [bs, ph] of [['Stopped', 'disconnected'], ['NeedsLogin', 'needs-login'], ['NeedsMachineAuth', 'needs-approval'], ['Starting', 'starting']]) {
    assert.equal(normalizeStatus({ BackendState: bs }, null).phase, ph);
  }
  assert.equal(normalizeStatus({ BackendState: 'Running' }, null).prefs, null);
});

test('parsePing handles direct, DERP and units', () => {
  const out = 'pong from nas (100.64.0.2) via DERP(par) in 35ms\npong from nas (100.64.0.2) via 192.168.1.5:41641 in 2.5ms\n';
  const r = parsePing(out);
  assert.equal(r.count, 2);
  assert.equal(r.direct, true);
  assert.equal(r.ms, 2.5);
  assert.equal(parsePing('ping "x" timed out').count, 0);
  assert.equal(parsePing('pong from a (1.1.1.1) via DERP(nyc) in 800µs').ms, 0.8);
});

test('classifyError', () => {
  assert.equal(classifyError('failed to connect to local tailscaled; it doesn\'t appear to be running'), 'daemon-down');
  assert.equal(classifyError("Access denied: status access denied\nUse 'sudo tailscale status'"), 'no-permission');
  assert.equal(classifyError('boom'), 'error');
});
