import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubnet,
  DEFAULT_FIREWALL_RULES,
  DEFAULT_VIRTUAL_DEVICES,
  isValidIPv4,
  isValidIPv6,
  simulatePacketFlow,
} from './networkEngine';

test('IPv4 and IPv6 validators catch invalid inputs cleanly', () => {
  assert.equal(isValidIPv4('192.168.42.10'), true);
  assert.equal(isValidIPv4('256.1.1.1'), false);
  assert.equal(isValidIPv4('192.168.01.1'), false);
  assert.equal(isValidIPv6('2001:db8::1'), true);
  assert.equal(isValidIPv6('2001:db8:::1'), false);
});

test('CIDR subnet calculation returns exact /25 network and broadcast bounds', () => {
  const res = calculateSubnet('192.168.42.10', 25);
  assert.equal(res.valid, true);
  assert.equal(res.subnetMask, '255.255.255.128');
  assert.equal(res.networkAddress, '192.168.42.0');
  assert.equal(res.broadcastAddress, '192.168.42.127');
  assert.equal(res.firstUsable, '192.168.42.1');
  assert.equal(res.lastUsable, '192.168.42.126');
  assert.equal(res.usableHosts, 126);
  assert.equal(res.isPrivate, true);
});

test('packet simulation enforces gateway routing and firewall ACL rules', () => {
  const pc = DEFAULT_VIRTUAL_DEVICES[0];
  const web = DEFAULT_VIRTUAL_DEVICES[4];

  const allowed = simulatePacketFlow({
    source: pc,
    destination: web,
    protocol: 'TCP',
    port: 443,
    routerIp: '192.168.10.1',
    firewallRules: DEFAULT_FIREWALL_RULES,
  });
  assert.equal(allowed.delivered, true);

  const blocked = simulatePacketFlow({
    source: pc,
    destination: web,
    protocol: 'TCP',
    port: 4444,
    routerIp: '192.168.10.1',
    firewallRules: DEFAULT_FIREWALL_RULES,
  });
  assert.equal(blocked.delivered, false);
  assert.ok(blocked.verdict.includes('BLOCKED'));

  const badGw = simulatePacketFlow({
    source: { ...pc, gateway: '192.168.10.99' },
    destination: web,
    protocol: 'TCP',
    port: 443,
    routerIp: '192.168.10.1',
    firewallRules: DEFAULT_FIREWALL_RULES,
  });
  assert.equal(badGw.delivered, false);
  assert.ok(badGw.verdict.includes('BAD GATEWAY'));
});
