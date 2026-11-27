import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialLinuxState, getNodeAtPath } from './vfs';
import { executeLinuxCommand, SUPPORTED_LINUX_COMMANDS, sha256Hex, md5Hex } from './engine';
import { LINUX_MISSIONS } from './missions';

test('supports at least 50 Linux commands', () => {
  assert.ok(SUPPORTED_LINUX_COMMANDS.length >= 55);
});

test('navigates directories and reveals hidden dotfiles', () => {
  let state = createInitialLinuxState();
  const r1 = executeLinuxCommand('pwd', state);
  assert.equal(r1.output, '/home/student');

  const r2 = executeLinuxCommand('ls -la', r1.state);
  assert.ok(r2.output.includes('.secret_note'));
  assert.ok(r2.output.includes('Documents/'));

  const r3 = executeLinuxCommand('cd Documents', r2.state);
  assert.equal(r3.state.cwd, '/home/student/Documents');

  const r4 = executeLinuxCommand('cd ..', r3.state);
  assert.equal(r4.state.cwd, '/home/student');
});

test('creates directories, redirects output, and pipes grep into wc -l', () => {
  let state = createInitialLinuxState();
  const mk = executeLinuxCommand('mkdir audit', state);
  assert.equal(mk.error, undefined);
  assert.ok(getNodeAtPath(mk.state.root, '/home/student/audit'));

  const wr = executeLinuxCommand('echo secured > audit/status.txt', mk.state);
  assert.equal(wr.error, undefined);
  const cat = executeLinuxCommand('cat audit/status.txt', wr.state);
  assert.equal(cat.output.trim(), 'secured');

  const pipeRes = executeLinuxCommand('grep 203.0.113.45 /var/log/auth.log | wc -l', cat.state);
  assert.equal(pipeRes.output.trim(), '5');
});

test('chmod updates simulated file permissions accurately and rejects invalid modes', () => {
  let state = createInitialLinuxState();
  const res = executeLinuxCommand('chmod 600 labs/id_rsa_demo', state);
  assert.equal(res.error, undefined);
  const node = getNodeAtPath(res.state.root, '/home/student/labs/id_rsa_demo');
  assert.equal(node?.permissions, '-rw-------');

  const bad = executeLinuxCommand('chmod 999 labs/id_rsa_demo', res.state);
  assert.ok(bad.error?.includes('invalid mode'));
});

test('pure SHA-256 and MD5 match standard RFC test vectors', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
  assert.equal(md5Hex('abc'), '900150983cd24fb0d6963f7d28e17f72');
});

test('mission verification evaluates real simulated state', () => {
  let state = createInitialLinuxState();
  const m1 = LINUX_MISSIONS[0];
  const r = executeLinuxCommand('pwd', state);
  assert.equal(m1.check(r.state, 'pwd', r.output), true);
  assert.equal(m1.check(r.state, 'ls', 'Documents/'), false);
});
