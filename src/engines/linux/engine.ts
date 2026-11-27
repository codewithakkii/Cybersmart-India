import {
  cloneState,
  getNodeAtPath,
  getParentAndName,
  LinuxEnvironmentState,
  listAllPaths,
  resolvePath,
  VfsNode,
} from './vfs';

export interface CommandResult {
  output: string;
  error?: string;
  clear?: boolean;
  state: LinuxEnvironmentState;
}

export const SUPPORTED_LINUX_COMMANDS = [
  'pwd', 'ls', 'cd', 'mkdir', 'rmdir', 'touch', 'cat', 'echo', 'cp', 'mv', 'rm',
  'head', 'tail', 'less', 'more', 'grep', 'find', 'locate', 'wc', 'sort', 'uniq',
  'cut', 'tr', 'chmod', 'chown', 'chgrp', 'whoami', 'id', 'groups', 'hostname',
  'uname', 'date', 'cal', 'clear', 'history', 'help', 'man', 'which', 'file',
  'stat', 'du', 'df', 'ps', 'top', 'kill', 'env', 'export', 'printenv', 'tree',
  'basename', 'dirname', 'realpath', 'sha256sum', 'md5sum', 'base64', 'uptime',
  'rev', 'nl',
] as const;

const MAN_PAGES: Record<string, string> = {
  ls: 'ls [-a] [-l] [path] — List directory contents. -a shows hidden dotfiles; -l shows long format with permissions and owner.',
  cd: 'cd [dir] — Change the current working directory. Use "cd .." to move up or "cd ~" for home.',
  pwd: 'pwd — Print the full absolute path of the current working directory.',
  cat: 'cat <file> — Display file contents to standard output.',
  grep: 'grep [-i] [-n] [-c] <pattern> [file] — Search lines matching pattern. Supports piping.',
  find: 'find [path] [-name pattern] [-type f|d] — Search for files or directories recursively.',
  chmod: 'chmod <mode> <file> — Change simulated file permissions (e.g., chmod 600 labs/id_rsa_demo or chmod +x script.sh).',
  sha256sum: 'sha256sum <file> — Compute SHA-256 hash of a file (or piped stdin).',
  md5sum: 'md5sum <file> — Compute legacy MD5 hash for comparison (not secure for passwords).',
  base64: 'base64 [-d] [file] — Encode or decode (-d) Base64 data.',
  ps: 'ps — List currently running simulated processes.',
  kill: 'kill <pid> — Terminate a simulated user process by PID.',
  tree: 'tree [dir] — Display directory structure as a visual tree.',
};

// Pure synchronous deterministic SHA-256 (FIPS 180-4) for terminal commands in browser & Node tests
export function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H).map((x) => x.toString(16).padStart(8, '0')).join('');
}

// Pure synchronous MD5 (RFC 1321) for legacy comparison labs
export function md5Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, bitLen >>> 0, true);
  view.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000), true);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j++) M[j] = view.getUint32(offset + j * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F = 0, g = 0;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + (((F << s[i]) | (F >>> (32 - s[i]))) >>> 0)) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const toLE = (n: number) => {
    let hex = '';
    for (let i = 0; i < 4; i++) hex += ((n >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
    return hex;
  };
  return toLE(a0) + toLE(b0) + toLE(c0) + toLE(d0);
}

function tokenizeCommand(raw: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

function splitPipes(input: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else if (ch === '|') {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function modeOctalToPerm(octal: string, isDir: boolean): string | null {
  if (!/^[0-7]{3}$/.test(octal)) return null;
  const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  return (isDir ? 'd' : '-') + octal.split('').map((d) => map[Number(d)]).join('');
}

function applySymbolicChmod(current: string, expr: string): string | null {
  const chars = current.split('');
  if (chars.length !== 10) return null;
  const match = expr.match(/^([ugoa]*)([+-=])([rwx]+)$/);
  if (!match) return null;
  const [, whoRaw, op, perms] = match;
  const who = whoRaw || 'a';
  const offsets: number[] = [];
  if (who.includes('u') || who.includes('a')) offsets.push(1);
  if (who.includes('g') || who.includes('a')) offsets.push(4);
  if (who.includes('o') || who.includes('a')) offsets.push(7);
  for (const off of offsets) {
    if (op === '=') {
      chars[off] = perms.includes('r') ? 'r' : '-';
      chars[off + 1] = perms.includes('w') ? 'w' : '-';
      chars[off + 2] = perms.includes('x') ? 'x' : '-';
    } else {
      if (perms.includes('r')) chars[off] = op === '+' ? 'r' : '-';
      if (perms.includes('w')) chars[off + 1] = op === '+' ? 'w' : '-';
      if (perms.includes('x')) chars[off + 2] = op === '+' ? 'x' : '-';
    }
  }
  return chars.join('');
}

function writeFileAtPath(state: LinuxEnvironmentState, target: string, content: string, append: boolean): string | null {
  const abs = resolvePath(state.cwd, target, state.env.HOME);
  const { parentPath, name } = getParentAndName(abs);
  const parent = getNodeAtPath(state.root, parentPath);
  if (!parent || parent.type !== 'dir' || !parent.children) {
    return `bash: ${target}: No such file or directory`;
  }
  const existing = parent.children[name];
  if (existing && existing.type === 'dir') {
    return `bash: ${target}: Is a directory`;
  }
  const nextContent = append && existing?.content ? existing.content + content : content;
  parent.children[name] = {
    type: 'file',
    name,
    content: nextContent,
    permissions: existing?.permissions || '-rw-r--r--',
    owner: existing?.owner || state.user,
    group: existing?.group || state.user,
    modifiedAt: new Date().toISOString(),
  };
  return null;
}

function buildTreeLines(node: VfsNode, prefix = ''): string[] {
  if (node.type !== 'dir' || !node.children) return [];
  const entries = Object.values(node.children).sort((a, b) => a.name.localeCompare(b.name));
  const lines: string[] = [];
  entries.forEach((child, idx) => {
    const isLast = idx === entries.length - 1;
    lines.push(`${prefix}${isLast ? '└── ' : '├── '}${child.name}${child.type === 'dir' ? '/' : ''}`);
    if (child.type === 'dir') {
      lines.push(...buildTreeLines(child, `${prefix}${isLast ? '    ' : '│   '}`));
    }
  });
  return lines;
}

function executeSingleSegment(
  segment: string,
  stdin: string,
  state: LinuxEnvironmentState
): { out: string; err?: string; clear?: boolean } {
  const rawTokens = tokenizeCommand(segment);
  if (rawTokens.length === 0) return { out: '' };

  // Expand $VAR references safely
  const expanded = rawTokens.map((tok) =>
    tok.replace(/\$([A-Z_][A-Z0-9_]*)/g, (_m, varName) => state.env[varName] ?? '')
  );

  // Extract output redirection (> or >>)
  let redirectTarget: string | null = null;
  let redirectAppend = false;
  const tokens: string[] = [];
  for (let i = 0; i < expanded.length; i++) {
    if (expanded[i] === '>' || expanded[i] === '>>') {
      redirectAppend = expanded[i] === '>>';
      redirectTarget = expanded[i + 1] || null;
      i++;
    } else {
      tokens.push(expanded[i]);
    }
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);
  let out = '';
  let err: string | undefined;
  let clear = false;

  const readFileOrStdin = (fileArg?: string): { text: string; error?: string } => {
    if (fileArg) {
      const abs = resolvePath(state.cwd, fileArg, state.env.HOME);
      const node = getNodeAtPath(state.root, abs);
      if (!node) return { text: '', error: `${cmd}: ${fileArg}: No such file or directory` };
      if (node.type === 'dir') return { text: '', error: `${cmd}: ${fileArg}: Is a directory` };
      return { text: node.content || '' };
    }
    return { text: stdin };
  };

  switch (cmd) {
    case 'pwd':
      out = state.cwd;
      break;

    case 'whoami':
      out = state.user;
      break;

    case 'hostname':
      out = state.hostname;
      break;

    case 'id':
      out = `uid=1000(${state.user}) gid=1000(${state.user}) groups=1000(${state.user}),27(sudo-sim),4(adm)`;
      break;

    case 'groups':
      out = `${state.user} adm cyberlabs`;
      break;

    case 'uname': {
      const flag = args[0];
      if (!flag || flag === '-s') out = 'Linux';
      else if (flag === '-a') out = `Linux ${state.hostname} 6.6.0-cybersmart-sim #1 SMP x86_64 Browser-VFS GNU/Linux`;
      else if (flag === '-r') out = '6.6.0-cybersmart-sim';
      else if (flag === '-m') out = 'x86_64';
      else err = `uname: invalid option -- '${flag}'`;
      break;
    }

    case 'date':
      out = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'medium' }) + ' IST';
      break;

    case 'cal':
      out = '   November 2026\nSu Mo Tu We Th Fr Sa\n 1  2  3  4  5  6  7\n 8  9 10 11 12 13 14\n15 16 17 18 19 20 21\n22 23 24 25 26 27 28\n29 30';
      break;

    case 'uptime':
      out = ' 09:30:00 up 14 days,  3:22,  1 simulated user,  load average: 0.08, 0.05, 0.01';
      break;

    case 'clear':
      clear = true;
      break;

    case 'history':
      out = state.history.map((h, i) => `${String(i + 1).padStart(4, ' ')}  ${h}`).join('\n');
      break;

    case 'help':
      out = [
        'Cybersmart India Linux Simulator (Browser VFS — Not a real OS)',
        `Supported commands (${SUPPORTED_LINUX_COMMANDS.length}):`,
        SUPPORTED_LINUX_COMMANDS.join(', '),
        'Supports pipes (|), redirection (> and >>), relative/absolute paths, and Tab completion.',
        'Type "man <command>" for usage details.',
      ].join('\n');
      break;

    case 'man': {
      const topic = args[0];
      if (!topic) err = 'What manual page do you want? Try: man ls';
      else if (MAN_PAGES[topic]) out = MAN_PAGES[topic];
      else if ((SUPPORTED_LINUX_COMMANDS as readonly string[]).includes(topic)) {
        out = `${topic} — Simulated Linux utility available in Cybersmart India VFS.`;
      } else {
        err = `No manual entry for ${topic}`;
      }
      break;
    }

    case 'which': {
      const target = args[0];
      if (!target) err = 'which: missing operand';
      else if ((SUPPORTED_LINUX_COMMANDS as readonly string[]).includes(target)) out = `/usr/bin/${target}`;
      else err = `${target} not found`;
      break;
    }

    case 'ls': {
      let showAll = false;
      let longFmt = false;
      const paths: string[] = [];
      for (const a of args) {
        if (a.startsWith('-')) {
          for (const ch of a.slice(1)) {
            if (ch === 'a') showAll = true;
            else if (ch === 'l') longFmt = true;
            else if (ch === 'h') continue;
            else err = `ls: invalid option -- '${ch}'`;
          }
        } else {
          paths.push(a);
        }
      }
      if (err) break;
      const targetPath = resolvePath(state.cwd, paths[0] || '.', state.env.HOME);
      const node = getNodeAtPath(state.root, targetPath);
      if (!node) {
        err = `ls: cannot access '${paths[0] || '.'}': No such file or directory`;
        break;
      }
      if (node.type === 'file') {
        out = longFmt
          ? `${node.permissions} 1 ${node.owner} ${node.group} ${String((node.content || '').length).padStart(5)} Nov 26 09:00 ${node.name}`
          : node.name;
      } else {
        const children = Object.values(node.children || {})
          .filter((c) => showAll || !c.name.startsWith('.'))
          .sort((a, b) => a.name.localeCompare(b.name));
        if (longFmt) {
          out = children
            .map((c) => {
              const size = c.type === 'dir' ? 4096 : (c.content || '').length;
              return `${c.permissions} 1 ${c.owner.padEnd(7)} ${c.group.padEnd(7)} ${String(size).padStart(5)} Nov 26 09:00 ${c.name}${c.type === 'dir' ? '/' : ''}`;
            })
            .join('\n');
        } else {
          out = children.map((c) => (c.type === 'dir' ? `${c.name}/` : c.name)).join('  ');
        }
      }
      break;
    }

    case 'cd': {
      const dest = resolvePath(state.cwd, args[0] || '~', state.env.HOME);
      const node = getNodeAtPath(state.root, dest);
      if (!node) err = `cd: ${args[0]}: No such file or directory`;
      else if (node.type !== 'dir') err = `cd: ${args[0]}: Not a directory`;
      else state.cwd = dest;
      break;
    }

    case 'mkdir': {
      const recursive = args.includes('-p');
      const targets = args.filter((a) => !a.startsWith('-'));
      if (targets.length === 0) { err = 'mkdir: missing operand'; break; }
      for (const t of targets) {
        const abs = resolvePath(state.cwd, t, state.env.HOME);
        if (recursive) {
          const parts = abs.split('/').filter(Boolean);
          let cur = state.root;
          for (const part of parts) {
            if (!cur.children) cur.children = {};
            if (!cur.children[part]) {
              cur.children[part] = {
                type: 'dir',
                name: part,
                permissions: 'drwxr-xr-x',
                owner: state.user,
                group: state.user,
                modifiedAt: new Date().toISOString(),
                children: {},
              };
            }
            cur = cur.children[part];
          }
        } else {
          const { parentPath, name } = getParentAndName(abs);
          const parent = getNodeAtPath(state.root, parentPath);
          if (!parent || parent.type !== 'dir' || !parent.children) {
            err = `mkdir: cannot create directory '${t}': No such file or directory`;
          } else if (parent.children[name]) {
            err = `mkdir: cannot create directory '${t}': File exists`;
          } else {
            parent.children[name] = {
              type: 'dir',
              name,
              permissions: 'drwxr-xr-x',
              owner: state.user,
              group: state.user,
              modifiedAt: new Date().toISOString(),
              children: {},
            };
          }
        }
      }
      break;
    }

    case 'rmdir': {
      const target = args[0];
      if (!target) { err = 'rmdir: missing operand'; break; }
      const abs = resolvePath(state.cwd, target, state.env.HOME);
      const { parentPath, name } = getParentAndName(abs);
      const parent = getNodeAtPath(state.root, parentPath);
      const node = parent?.children?.[name];
      if (!node) err = `rmdir: failed to remove '${target}': No such file or directory`;
      else if (node.type !== 'dir') err = `rmdir: failed to remove '${target}': Not a directory`;
      else if (Object.keys(node.children || {}).length > 0) err = `rmdir: failed to remove '${target}': Directory not empty`;
      else delete parent!.children![name];
      break;
    }

    case 'touch': {
      if (args.length === 0) { err = 'touch: missing file operand'; break; }
      for (const f of args) {
        const abs = resolvePath(state.cwd, f, state.env.HOME);
        const existing = getNodeAtPath(state.root, abs);
        if (existing) {
          existing.modifiedAt = new Date().toISOString();
        } else {
          const wErr = writeFileAtPath(state, f, '', false);
          if (wErr) err = wErr;
        }
      }
      break;
    }

    case 'echo':
      out = args.join(' ');
      break;

    case 'cat':
    case 'less':
    case 'more': {
      if (args.length === 0) {
        out = stdin;
      } else {
        const chunks: string[] = [];
        for (const f of args) {
          const res = readFileOrStdin(f);
          if (res.error) { err = res.error; break; }
          chunks.push(res.text);
        }
        out = chunks.join('');
      }
      break;
    }

    case 'cp': {
      const cleanArgs = args.filter((a) => !a.startsWith('-'));
      if (cleanArgs.length < 2) { err = 'cp: missing file operand'; break; }
      const srcAbs = resolvePath(state.cwd, cleanArgs[0], state.env.HOME);
      const srcNode = getNodeAtPath(state.root, srcAbs);
      if (!srcNode) { err = `cp: cannot stat '${cleanArgs[0]}': No such file or directory`; break; }
      const destAbs = resolvePath(state.cwd, cleanArgs[1], state.env.HOME);
      const destExisting = getNodeAtPath(state.root, destAbs);
      const finalDest = destExisting && destExisting.type === 'dir' ? `${destAbs}/${srcNode.name}` : destAbs;
      const { parentPath, name } = getParentAndName(finalDest);
      const parent = getNodeAtPath(state.root, parentPath);
      if (!parent || parent.type !== 'dir' || !parent.children) {
        err = `cp: cannot create '${cleanArgs[1]}': No such file or directory`;
      } else {
        const copy = JSON.parse(JSON.stringify(srcNode)) as VfsNode;
        copy.name = name;
        parent.children[name] = copy;
      }
      break;
    }

    case 'mv': {
      if (args.length < 2) { err = 'mv: missing file operand'; break; }
      const srcAbs = resolvePath(state.cwd, args[0], state.env.HOME);
      const { parentPath: srcParentPath, name: srcName } = getParentAndName(srcAbs);
      const srcParent = getNodeAtPath(state.root, srcParentPath);
      const srcNode = srcParent?.children?.[srcName];
      if (!srcNode) { err = `mv: cannot stat '${args[0]}': No such file or directory`; break; }
      const destAbs = resolvePath(state.cwd, args[1], state.env.HOME);
      const destExisting = getNodeAtPath(state.root, destAbs);
      const finalDest = destExisting && destExisting.type === 'dir' ? `${destAbs}/${srcNode.name}` : destAbs;
      const { parentPath: dParentPath, name: dName } = getParentAndName(finalDest);
      const dParent = getNodeAtPath(state.root, dParentPath);
      if (!dParent || dParent.type !== 'dir' || !dParent.children) {
        err = `mv: cannot move to '${args[1]}': No such file or directory`;
      } else {
        srcNode.name = dName;
        dParent.children[dName] = srcNode;
        delete srcParent!.children![srcName];
      }
      break;
    }

    case 'rm': {
      const recursive = args.some((a) => a.startsWith('-') && (a.includes('r') || a.includes('R')));
      const force = args.some((a) => a.startsWith('-') && a.includes('f'));
      const targets = args.filter((a) => !a.startsWith('-'));
      if (targets.length === 0) { err = 'rm: missing operand'; break; }
      for (const t of targets) {
        const abs = resolvePath(state.cwd, t, state.env.HOME);
        if (abs === '/' || abs === '/home' || abs === '/home/student') {
          err = `rm: refusing to remove protected directory '${t}'`;
          break;
        }
        const { parentPath, name } = getParentAndName(abs);
        const parent = getNodeAtPath(state.root, parentPath);
        const node = parent?.children?.[name];
        if (!node) {
          if (!force) err = `rm: cannot remove '${t}': No such file or directory`;
        } else if (node.type === 'dir' && !recursive) {
          err = `rm: cannot remove '${t}': Is a directory (use -r)`;
        } else {
          delete parent!.children![name];
        }
      }
      break;
    }

    case 'head':
    case 'tail': {
      let linesCount = 10;
      let fileArg: string | undefined;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          linesCount = Math.max(1, parseInt(args[i + 1], 10) || 10);
          i++;
        } else if (!args[i].startsWith('-')) {
          fileArg = args[i];
        }
      }
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      const lines = res.text.replace(/\n$/, '').split('\n');
      out = (cmd === 'head' ? lines.slice(0, linesCount) : lines.slice(-linesCount)).join('\n');
      break;
    }

    case 'grep': {
      let ignoreCase = false;
      let showLineNum = false;
      let countOnly = false;
      const pos: string[] = [];
      for (const a of args) {
        if (a.startsWith('-')) {
          for (const ch of a.slice(1)) {
            if (ch === 'i') ignoreCase = true;
            else if (ch === 'n') showLineNum = true;
            else if (ch === 'c') countOnly = true;
            else err = `grep: invalid option -- '${ch}'`;
          }
        } else {
          pos.push(a);
        }
      }
      if (err) break;
      const pattern = pos[0];
      if (!pattern) { err = 'grep: missing pattern'; break; }
      const res = readFileOrStdin(pos[1]);
      if (res.error) { err = res.error; break; }
      const lines = res.text.replace(/\n$/, '').split('\n');
      const needle = ignoreCase ? pattern.toLowerCase() : pattern;
      const matched: string[] = [];
      lines.forEach((line, idx) => {
        const hay = ignoreCase ? line.toLowerCase() : line;
        if (hay.includes(needle)) {
          matched.push(showLineNum ? `${idx + 1}:${line}` : line);
        }
      });
      out = countOnly ? String(matched.length) : matched.join('\n');
      break;
    }

    case 'find': {
      const startPath = args[0] && !args[0].startsWith('-') ? resolvePath(state.cwd, args[0], state.env.HOME) : state.cwd;
      let namePattern = '';
      let typeFilter = '';
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-name' && args[i + 1]) { namePattern = args[i + 1]; i++; }
        if (args[i] === '-type' && args[i + 1]) { typeFilter = args[i + 1]; i++; }
      }
      const startNode = getNodeAtPath(state.root, startPath);
      if (!startNode) { err = `find: '${startPath}': No such file or directory`; break; }
      const all = listAllPaths(startNode, startPath === '/' ? '' : startPath);
      const regex = namePattern
        ? new RegExp('^' + namePattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$')
        : null;
      const filtered = all.filter((p) => {
        const n = getNodeAtPath(state.root, p);
        if (!n) return false;
        if (typeFilter === 'f' && n.type !== 'file') return false;
        if (typeFilter === 'd' && n.type !== 'dir') return false;
        if (regex && !regex.test(n.name)) return false;
        return true;
      });
      out = filtered.join('\n');
      break;
    }

    case 'locate': {
      const query = args[0];
      if (!query) { err = 'locate: missing search term'; break; }
      out = listAllPaths(state.root).filter((p) => p.toLowerCase().includes(query.toLowerCase())).join('\n');
      break;
    }

    case 'wc': {
      const flags = args.filter((a) => a.startsWith('-')).join('');
      const fileArg = args.find((a) => !a.startsWith('-'));
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      const lines = res.text ? res.text.replace(/\n$/, '').split('\n').length : 0;
      const words = res.text.trim() ? res.text.trim().split(/\s+/).length : 0;
      const chars = res.text.length;
      if (flags.includes('l')) out = String(lines);
      else if (flags.includes('w')) out = String(words);
      else if (flags.includes('c')) out = String(chars);
      else out = `  ${lines}  ${words}  ${chars}${fileArg ? ' ' + fileArg : ''}`;
      break;
    }

    case 'sort': {
      const reverse = args.includes('-r');
      const fileArg = args.find((a) => !a.startsWith('-'));
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      const lines = res.text.replace(/\n$/, '').split('\n').sort();
      if (reverse) lines.reverse();
      out = lines.join('\n');
      break;
    }

    case 'uniq': {
      const count = args.includes('-c');
      const fileArg = args.find((a) => !a.startsWith('-'));
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      const lines = res.text.replace(/\n$/, '').split('\n');
      const deduped: Array<{ line: string; count: number }> = [];
      for (const l of lines) {
        const last = deduped[deduped.length - 1];
        if (last && last.line === l) last.count++;
        else deduped.push({ line: l, count: 1 });
      }
      out = deduped.map((d) => (count ? `${String(d.count).padStart(4)} ${d.line}` : d.line)).join('\n');
      break;
    }

    case 'cut': {
      let delimiter = '\t';
      let fieldIdx = 1;
      let fileArg: string | undefined;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-d' && args[i + 1]) { delimiter = args[i + 1]; i++; }
        else if (args[i].startsWith('-d')) delimiter = args[i].slice(2);
        else if (args[i] === '-f' && args[i + 1]) { fieldIdx = Math.max(1, parseInt(args[i + 1], 10) || 1); i++; }
        else if (args[i].startsWith('-f')) fieldIdx = Math.max(1, parseInt(args[i].slice(2), 10) || 1);
        else fileArg = args[i];
      }
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      out = res.text
        .replace(/\n$/, '')
        .split('\n')
        .map((line) => line.split(delimiter)[fieldIdx - 1] ?? '')
        .join('\n');
      break;
    }

    case 'tr': {
      if (args.length < 2) { err = 'tr: missing operand (usage: tr a-z A-Z)'; break; }
      const [fromSet, toSet] = args;
      if (fromSet === 'a-z' && toSet === 'A-Z') out = stdin.toUpperCase();
      else if (fromSet === 'A-Z' && toSet === 'a-z') out = stdin.toLowerCase();
      else out = stdin.split(fromSet).join(toSet);
      break;
    }

    case 'rev': {
      const fileArg = args[0];
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      out = res.text.replace(/\n$/, '').split('\n').map((l) => l.split('').reverse().join('')).join('\n');
      break;
    }

    case 'nl': {
      const res = readFileOrStdin(args[0]);
      if (res.error) { err = res.error; break; }
      out = res.text.replace(/\n$/, '').split('\n').map((l, i) => `${String(i + 1).padStart(5)}  ${l}`).join('\n');
      break;
    }

    case 'chmod': {
      if (args.length < 2) { err = 'chmod: missing operand (e.g., chmod 600 file)'; break; }
      const [mode, target] = args;
      const abs = resolvePath(state.cwd, target, state.env.HOME);
      const node = getNodeAtPath(state.root, abs);
      if (!node) { err = `chmod: cannot access '${target}': No such file or directory`; break; }
      const nextPerm = modeOctalToPerm(mode, node.type === 'dir') || applySymbolicChmod(node.permissions, mode);
      if (!nextPerm) { err = `chmod: invalid mode: '${mode}'`; break; }
      node.permissions = nextPerm;
      break;
    }

    case 'chown': {
      if (args.length < 2) { err = 'chown: missing operand'; break; }
      const [ownerSpec, target] = args;
      const abs = resolvePath(state.cwd, target, state.env.HOME);
      const node = getNodeAtPath(state.root, abs);
      if (!node) { err = `chown: cannot access '${target}': No such file or directory`; break; }
      const [owner, group] = ownerSpec.split(':');
      if (owner) node.owner = owner;
      if (group) node.group = group;
      break;
    }

    case 'chgrp': {
      if (args.length < 2) { err = 'chgrp: missing operand'; break; }
      const [group, target] = args;
      const abs = resolvePath(state.cwd, target, state.env.HOME);
      const node = getNodeAtPath(state.root, abs);
      if (!node) { err = `chgrp: cannot access '${target}': No such file or directory`; break; }
      node.group = group;
      break;
    }

    case 'file': {
      const target = args[0];
      if (!target) { err = 'file: missing operand'; break; }
      const abs = resolvePath(state.cwd, target, state.env.HOME);
      const node = getNodeAtPath(state.root, abs);
      if (!node) err = `${target}: cannot open (No such file or directory)`;
      else if (node.type === 'dir') out = `${target}: directory`;
      else if (target.endsWith('.b64')) out = `${target}: ASCII text (Base64 encoded data)`;
      else if (target.endsWith('.csv')) out = `${target}: CSV text`;
      else out = `${target}: ASCII text`;
      break;
    }

    case 'stat': {
      const target = args[0];
      if (!target) { err = 'stat: missing operand'; break; }
      const abs = resolvePath(state.cwd, target, state.env.HOME);
      const node = getNodeAtPath(state.root, abs);
      if (!node) { err = `stat: cannot stat '${target}': No such file or directory`; break; }
      out = [
        `  File: ${abs}`,
        `  Size: ${node.type === 'dir' ? 4096 : (node.content || '').length}\tType: ${node.type === 'dir' ? 'directory' : 'regular file'}`,
        `Access: (${node.permissions})  Uid: (${node.owner})  Gid: (${node.group})`,
        `Modify: ${node.modifiedAt}`,
      ].join('\n');
      break;
    }

    case 'du': {
      const target = resolvePath(state.cwd, args.find((a) => !a.startsWith('-')) || '.', state.env.HOME);
      const node = getNodeAtPath(state.root, target);
      if (!node) { err = `du: cannot access '${target}': No such file or directory`; break; }
      const sizeBytes = node.type === 'file' ? (node.content || '').length : listAllPaths(node, target === '/' ? '' : target).length * 512;
      out = `${Math.max(4, Math.ceil(sizeBytes / 1024))}K\t${target}`;
      break;
    }

    case 'df':
      out = 'Filesystem      Size  Used Avail Use% Mounted on\nvfs-browser      64M  1.2M   63M   2% /';
      break;

    case 'ps':
      out = '  PID USER     %CPU %MEM COMMAND\n' + state.processes.map((p) => `${String(p.pid).padStart(5)} ${p.user.padEnd(8)} ${p.cpu.padStart(4)} ${p.mem.padStart(4)} ${p.command}`).join('\n');
      break;

    case 'top':
      out = [
        `top - Cybersmart India Simulated Kernel | Tasks: ${state.processes.length} total, 1 running`,
        '  PID USER     %CPU %MEM COMMAND',
        ...state.processes.map((p) => `${String(p.pid).padStart(5)} ${p.user.padEnd(8)} ${p.cpu.padStart(4)} ${p.mem.padStart(4)} ${p.command}`),
      ].join('\n');
      break;

    case 'kill': {
      const pid = parseInt(args[args.length - 1] || '', 10);
      if (Number.isNaN(pid)) { err = 'kill: usage: kill <pid>'; break; }
      const idx = state.processes.findIndex((p) => p.pid === pid);
      if (idx === -1) { err = `kill: (${pid}) - No such process`; break; }
      if (state.processes[idx].pid === 1) { err = 'kill: cannot kill simulated init process (PID 1)'; break; }
      state.processes.splice(idx, 1);
      out = `Simulated process ${pid} terminated.`;
      break;
    }

    case 'env':
    case 'printenv':
      if (args[0]) out = state.env[args[0]] ?? '';
      else out = Object.entries(state.env).map(([k, v]) => `${k}=${v}`).join('\n');
      break;

    case 'export': {
      const pair = args[0];
      if (!pair || !pair.includes('=')) {
        out = Object.entries(state.env).map(([k, v]) => `declare -x ${k}="${v}"`).join('\n');
      } else {
        const eqIdx = pair.indexOf('=');
        const key = pair.slice(0, eqIdx);
        const val = pair.slice(eqIdx + 1);
        state.env[key] = val;
      }
      break;
    }

    case 'tree': {
      const target = resolvePath(state.cwd, args[0] || '.', state.env.HOME);
      const node = getNodeAtPath(state.root, target);
      if (!node || node.type !== 'dir') { err = `tree: '${args[0] || '.'}': Not a directory`; break; }
      out = [target, ...buildTreeLines(node)].join('\n');
      break;
    }

    case 'basename': {
      if (!args[0]) { err = 'basename: missing operand'; break; }
      const clean = args[0].replace(/\/+$/, '');
      out = clean.split('/').pop() || '/';
      break;
    }

    case 'dirname': {
      if (!args[0]) { err = 'dirname: missing operand'; break; }
      const { parentPath } = getParentAndName(args[0]);
      out = parentPath;
      break;
    }

    case 'realpath': {
      if (!args[0]) { err = 'realpath: missing operand'; break; }
      out = resolvePath(state.cwd, args[0], state.env.HOME);
      break;
    }

    case 'sha256sum': {
      const res = readFileOrStdin(args[0]);
      if (res.error) { err = res.error; break; }
      out = `${sha256Hex(res.text)}  ${args[0] || '-'}`;
      break;
    }

    case 'md5sum': {
      const res = readFileOrStdin(args[0]);
      if (res.error) { err = res.error; break; }
      out = `${md5Hex(res.text)}  ${args[0] || '-'}`;
      break;
    }

    case 'base64': {
      const decode = args.includes('-d') || args.includes('--decode');
      const fileArg = args.find((a) => !a.startsWith('-'));
      const res = readFileOrStdin(fileArg);
      if (res.error) { err = res.error; break; }
      try {
        if (decode) {
          const cleaned = res.text.replace(/\s+/g, '');
          out = typeof atob === 'function' ? atob(cleaned) : Buffer.from(cleaned, 'base64').toString('utf8');
        } else {
          out = typeof btoa === 'function' ? btoa(res.text) : Buffer.from(res.text, 'utf8').toString('base64');
        }
      } catch {
        err = 'base64: invalid input';
      }
      break;
    }

    default:
      err = `bash: ${cmd}: command not found (type "help" for supported simulator commands)`;
  }

  if (!err && redirectTarget) {
    const wErr = writeFileAtPath(state, redirectTarget, out ? `${out}\n` : '', redirectAppend);
    if (wErr) return { out: '', err: wErr };
    return { out: '', clear };
  }

  return { out, err, clear };
}

export function executeLinuxCommand(rawInput: string, currentState: LinuxEnvironmentState): CommandResult {
  const trimmed = rawInput.trim();
  const nextState = cloneState(currentState);
  if (!trimmed) {
    return { output: '', state: nextState };
  }

  nextState.history = [...nextState.history.slice(-199), trimmed];

  const segments = splitPipes(trimmed);
  let pipeData = '';
  let clearFlag = false;

  for (const segment of segments) {
    const res = executeSingleSegment(segment, pipeData, nextState);
    if (res.clear) clearFlag = true;
    if (res.err) {
      return { output: '', error: res.err, clear: clearFlag, state: nextState };
    }
    pipeData = res.out;
  }

  return { output: pipeData, clear: clearFlag, state: nextState };
}

export function getAutocompleteSuggestions(input: string, state: LinuxEnvironmentState): string[] {
  const parts = input.split(/\s+/);
  if (parts.length <= 1) {
    const prefix = parts[0] || '';
    return SUPPORTED_LINUX_COMMANDS.filter((c) => c.startsWith(prefix));
  }
  const last = parts[parts.length - 1];
  const node = getNodeAtPath(state.root, state.cwd);
  if (!node || node.type !== 'dir' || !node.children) return [];
  return Object.keys(node.children).filter((name) => name.startsWith(last));
}
