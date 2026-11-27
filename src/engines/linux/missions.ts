import { getNodeAtPath, LinuxEnvironmentState } from './vfs';

export interface LinuxMission {
  id: string;
  number: number;
  title: string;
  titleHi: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  xp: number;
  objective: string;
  objectiveHi: string;
  hint: string;
  check: (state: LinuxEnvironmentState, lastCommand: string, lastOutput: string) => boolean;
}

export const LINUX_MISSIONS: LinuxMission[] = [
  {
    id: 'linux-m1',
    number: 1,
    title: 'Identify Your Identity & Directory',
    titleHi: 'अपनी पहचान और डायरेक्टरी जानें',
    difficulty: 'Beginner',
    xp: 50,
    objective: 'Run "pwd" to verify your current working directory in the simulator.',
    objectiveHi: 'सिम्युलेटर में अपनी वर्तमान डायरेक्टरी देखने के लिए "pwd" चलाएं।',
    hint: 'Type pwd and press Enter.',
    check: (_s, cmd, out) => cmd.trim().startsWith('pwd') && out.includes('/home/student'),
  },
  {
    id: 'linux-m2',
    number: 2,
    title: 'Reveal Hidden Dotfiles',
    titleHi: 'छुपी हुई डॉटफाइल्स खोजें',
    difficulty: 'Beginner',
    xp: 50,
    objective: 'List all files including hidden files in /home/student using "ls -la".',
    objectiveHi: '/home/student में छुपी हुई फाइलों को देखने के लिए "ls -la" चलाएं।',
    hint: 'Use ls -a or ls -la in /home/student.',
    check: (_s, cmd, out) => cmd.includes('ls') && out.includes('.secret_note'),
  },
  {
    id: 'linux-m3',
    number: 3,
    title: 'Read the Hidden Secret Note',
    titleHi: 'छुपा हुआ सीक्रेट नोट पढ़ें',
    difficulty: 'Beginner',
    xp: 50,
    objective: 'Read the contents of "/home/student/.secret_note" using cat.',
    objectiveHi: 'cat कमांड का उपयोग करके "/home/student/.secret_note" की सामग्री पढ़ें।',
    hint: 'Run: cat .secret_note',
    check: (_s, _cmd, out) => out.includes('LINUX-HIDDEN-42'),
  },
  {
    id: 'linux-m4',
    number: 4,
    title: 'Create a Security Workspace',
    titleHi: 'सिक्योरिटी वर्कस्पेस बनाएं',
    difficulty: 'Beginner',
    xp: 50,
    objective: 'Create a new directory at /home/student/audit.',
    objectiveHi: '/home/student/audit पर एक नई डायरेक्टरी बनाएं।',
    hint: 'Run: mkdir /home/student/audit',
    check: (state) => {
      const node = getNodeAtPath(state.root, '/home/student/audit');
      return Boolean(node && node.type === 'dir');
    },
  },
  {
    id: 'linux-m5',
    number: 5,
    title: 'Write a Security Note via Redirection',
    titleHi: 'रीडायरेक्शन से फाइल बनाएं',
    difficulty: 'Beginner',
    xp: 50,
    objective: 'Create "/home/student/audit/status.txt" containing the word "secured".',
    objectiveHi: '"secured" शब्द के साथ "/home/student/audit/status.txt" फाइल बनाएं।',
    hint: 'Run: echo secured > /home/student/audit/status.txt',
    check: (state) => {
      const node = getNodeAtPath(state.root, '/home/student/audit/status.txt');
      return Boolean(node && node.type === 'file' && (node.content || '').toLowerCase().includes('secured'));
    },
  },
  {
    id: 'linux-m6',
    number: 6,
    title: 'Hunt Brute-Force Logs with grep',
    titleHi: 'grep से ब्रूट-फोर्स लॉग खोजें',
    difficulty: 'Beginner',
    xp: 50,
    objective: 'Search /var/log/auth.log for "Failed password" entries using grep.',
    objectiveHi: 'grep की मदद से /var/log/auth.log में "Failed password" प्रविष्टियाँ खोजें।',
    hint: 'Run: grep "Failed password" /var/log/auth.log',
    check: (_s, cmd, out) => cmd.includes('grep') && out.includes('203.0.113.45'),
  },
  {
    id: 'linux-m7',
    number: 7,
    title: 'Lock Down Private Key Permissions',
    titleHi: 'प्राइवेट की की अनुमतियाँ सुरक्षित करें',
    difficulty: 'Intermediate',
    xp: 50,
    objective: 'Change permissions on "/home/student/labs/id_rsa_demo" to 600 (-rw-------).',
    objectiveHi: '"/home/student/labs/id_rsa_demo" की अनुमति 600 (-rw-------) पर सेट करें।',
    hint: 'Run: chmod 600 /home/student/labs/id_rsa_demo',
    check: (state) => {
      const node = getNodeAtPath(state.root, '/home/student/labs/id_rsa_demo');
      return Boolean(node && node.permissions === '-rw-------');
    },
  },
  {
    id: 'linux-m8',
    number: 8,
    title: 'Locate Nested Evidence with find',
    titleHi: 'find से छुपी हुई फाइल खोजें',
    difficulty: 'Intermediate',
    xp: 50,
    objective: 'Use "find" inside /home/student/labs to locate "flag.txt".',
    objectiveHi: '/home/student/labs में "flag.txt" खोजने के लिए "find" चलाएं।',
    hint: 'Run: find /home/student/labs -name flag.txt',
    check: (_s, cmd, out) => cmd.includes('find') && out.includes('challenge_dir/nested/flag.txt'),
  },
  {
    id: 'linux-m9',
    number: 9,
    title: 'Decode a Base64 Payload',
    titleHi: 'Base64 पेलोड डिकोड करें',
    difficulty: 'Intermediate',
    xp: 50,
    objective: 'Decode "/home/student/Downloads/payload_sample.b64" using base64 -d.',
    objectiveHi: 'base64 -d का उपयोग करके "/home/student/Downloads/payload_sample.b64" डिकोड करें।',
    hint: 'Run: base64 -d /home/student/Downloads/payload_sample.b64',
    check: (_s, cmd, out) => cmd.includes('base64') && out.includes('CSI{base64_is_encoding_not_encryption}'),
  },
  {
    id: 'linux-m10',
    number: 10,
    title: 'Verify File Integrity with SHA-256',
    titleHi: 'SHA-256 से फाइल की अखंडता जांचें',
    difficulty: 'Intermediate',
    xp: 50,
    objective: 'Compute the SHA-256 hash of "/home/student/labs/integrity.txt".',
    objectiveHi: '"/home/student/labs/integrity.txt" का SHA-256 हैश निकालें।',
    hint: 'Run: sha256sum /home/student/labs/integrity.txt',
    check: (_s, cmd, out) => cmd.includes('sha256sum') && out.includes('integrity.txt') && /[0-9a-f]{64}/.test(out),
  },
  {
    id: 'linux-m11',
    number: 11,
    title: 'Inspect System Users in /etc/passwd',
    titleHi: '/etc/passwd में सिस्टम यूजर्स देखें',
    difficulty: 'Intermediate',
    xp: 50,
    objective: 'Extract only usernames from /etc/passwd using "cut -d: -f1 /etc/passwd".',
    objectiveHi: '"cut -d: -f1 /etc/passwd" चलाकर केवल यूज़रनेम निकालें।',
    hint: 'Run: cut -d: -f1 /etc/passwd',
    check: (_s, cmd, out) => cmd.includes('cut') && out.includes('soc_analyst') && !out.includes('/bin/bash'),
  },
  {
    id: 'linux-m12',
    number: 12,
    title: 'Deduplicate CSV Data with Pipes',
    titleHi: 'पाइप से डुप्लीकेट पंक्तियाँ हटाएं',
    difficulty: 'Intermediate',
    xp: 50,
    objective: 'Pipe /home/student/Downloads/roster.csv through "sort" and "uniq".',
    objectiveHi: '/home/student/Downloads/roster.csv को "sort | uniq" से पाइप करें।',
    hint: 'Run: cat /home/student/Downloads/roster.csv | sort | uniq',
    check: (_s, cmd, out) => cmd.includes('|') && cmd.includes('uniq') && out.includes('Aarav'),
  },
  {
    id: 'linux-m13',
    number: 13,
    title: 'Count Alert Lines in auth.log',
    titleHi: 'auth.log में अलर्ट लाइन गिनें',
    difficulty: 'Advanced',
    xp: 50,
    objective: 'Use grep and wc -l in a pipeline to count lines matching "203.0.113.45" in /var/log/auth.log.',
    objectiveHi: '/var/log/auth.log में "203.0.113.45" वाली लाइनों को grep और wc -l से गिनें।',
    hint: 'Run: grep 203.0.113.45 /var/log/auth.log | wc -l',
    check: (_s, cmd, out) => cmd.includes('grep') && cmd.includes('wc') && out.trim() === '5',
  },
  {
    id: 'linux-m14',
    number: 14,
    title: 'Inspect File Metadata with stat',
    titleHi: 'stat से फाइल मेटाडेटा जांचें',
    difficulty: 'Advanced',
    xp: 50,
    objective: 'Inspect owner and permissions of "/var/log/auth.log" using "stat".',
    objectiveHi: '"stat" का उपयोग करके "/var/log/auth.log" का मालिक और अनुमतियाँ देखें।',
    hint: 'Run: stat /var/log/auth.log',
    check: (_s, cmd, out) => cmd.includes('stat') && out.includes('Uid: (root)'),
  },
  {
    id: 'linux-m15',
    number: 15,
    title: 'Terminate a Simulated Process',
    titleHi: 'सिम्युलेटेड प्रोसेस को बंद करें',
    difficulty: 'Advanced',
    xp: 50,
    objective: 'Find the python3 monitor process using "ps" and stop it with "kill 1337".',
    objectiveHi: '"ps" से python3 प्रोसेस खोजें और "kill 1337" से उसे बंद करें।',
    hint: 'Run: kill 1337',
    check: (state) => !state.processes.some((p) => p.pid === 1337),
  },
];
