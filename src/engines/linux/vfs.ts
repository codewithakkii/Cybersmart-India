export interface VfsNode {
  type: 'file' | 'dir';
  name: string;
  content?: string;
  permissions: string;
  owner: string;
  group: string;
  modifiedAt: string;
  children?: Record<string, VfsNode>;
}

export interface SimulatedProcess {
  pid: number;
  user: string;
  cpu: string;
  mem: string;
  command: string;
}

export interface LinuxEnvironmentState {
  root: VfsNode;
  cwd: string;
  user: string;
  hostname: string;
  env: Record<string, string>;
  history: string[];
  processes: SimulatedProcess[];
}

const NOW = '2026-11-26T09:00:00Z';

function fileNode(name: string, content: string, permissions = '-rw-r--r--', owner = 'student', group = 'student'): VfsNode {
  return { type: 'file', name, content, permissions, owner, group, modifiedAt: NOW };
}

function dirNode(name: string, children: Record<string, VfsNode> = {}, permissions = 'drwxr-xr-x', owner = 'student', group = 'student'): VfsNode {
  return { type: 'dir', name, permissions, owner, group, modifiedAt: NOW, children };
}

export function createInitialLinuxState(): LinuxEnvironmentState {
  const root = dirNode(
    '/',
    {
      home: dirNode(
        'home',
        {
          student: dirNode('student', {
            '.bashrc': fileNode('.bashrc', '# Cybersmart India Linux Simulator Profile\nexport PATH=/usr/local/bin:/usr/bin:/bin\nexport LANG=en_IN.UTF-8\n'),
            '.secret_note': fileNode('.secret_note', 'Hidden file discovered! Mission code: LINUX-HIDDEN-42\nFlag clue: CSI{ls_la_reveals_hidden_files}\n', '-rw-------'),
            'readme.txt': fileNode(
              'readme.txt',
              'Welcome to the Cybersmart India Browser Linux Simulator!\nThis is a safe, sandboxed TypeScript simulation — not a real server shell.\nType "help" to list 55+ supported commands or open the Mission Panel on the right.\n'
            ),
            Documents: dirNode('Documents', {
              'notes.txt': fileNode('notes.txt', 'Cybersecurity Checklist:\n1. Enforce least privilege\n2. Audit auth logs daily\n3. Verify file hashes with sha256sum\n4. Keep private keys at chmod 600\n'),
              'incident_summary.txt': fileNode('incident_summary.txt', 'Fictional Incident #CSI-104\nSource IP: 203.0.113.45 (TEST-NET-3 documentation range)\nTarget Service: sshd\nAction: Rate limit and block IP\n'),
            }),
            Downloads: dirNode('Downloads', {
              'payload_sample.b64': fileNode('payload_sample.b64', 'Q1NJe2Jhc2U2NF9pc19lbmNvZGluZ19ub3RfZW5jcnlwdGlvbn0=\n'),
              'roster.csv': fileNode('roster.csv', 'name,role,city\nAarav,SOC Analyst,Bengaluru\nPriya,AppSec Engineer,Pune\nRohan,Network Admin,Hyderabad\nAnanya,Forensics Lead,Delhi\nAarav,SOC Analyst,Bengaluru\n'),
            }),
            labs: dirNode('labs', {
              'id_rsa_demo': fileNode('id_rsa_demo', '-----BEGIN FICTIONAL DEMO KEY-----\nDEMO-TRAINING-KEY-NOT-REAL\n-----END FICTIONAL DEMO KEY-----\n', '-rw-r--r--'),
              'integrity.txt': fileNode('integrity.txt', 'cybersmart-india-verified-artifact-2026\n'),
              'challenge_dir': dirNode('challenge_dir', {
                'nested': dirNode('nested', {
                  'flag.txt': fileNode('flag.txt', 'CSI{find_command_locates_nested_evidence}\n'),
                }),
              }),
            }),
          }),
        },
        'drwxr-xr-x',
        'root',
        'root'
      ),
      etc: dirNode(
        'etc',
        {
          hostname: fileNode('hostname', 'cybersmart-sim\n', '-rw-r--r--', 'root', 'root'),
          passwd: fileNode(
            'passwd',
            'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Cybersmart Student:/home/student:/bin/bash\nsoc_analyst:x:1001:1001:SOC Analyst:/home/soc_analyst:/bin/bash\nwww-data:x:33:33:Web Service:/var/www:/usr/sbin/nologin\n',
            '-rw-r--r--',
            'root',
            'root'
          ),
          hosts: fileNode('hosts', '127.0.0.1 localhost\n192.0.2.10 intranet.cybersmart.local\n198.51.100.20 siem.cybersmart.local\n', '-rw-r--r--', 'root', 'root'),
          'os-release': fileNode('os-release', 'NAME="Cybersmart Simulator Linux"\nVERSION="1.0 (Browser VFS)"\nID=cybersmart\n', '-rw-r--r--', 'root', 'root'),
        },
        'drwxr-xr-x',
        'root',
        'root'
      ),
      var: dirNode(
        'var',
        {
          log: dirNode(
            'log',
            {
              'auth.log': fileNode(
                'auth.log',
                [
                  'Nov 26 08:11:02 cybersmart-sim sshd[1042]: Accepted publickey for student from 198.51.100.14 port 51204 ssh2',
                  'Nov 26 08:14:19 cybersmart-sim sshd[1088]: Failed password for invalid user admin from 203.0.113.45 port 44102 ssh2',
                  'Nov 26 08:14:21 cybersmart-sim sshd[1089]: Failed password for invalid user admin from 203.0.113.45 port 44105 ssh2',
                  'Nov 26 08:14:23 cybersmart-sim sshd[1090]: Failed password for root from 203.0.113.45 port 44108 ssh2',
                  'Nov 26 08:14:25 cybersmart-sim sshd[1091]: Failed password for root from 203.0.113.45 port 44110 ssh2',
                  'Nov 26 08:14:27 cybersmart-sim sshd[1092]: ALERT possible_bruteforce source=203.0.113.45 flag=CSI{grep_filters_security_logs}',
                  'Nov 26 08:20:01 cybersmart-sim CRON[1120]: (root) CMD (/usr/local/bin/logrotate.sh)',
                ].join('\n') + '\n',
                '-rw-r-----',
                'root',
                'adm'
              ),
              'syslog': fileNode(
                'syslog',
                'Nov 26 08:00:01 cybersmart-sim systemd[1]: Started Cybersmart Simulation Kernel.\nNov 26 08:05:12 cybersmart-sim firewalld[412]: BLOCKED TCP 203.0.113.45 -> 192.0.2.10:4444\n',
                '-rw-r-----',
                'root',
                'adm'
              ),
            },
            'drwxr-xr-x',
            'root',
            'root'
          ),
        },
        'drwxr-xr-x',
        'root',
        'root'
      ),
      tmp: dirNode(
        'tmp',
        {
          'session.tmp': fileNode('session.tmp', 'temporary workspace file\n'),
        },
        'drwxrwxrwt',
        'root',
        'root'
      ),
      usr: dirNode(
        'usr',
        {
          bin: dirNode(
            'bin',
            {
              ls: fileNode('ls', '# simulated binary', '-rwxr-xr-x', 'root', 'root'),
              grep: fileNode('grep', '# simulated binary', '-rwxr-xr-x', 'root', 'root'),
              python3: fileNode('python3', '# simulated binary', '-rwxr-xr-x', 'root', 'root'),
              sha256sum: fileNode('sha256sum', '# simulated binary', '-rwxr-xr-x', 'root', 'root'),
            },
            'drwxr-xr-x',
            'root',
            'root'
          ),
        },
        'drwxr-xr-x',
        'root',
        'root'
      ),
    },
    'drwxr-xr-x',
    'root',
    'root'
  );

  return {
    root,
    cwd: '/home/student',
    user: 'student',
    hostname: 'cybersmart-sim',
    env: {
      USER: 'student',
      HOME: '/home/student',
      SHELL: '/bin/bash',
      PATH: '/usr/local/bin:/usr/bin:/bin',
      LANG: 'en_IN.UTF-8',
      PLATFORM: 'Cybersmart-India-Simulator',
    },
    history: [],
    processes: [
      { pid: 1, user: 'root', cpu: '0.0', mem: '0.4', command: '/sbin/init (simulated)' },
      { pid: 412, user: 'root', cpu: '0.2', mem: '1.1', command: '/usr/sbin/firewalld' },
      { pid: 618, user: 'root', cpu: '0.1', mem: '0.8', command: '/usr/sbin/sshd -D' },
      { pid: 1024, user: 'student', cpu: '0.3', mem: '0.6', command: '/bin/bash' },
      { pid: 1337, user: 'student', cpu: '1.4', mem: '1.2', command: 'python3 /home/student/labs/monitor.py' },
    ],
  };
}

export function resolvePath(cwd: string, target: string, home = '/home/student'): string {
  if (!target || target === '~') return home;
  let pathStr = target.startsWith('~/') ? `${home}/${target.slice(2)}` : target;
  if (!pathStr.startsWith('/')) {
    pathStr = cwd === '/' ? `/${pathStr}` : `${cwd}/${pathStr}`;
  }
  const parts = pathStr.split('/').filter(Boolean);
  const stack: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

export function getNodeAtPath(root: VfsNode, absPath: string): VfsNode | null {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let current: VfsNode = root;
  for (const part of parts) {
    if (current.type !== 'dir' || !current.children || !current.children[part]) {
      return null;
    }
    current = current.children[part];
  }
  return current;
}

export function getParentAndName(absPath: string): { parentPath: string; name: string } {
  const clean = absPath.replace(/\/+$/, '') || '/';
  if (clean === '/') return { parentPath: '/', name: '' };
  const idx = clean.lastIndexOf('/');
  const parentPath = idx <= 0 ? '/' : clean.slice(0, idx);
  const name = clean.slice(idx + 1);
  return { parentPath, name };
}

export function cloneState(state: LinuxEnvironmentState): LinuxEnvironmentState {
  return JSON.parse(JSON.stringify(state)) as LinuxEnvironmentState;
}

export function listAllPaths(root: VfsNode, prefix = ''): string[] {
  const results: string[] = [];
  if (root.type === 'dir' && root.children) {
    for (const [name, child] of Object.entries(root.children)) {
      const full = prefix === '/' || prefix === '' ? `/${name}` : `${prefix}/${name}`;
      results.push(full);
      if (child.type === 'dir') {
        results.push(...listAllPaths(child, full));
      }
    }
  }
  return results;
}

// IndexedDB local persistence for Linux VFS
const IDB_NAME = 'cybersmart_linux_vfs_v1';
const IDB_STORE = 'state';

export async function saveLinuxStateToIndexedDB(state: LinuxEnvironmentState): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(state, 'current');
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadLinuxStateFromIndexedDB(): Promise<LinuxEnvironmentState | null> {
  if (typeof indexedDB === 'undefined') return null;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, 'readonly');
        const getReq = tx.objectStore(IDB_STORE).get('current');
        getReq.onsuccess = () => resolve((getReq.result as LinuxEnvironmentState) || null);
        getReq.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}
