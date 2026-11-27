// CLIENT-SAFE PRACTICE ARENA CONTENT
// NOTE: CTF flags are NEVER stored here — they live strictly on the backend in src/server/protectedData.ts.

export interface PracticalLab {
  slug: string;
  title: string;
  titleHi: string;
  category:
    | 'Linux'
    | 'Networking'
    | 'Python'
    | 'Web Security'
    | 'Cryptography'
    | 'Digital Forensics'
    | 'SOC Analysis'
    | 'Phishing Investigation'
    | 'Cyber Awareness';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationMinutes: number;
  xp: number;
  scenario: string;
  objectives: string[];
  evidenceTitle: string;
  evidenceContent: string;
  tasks: Array<{
    id: string;
    prompt: string;
    hint: string;
    expectedAnswer: string;
    placeholder: string;
  }>;
  workspaceRoute?: string;
}

export const PRACTICAL_LABS: PracticalLab[] = [
  {
    slug: 'lab-linux-permissions',
    title: 'Hardening SSH Private Key Permissions',
    titleHi: 'SSH प्राइवेट की अनुमतियाँ सुरक्षित करना',
    category: 'Linux',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'A student workstation in our fictional lab left an SSH demo key readable by all local users (-rw-r--r--). Audit and identify the required secure mode.',
    objectives: ['Interpret ls -l symbolic permissions', 'Calculate octal permission bits'],
    evidenceTitle: 'ls -l /home/student/labs/id_rsa_demo',
    evidenceContent: '-rw-r--r-- 1 student student 98 Nov 26 09:00 id_rsa_demo',
    tasks: [
      { id: 't1', prompt: 'What is the current octal permission of id_rsa_demo?', hint: 'rw- = 6, r-- = 4, r-- = 4', expectedAnswer: '644', placeholder: 'e.g., 644' },
      { id: 't2', prompt: 'What octal permission locks it to owner read/write only?', hint: 'Owner rw- (6), group --- (0), others --- (0)', expectedAnswer: '600', placeholder: 'e.g., 600' },
    ],
    workspaceRoute: '/labs/terminal',
  },
  {
    slug: 'lab-linux-authlog',
    title: 'Auth Log Brute-Force Investigation',
    titleHi: 'Auth लॉग ब्रूट-फोर्स जांच',
    category: 'Linux',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Inspect the fictional /var/log/auth.log snippet to identify the attacking source IP and targeted service.',
    objectives: ['Parse Linux SSH logs', 'Identify repeated authentication failures'],
    evidenceTitle: '/var/log/auth.log (excerpt)',
    evidenceContent: 'Nov 26 08:14:19 sim sshd[1088]: Failed password for invalid user admin from 203.0.113.45 port 44102\nNov 26 08:14:21 sim sshd[1089]: Failed password for root from 203.0.113.45 port 44105',
    tasks: [
      { id: 't1', prompt: 'Enter the documentation-range source IP launching failed logins:', hint: 'Look after "from " in the log lines.', expectedAnswer: '203.0.113.45', placeholder: 'IPv4 address' },
      { id: 't2', prompt: 'Which Linux daemon generated these log lines?', hint: 'Appears before [1088]', expectedAnswer: 'sshd', placeholder: 'daemon name' },
    ],
    workspaceRoute: '/labs/terminal',
  },
  {
    slug: 'lab-subnet-design',
    title: 'Campus VLAN Subnetting Exercise',
    titleHi: 'कैंपस VLAN सबनेटिंग अभ्यास',
    category: 'Networking',
    difficulty: 'Beginner',
    durationMinutes: 20,
    xp: 100,
    scenario: 'A college lab network uses 192.168.42.10/25. Calculate its exact network address and broadcast address.',
    objectives: ['Compute CIDR network boundaries', 'Verify usable host capacity'],
    evidenceTitle: 'Interface eth0 Configuration',
    evidenceContent: 'IPv4: 192.168.42.10\nCIDR Prefix: /25\nMask: 255.255.255.128',
    tasks: [
      { id: 't1', prompt: 'What is the Network Address of 192.168.42.10/25?', hint: 'First address in the lower /25 block (0-127).', expectedAnswer: '192.168.42.0', placeholder: 'IPv4 network' },
      { id: 't2', prompt: 'What is the Broadcast Address of 192.168.42.10/25?', hint: 'Last address in the 0-127 block.', expectedAnswer: '192.168.42.127', placeholder: 'IPv4 broadcast' },
    ],
    workspaceRoute: '/labs/networking',
  },
  {
    slug: 'lab-firewall-acl',
    title: 'Firewall ACL Rule Verification',
    titleHi: 'फ़ायरवॉल ACL नियम सत्यापन',
    category: 'Networking',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    xp: 100,
    scenario: 'Review the ordered perimeter firewall policy and determine whether TCP/4444 and TCP/443 traffic from 192.168.10.15 are allowed.',
    objectives: ['Trace top-down ACL evaluation', 'Apply implicit deny principles'],
    evidenceTitle: 'Perimeter Firewall Policy',
    evidenceContent: '1. ALLOW TCP 443 FROM 192.168.10.0/24\n2. ALLOW UDP 53 FROM 192.168.10.0/24\n3. DENY TCP 4444 FROM 0.0.0.0/0\n4. IMPLICIT DENY ANY',
    tasks: [
      { id: 't1', prompt: 'Verdict for TCP/443 from 192.168.10.15 (ALLOW or DENY):', hint: 'Matches Rule 1.', expectedAnswer: 'ALLOW', placeholder: 'ALLOW or DENY' },
      { id: 't2', prompt: 'Verdict for TCP/8080 from 192.168.10.15 (ALLOW or DENY):', hint: 'Does not match Rules 1-3, hits Rule 4.', expectedAnswer: 'DENY', placeholder: 'ALLOW or DENY' },
    ],
    workspaceRoute: '/labs/networking',
  },
  {
    slug: 'lab-dns-records',
    title: 'Inspecting SPF & DNS Security Records',
    titleHi: 'SPF और DNS सुरक्षा रिकॉर्ड जांच',
    category: 'Networking',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Analyze a fictional domain zone file to identify the mail anti-spoofing TXT policy.',
    objectives: ['Read DNS A, MX, and TXT records', 'Recognize strict SPF enforcement (-all)'],
    evidenceTitle: 'DNS Zone (cybersmart-demo.example)',
    evidenceContent: '@ IN A 192.0.2.50\n@ IN MX 10 mail.cybersmart-demo.example.\n@ IN TXT "v=spf1 ip4:192.0.2.50 -all"',
    tasks: [
      { id: 't1', prompt: 'Which DNS record type stores the SPF policy?', hint: 'Three-letter record type in line 3.', expectedAnswer: 'TXT', placeholder: 'e.g., TXT' },
      { id: 't2', prompt: 'Which mechanism at the end of the SPF record enforces strict hard-fail?', hint: 'Two tokens: hyphen + all', expectedAnswer: '-all', placeholder: 'e.g., -all' },
    ],
  },
  {
    slug: 'lab-python-log-parser',
    title: 'Automating Failed Login Counting in Python',
    titleHi: 'पायथन से फेल्ड लॉगिन काउंटिंग',
    category: 'Python',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    xp: 100,
    scenario: 'Count repeated failed logins per IP from a fictional authentication feed using Python.',
    objectives: ['Parse structured log lines', 'Identify IPs exceeding threshold'],
    evidenceTitle: 'auth_feed.txt',
    evidenceContent: 'FAIL 198.51.100.7\nFAIL 203.0.113.9\nFAIL 203.0.113.9\nFAIL 203.0.113.9\nOK 198.51.100.7',
    tasks: [
      { id: 't1', prompt: 'Which IP has 3 failed login attempts?', hint: 'Count the FAIL lines.', expectedAnswer: '203.0.113.9', placeholder: 'IP address' },
    ],
    workspaceRoute: '/labs/python',
  },
  {
    slug: 'lab-python-hash-audit',
    title: 'Python Artifact Hash Verification',
    titleHi: 'पायथन से फाइल हैश सत्यापन',
    category: 'Python',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Compare two SHA-256 digests to determine whether a release artifact was modified.',
    objectives: ['Verify cryptographic digest equality', 'Spot avalanche effect'],
    evidenceTitle: 'Release Manifest',
    evidenceContent: 'Expected: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08\nObserved: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a09',
    tasks: [
      { id: 't1', prompt: 'Is the artifact intact or tampered? (intact / tampered)', hint: 'Compare the last character of both digests.', expectedAnswer: 'tampered', placeholder: 'intact or tampered' },
    ],
    workspaceRoute: '/labs/python',
  },
  {
    slug: 'lab-web-headers',
    title: 'HTTP Security Header Audit',
    titleHi: 'HTTP सिक्योरिटी हेडर ऑडिट',
    category: 'Web Security',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Review an HTTP response from a fictional portal and identify the missing clickjacking/script-control header.',
    objectives: ['Inspect HTTP response headers', 'Recognize Content-Security-Policy and HSTS'],
    evidenceTitle: 'HTTP/1.1 200 OK',
    evidenceContent: 'Server: nginx\nX-Content-Type-Options: nosniff\nStrict-Transport-Security: max-age=31536000\n# Missing CSP header',
    tasks: [
      { id: 't1', prompt: 'What is the full header name abbreviated as CSP?', hint: 'Content-Security-...', expectedAnswer: 'Content-Security-Policy', placeholder: 'Header name' },
    ],
  },
  {
    slug: 'lab-cookie-flags',
    title: 'Hardening Session Cookies',
    titleHi: 'सेशन कुकी सुरक्षा जांच',
    category: 'Web Security',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'A staging web app emits a Set-Cookie header missing two critical flags.',
    objectives: ['Identify HttpOnly and Secure cookie attributes'],
    evidenceTitle: 'Set-Cookie Header',
    evidenceContent: 'Set-Cookie: session_id=abc123; Path=/; SameSite=Strict',
    tasks: [
      { id: 't1', prompt: 'Which flag stops JavaScript from reading session_id?', hint: 'Starts with Http...', expectedAnswer: 'HttpOnly', placeholder: 'Flag name' },
      { id: 't2', prompt: 'Which flag forces transmission only over HTTPS?', hint: 'One word: S.....', expectedAnswer: 'Secure', placeholder: 'Flag name' },
    ],
  },
  {
    slug: 'lab-idor-concept',
    title: 'Detecting Broken Access Control (IDOR)',
    titleHi: 'IDOR एक्सेस कंट्रोल कमजोरी की पहचान',
    category: 'Web Security',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    xp: 100,
    scenario: 'Inspect a fictional Express route handler and identify the missing security check.',
    objectives: ['Spot missing ownership verification', 'Understand server-side authorization'],
    evidenceTitle: 'Vulnerable Code Snippet (Read-Only)',
    evidenceContent: 'app.get("/api/invoices/:id", requireAuth, async (req, res) => {\n  const invoice = await db.findInvoiceById(req.params.id);\n  res.json(invoice); // Missing: invoice.ownerId === req.user.uid check!\n});',
    tasks: [
      { id: 't1', prompt: 'What 4-letter acronym describes accessing another user’s object by changing its ID?', hint: 'Insecure Direct Object Reference', expectedAnswer: 'IDOR', placeholder: '4-letter acronym' },
    ],
  },
  {
    slug: 'lab-web-xss-defense',
    title: 'Preventing Reflected XSS',
    titleHi: 'रिफ्लेक्टेड XSS से बचाव',
    category: 'Web Security',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Review a DOM snippet that assigns user query text directly to innerHTML.',
    objectives: ['Replace unsafe innerHTML with textContent'],
    evidenceTitle: 'Unsafe JS Snippet',
    evidenceContent: 'const query = new URLSearchParams(location.search).get("q");\ndocument.getElementById("title").innerHTML = query; // Unsafe!',
    tasks: [
      { id: 't1', prompt: 'Which safe DOM property should replace innerHTML to render plain text safely?', hint: 'textC......', expectedAnswer: 'textContent', placeholder: 'DOM property' },
    ],
  },
  {
    slug: 'lab-jwt-inspection',
    title: 'Inspecting Unverified JWT Claims',
    titleHi: 'JWT क्लेम्स की जांच',
    category: 'Cryptography',
    difficulty: 'Intermediate',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Decode a fictional Base64URL JWT payload using the local JWT Decoder tool and extract the "role" claim.',
    objectives: ['Understand JWT structure (header.payload.signature)', 'Recognize that JWT payloads are readable without a key'],
    evidenceTitle: 'Fictional Demo Token',
    evidenceContent: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyIjoiYWFyYXYiLCJyb2xlIjoic3R1ZGVudCIsImlzcyI6ImN5YmVyc21hcnQtaW5kaWEifQ.demo-signature',
    tasks: [
      { id: 't1', prompt: 'What is the value of the "role" claim inside the decoded payload?', hint: 'Paste the token into our JWT Decoder tool.', expectedAnswer: 'student', placeholder: 'role value' },
    ],
    workspaceRoute: '/tools/jwt-decoder',
  },
  {
    slug: 'lab-crypto-caesar',
    title: 'Breaking a Classic Caesar Shift',
    titleHi: 'सीज़र सिफर डिकोडिंग अभ्यास',
    category: 'Cryptography',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'A training message was shifted forward by 3 letters (Caesar cipher): "FBEHUVPDUW". Decode the plaintext.',
    objectives: ['Reverse classical substitution ciphers', 'Explain why Caesar is insecure'],
    evidenceTitle: 'Ciphertext',
    evidenceContent: 'Ciphertext: FBEHUVPDUW (Shift +3)',
    tasks: [
      { id: 't1', prompt: 'Enter the decoded 10-letter word (case-insensitive):', hint: 'Shift each letter backward by 3 (F -> C, B -> Y...).', expectedAnswer: 'CYBERSMART', placeholder: 'Decoded word' },
    ],
    workspaceRoute: '/tools/caesar-cipher',
  },
  {
    slug: 'lab-crypto-base64',
    title: 'Decoding Multi-Step Encodings',
    titleHi: 'Base64 और Hex डिकोडिंग अभ्यास',
    category: 'Cryptography',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Decode the Base64 string "SW5kaWFfU2VjdXJlXzIwMjY=" to recover the verification code.',
    objectives: ['Decode Base64 safely in-browser'],
    evidenceTitle: 'Encoded String',
    evidenceContent: 'SW5kaWFfU2VjdXJlXzIwMjY=',
    tasks: [
      { id: 't1', prompt: 'Enter the decoded plaintext string:', hint: 'Use the Base64 tool in our Cyber Tools section.', expectedAnswer: 'India_Secure_2026', placeholder: 'Plaintext' },
    ],
    workspaceRoute: '/tools/base64-tool',
  },
  {
    slug: 'lab-forensics-hash',
    title: 'Forensic Evidence Chain-of-Custody Verification',
    titleHi: 'फॉरेंसिक साक्ष्य हैश सत्यापन',
    category: 'Digital Forensics',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Verify which forensic evidence hash algorithm is recommended for modern integrity checks instead of legacy MD5.',
    objectives: ['Compare MD5 vs SHA-256 collision resistance'],
    evidenceTitle: 'Lab Evidence Policy',
    evidenceContent: 'Case #CSI-DF-01: Legacy MD5 provided only for reference; primary integrity uses 256-bit SHA-2 family.',
    tasks: [
      { id: 't1', prompt: 'Enter the recommended 256-bit SHA-2 algorithm name:', hint: 'SHA-...', expectedAnswer: 'SHA-256', placeholder: 'e.g., SHA-256' },
    ],
    workspaceRoute: '/labs/forensics',
  },
  {
    slug: 'lab-magic-bytes',
    title: 'File Signature (Magic Bytes) Identification',
    titleHi: 'फाइल मैजिक बाइट्स पहचान',
    category: 'Digital Forensics',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    xp: 100,
    scenario: 'An analyst found a file named "notes.txt" whose hex header begins with "25 50 44 46 2D 31 2E 37". Identify its true file format.',
    objectives: ['Inspect hex headers', 'Spot extension spoofing'],
    evidenceTitle: 'Hex Dump (Offset 0x00)',
    evidenceContent: '00000000: 25 50 44 46 2d 31 2e 37  0a 25 e2 e3 cf d3 0a  %PDF-1.7.%....',
    tasks: [
      { id: 't1', prompt: 'What is the true file format (3 letters)?', hint: 'Look at the ASCII column on the right.', expectedAnswer: 'PDF', placeholder: 'e.g., PDF' },
    ],
    workspaceRoute: '/labs/forensics',
  },
  {
    slug: 'lab-timeline-recon',
    title: 'Reconstructing a Persistence Timeline',
    titleHi: 'पर्सिस्टेंस टाइमलाइन विश्लेषण',
    category: 'Digital Forensics',
    difficulty: 'Advanced',
    durationMinutes: 25,
    xp: 100,
    scenario: 'Correlate three fictional timestamps to identify the exact UTC time an unauthorized cron entry was written.',
    objectives: ['Sort chronological artifacts', 'Pinpoint persistence creation'],
    evidenceTitle: 'Artifact Timeline (UTC)',
    evidenceContent: '02:10:04 UTC — SSH login from 203.0.113.88\n02:14:00 UTC — /etc/cron.d/update_cache created\n02:19:45 UTC — Outbound DNS query to c2-demo.invalid',
    tasks: [
      { id: 't1', prompt: 'Enter the HH:MM UTC time when /etc/cron.d/update_cache was created:', hint: 'Look at the second entry.', expectedAnswer: '02:14', placeholder: 'HH:MM' },
    ],
    workspaceRoute: '/labs/forensics',
  },
  {
    slug: 'lab-soc-bruteforce',
    title: 'SOC Triage: Distributed SSH Credential Stuffing',
    titleHi: 'SOC ट्राइएज: SSH ब्रूट-फोर्स अलर्ट',
    category: 'SOC Analysis',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    xp: 100,
    scenario: 'Triage SIEM Alert #SOC-101 showing 84 failed SSH logins followed by 1 successful login from 203.0.113.45.',
    objectives: ['Distinguish true-positive compromise', 'Select containment step'],
    evidenceTitle: 'SIEM Alert #SOC-101',
    evidenceContent: 'Severity: High | Src: 203.0.113.45 | Events: 84 Failed, 1 Accepted for user "intern_dev"',
    tasks: [
      { id: 't1', prompt: 'Which username was compromised after 84 failures?', hint: 'Read the Accepted user.', expectedAnswer: 'intern_dev', placeholder: 'username' },
    ],
    workspaceRoute: '/labs/soc',
  },
  {
    slug: 'lab-dns-beaconing',
    title: 'SOC Triage: Suspicious DNS Beaconing',
    titleHi: 'SOC ट्राइएज: संदिग्ध DNS बीकनिंग',
    category: 'SOC Analysis',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    xp: 100,
    scenario: 'Endpoint 192.0.2.44 queries random subdomains of "beacon-test.invalid" every 60 seconds.',
    objectives: ['Spot periodic C2 beaconing intervals', 'Identify affected endpoint IP'],
    evidenceTitle: 'DNS Query Log',
    evidenceContent: '10:01:00 192.0.2.44 -> a9f1.beacon-test.invalid\n10:02:00 192.0.2.44 -> b7c3.beacon-test.invalid\n10:03:00 192.0.2.44 -> c4d9.beacon-test.invalid',
    tasks: [
      { id: 't1', prompt: 'Enter the infected internal host IP:', hint: 'Source IP making queries.', expectedAnswer: '192.0.2.44', placeholder: 'IPv4 address' },
    ],
    workspaceRoute: '/labs/soc',
  },
  {
    slug: 'lab-phishing-upi',
    title: 'Phishing Email & UPI Scam Forensics',
    titleHi: 'फ़िशिंग ईमेल और UPI स्कैम जांच',
    category: 'Phishing Investigation',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Inspect a fictional KYC phishing email header and spot the spoofed Reply-To domain and India helpline.',
    objectives: ['Detect From vs Reply-To spoofing', 'Know India’s cyber fraud helpline'],
    evidenceTitle: 'Fictional Email Header',
    evidenceContent: 'From: alerts@secure-bank-demo.example\nReply-To: collect@kyc-urgent-scam.invalid\nSPF: fail\nBody: Share OTP and scan QR within 15 minutes.',
    tasks: [
      { id: 't1', prompt: 'Enter the spoofed Reply-To domain:', hint: 'Part after @ in Reply-To.', expectedAnswer: 'kyc-urgent-scam.invalid', placeholder: 'domain' },
      { id: 't2', prompt: 'What is India’s official 4-digit National Cyber Crime Helpline?', hint: '19..', expectedAnswer: '1930', placeholder: '4-digit number' },
    ],
    workspaceRoute: '/tools/phishing-analyzer',
  },
  {
    slug: 'lab-osint-metadata',
    title: 'OSINT Metadata Awareness Case',
    titleHi: 'OSINT मेटाडेटा जागरूकता केस',
    category: 'Cyber Awareness',
    difficulty: 'Beginner',
    durationMinutes: 15,
    xp: 100,
    scenario: 'Review fictional EXIF metadata from a public event photo to identify what privacy-sensitive fields were left embedded.',
    objectives: ['Audit EXIF fields', 'Recommend metadata stripping'],
    evidenceTitle: 'Fictional Photo EXIF Dump',
    evidenceContent: 'File: campus_meetup.jpg\nCamera: Pixel-Sim-8\nGPS City: Jaipur, Rajasthan\nAuthor: student_demo',
    tasks: [
      { id: 't1', prompt: 'Which city was leaked in the GPS metadata?', hint: 'Look at GPS City.', expectedAnswer: 'Jaipur', placeholder: 'City name' },
    ],
  },
];

export interface CtfChallengePublic {
  slug: string;
  title: string;
  category:
    | 'General Skills'
    | 'Linux'
    | 'Cryptography'
    | 'Encoding'
    | 'Digital Forensics'
    | 'Web Security Concepts'
    | 'Networking'
    | 'Fictional OSINT'
    | 'Log Analysis';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  points: number;
  description: string;
  artifactTitle: string;
  artifactContent: string;
  hint: string;
}

export const CTF_CHALLENGES: CtfChallengePublic[] = [
  { slug: 'welcome-banner', title: 'Welcome to Cybersmart Arena', category: 'General Skills', difficulty: 'Easy', points: 50, description: 'Read the welcome notice below and submit the exact CSI{...} flag format to test server-side flag verification.', artifactTitle: 'welcome.txt', artifactContent: 'Official Flag Format: CSI{...}\nStarter Flag: CSI{welcome_to_cybersmart_india}', hint: 'Copy the exact CSI{...} string from the artifact.' },
  { slug: 'base64-dispatch', title: 'Base64 Dispatch', category: 'Encoding', difficulty: 'Easy', points: 50, description: 'A student intercepted an encoded Base64 message in training. Decode it using our local Base64 tool or Linux terminal.', artifactTitle: 'dispatch.b64', artifactContent: 'Q1NJe2Jhc2U2NF9pc19lbmNvZGluZ19ub3RfZW5jcnlwdGlvbn0=', hint: 'Run base64 -d or use Tools -> Base64 Converter.' },
  { slug: 'caesar-shift-13', title: 'ROT13 Field Memo', category: 'Cryptography', difficulty: 'Easy', points: 50, description: 'Decode this classic ROT13 string to recover the flag.', artifactTitle: 'memo.rot13', artifactContent: 'PFV{ebg13_pynffvp_fhofgvghgvba}', hint: 'Use Tools -> ROT13 Converter.' },
  { slug: 'hex-beacon', title: 'Hexadecimal Beacon', category: 'Encoding', difficulty: 'Easy', points: 50, description: 'Convert these hex bytes back into ASCII text.', artifactTitle: 'beacon.hex', artifactContent: '43 53 49 7b 68 65 78 61 64 65 63 69 6d 61 6c 5f 62 79 74 65 73 5f 64 65 63 6f 64 65 64 7d', hint: 'Paste into Tools -> Hexadecimal Converter (Hex -> Text).' },
  { slug: 'hidden-dotfile', title: 'Hidden Dotfile', category: 'Linux', difficulty: 'Easy', points: 50, description: 'Open the Cybersmart Linux Simulator and inspect hidden files in /home/student to locate the flag.', artifactTitle: 'Simulator Hint', artifactContent: 'Target directory: /home/student\nFile starts with a dot (.)', hint: 'Run "ls -la" then "cat .secret_note" in the Linux Terminal.' },
  { slug: 'grep-audit-trail', title: 'Grep the Audit Trail', category: 'Log Analysis', difficulty: 'Easy', points: 50, description: 'Search /var/log/auth.log inside the Linux Simulator for the ALERT line containing a flag.', artifactTitle: 'Log Path', artifactContent: 'Path: /var/log/auth.log\nKeyword: ALERT', hint: 'Run "grep ALERT /var/log/auth.log" in the Linux Terminal.' },
  { slug: 'http-header-clue', title: 'Custom HTTP Response Header', category: 'Web Security Concepts', difficulty: 'Easy', points: 50, description: 'Developers sometimes leave diagnostic notes in HTTP headers. Inspect the fictional response below.', artifactTitle: 'response.http', artifactContent: 'HTTP/1.1 200 OK\nContent-Type: text/html\nX-Training-Flag: CSI{inspect_response_headers_always}\nX-Content-Type-Options: nosniff', hint: 'Check the X-Training-Flag header.' },
  { slug: 'robots-txt-map', title: 'Robots.txt Discovery', category: 'Web Security Concepts', difficulty: 'Easy', points: 50, description: 'Inspect this fictional robots.txt file to find the public training flag.', artifactTitle: 'robots.txt', artifactContent: 'User-agent: *\nDisallow: /internal-staging\n# Training reminder: CSI{robots_txt_is_public_metadata}', hint: 'Read the comment line in robots.txt.' },
  { slug: 'dns-txt-record', title: 'DNS TXT Inspection', category: 'Networking', difficulty: 'Easy', points: 50, description: 'Inspect the fictional DNS TXT response from dig to extract the flag.', artifactTitle: 'dig_output.txt', artifactContent: ';; ANSWER SECTION:\nlab.cybersmart.invalid. 300 IN TXT "v=spf1 -all"\nlab.cybersmart.invalid. 300 IN TXT "CSI{dns_txt_records_carry_spf_and_flags}"', hint: 'Look at the second TXT record.' },
  { slug: 'morse-sos-signal', title: 'Morse Code Signal', category: 'Encoding', difficulty: 'Easy', points: 50, description: 'Decode the Morse code inside the braces and wrap it with CSI{...} in lowercase with underscores.', artifactTitle: 'signal.morse', artifactContent: '-- --- .-. ... . / -.-. --- -.. . / -.. . -.-. --- -.. . -.. / -.-. .-.. . .- -. .-.. -.--\nFormat: CSI{word1_word2_word3_word4}', hint: 'Use Tools -> Morse Code Converter; replace spaces with underscores.' },
  { slug: 'binary-message', title: 'Eight Bits Per Byte', category: 'Encoding', difficulty: 'Easy', points: 50, description: 'Convert this 8-bit binary payload to ASCII text.', artifactTitle: 'bits.bin', artifactContent: '01000011 01010011 01001001 01111011 01100101 01101001 01100111 01101000 01110100 01011111 01100010 01101001 01110100 01110011 01011111 01101101 01100001 01101011 01100101 01011111 01101111 01101110 01100101 01011111 01100010 01111001 01110100 01100101 01111101', hint: 'Paste into Tools -> Binary Converter.' },
  { slug: 'url-encoded-query', title: 'Percent-Encoded Parameter', category: 'Encoding', difficulty: 'Easy', points: 50, description: 'Decode the URL-encoded query string below.', artifactTitle: 'query.url', artifactContent: 'CSI%7Bpercent_encoding_decoded%7D', hint: 'Use Tools -> URL Encoder/Decoder.' },
  { slug: 'jwt-payload-peek', title: 'JWT Payload Peek', category: 'Web Security Concepts', difficulty: 'Medium', points: 100, description: 'Decode the unverified JWT payload to discover why secrets must never be placed in JWT claims.', artifactTitle: 'sample.jwt', artifactContent: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdHVkZW50IiwiZmxhZyI6IkNTSXtqd3RfcGF5bG9hZHNfYXJlX2Jhc2U2NHVybF92aXNpYmxlfSJ9.sig', hint: 'Paste into Tools -> JWT Decoder.' },
  { slug: 'chmod-permission-audit', title: 'Key Permission Hardening', category: 'Linux', difficulty: 'Medium', points: 100, description: 'Identify the secure octal permission for SSH private keys and construct the flag: CSI{chmod_<MODE>_protects_private_keys}.', artifactTitle: 'ssh_policy.txt', artifactContent: 'SSH refuses keys readable by group or others.\nRequired symbolic mode: -rw-------', hint: 'rw------- equals 600.' },
  { slug: 'sha256-tamper-check', title: 'Avalanche Integrity Check', category: 'Cryptography', difficulty: 'Medium', points: 100, description: 'Complete the missing word in the integrity principle: CSI{sha256_detects_single_<WORD>_change} (smallest unit of binary data).', artifactTitle: 'integrity_note.txt', artifactContent: 'SHA-256 exhibits the avalanche effect: flipping even one single ___ completely changes the 64-hex digest.', hint: '3-letter binary unit: bit.' },
  { slug: 'auth-log-bruteforce', title: 'SSH Brute-Force Attribution', category: 'Log Analysis', difficulty: 'Medium', points: 100, description: 'Find the attacking RFC 5737 IP in /var/log/auth.log, replace dots with underscores, and submit CSI{<IP>_ssh_bruteforce}.', artifactTitle: 'auth.log reference', artifactContent: 'Check /var/log/auth.log in the Linux Simulator for repeated Failed password events.', hint: 'IP is 203.0.113.45 -> replace dots with underscores.' },
  { slug: 'subnet-broadcast-calc', title: 'Broadcast Address Calculation', category: 'Networking', difficulty: 'Medium', points: 100, description: 'Calculate the broadcast address of 192.168.42.10/25, replace dots with underscores, and submit CSI{<BROADCAST>_broadcast_addr}.', artifactTitle: 'network_spec.txt', artifactContent: 'Host IP: 192.168.42.10/25', hint: 'Use Tools -> Subnet Calculator.' },
  { slug: 'magic-bytes-png', title: 'PNG Magic Bytes', category: 'Digital Forensics', difficulty: 'Medium', points: 100, description: 'Identify the 4-byte lowercase hex signature of a PNG file and submit CSI{<8_HEX_CHARS>_is_png_file_signature}.', artifactTitle: 'evidence_header.txt', artifactContent: 'Leading bytes: 0x89, 0x50, 0x4E, 0x47', hint: 'Concatenate the 4 hex bytes in lowercase without spaces.' },
  { slug: 'cookie-flag-review', title: 'Three Cookie Defenses', category: 'Web Security Concepts', difficulty: 'Medium', points: 100, description: 'Combine the three primary session cookie security attributes in lowercase: CSI{<f1>_<f2>_<f3>_cookies} (blocks JS, HTTPS only, CSRF mitigation).', artifactTitle: 'cookie_audit.txt', artifactContent: '1. Prevents JS access\n2. Enforces HTTPS\n3. Controls cross-site sending', hint: 'httponly, secure, samesite.' },
  { slug: 'exif-gps-fictional', title: 'Fictional Observatory Photo', category: 'Fictional OSINT', difficulty: 'Medium', points: 100, description: 'Inspect the fictional EXIF record below and build CSI{<city_lowercase>_observatory_metadata_clue}.', artifactTitle: 'photo_exif.txt', artifactContent: 'Landmark: Jantar Mantar (Fictional Training Dataset)\nCity: Jaipur\nState: Rajasthan', hint: 'City is jaipur.' },
  { slug: 'layered-onion-encoding', title: 'Layered Onion Encoding', category: 'Encoding', difficulty: 'Hard', points: 200, description: 'Unwrap two layers: first decode Base64, then apply ROT13 to reveal the final flag.', artifactTitle: 'onion.txt', artifactContent: 'UEZWe3poeWd2X3lubHJlX3Vya19vNjRfZWJnMTNfZmJ5aXJxfQ==', hint: 'Decode Base64 first using Tools -> Base64, then pass the result through Tools -> ROT13.' },
  { slug: 'firewall-acl-trace', title: 'Implicit Deny Port Trace', category: 'Networking', difficulty: 'Hard', points: 200, description: 'Review the perimeter firewall policy in our Networking Lab and submit CSI{implicit_deny_blocks_port_<PORT>} for the explicitly blocked reverse-shell port.', artifactTitle: 'firewall_policy.txt', artifactContent: 'Rule 4: DENY TCP 4444 from 0.0.0.0/0 — Block suspicious reverse-shell port', hint: 'Port number is 4444.' },
  { slug: 'phishing-spf-dkim', title: 'Spoofed Header Forensics', category: 'Log Analysis', difficulty: 'Hard', points: 200, description: 'Analyze why this phishing email failed authentication: From uses bank.example while Reply-To redirects elsewhere. Submit CSI{spoofed_<header_with_underscore>_domain_detected}.', artifactTitle: 'email_headers.txt', artifactContent: 'From: support@bank.example\nReply-To: verify@scammer.invalid\nAuthentication-Results: spf=fail dkim=fail', hint: 'Header name is reply_to.' },
  { slug: 'forensic-timeline-pivot', title: 'Persistence Pivot Timestamp', category: 'Digital Forensics', difficulty: 'Hard', points: 200, description: 'From the persistence lab timeline (cron created at 02:14 UTC), format the 4-digit UTC time into CSI{cron_persistence_at_<HHMM>_utc}.', artifactTitle: 'timeline.log', artifactContent: '02:14:00 UTC — /etc/cron.d/update_cache created by root', hint: 'HHMM without colon is 0214.' },
  { slug: 'idor-api-audit', title: 'Server-Side Ownership Rule', category: 'Web Security Concepts', difficulty: 'Hard', points: 200, description: 'What check stops IDOR vulnerabilities on an API route? Submit CSI{enforce_server_side_<WORD>_check} (9 letters, starts with owner...).', artifactTitle: 'code_review.txt', artifactContent: 'Verify that the authenticated user owns the requested resource before returning it.', hint: 'Word is ownership.' },
];

export interface SocEventLog {
  timestamp: string;
  source: 'AUTH' | 'DNS' | 'FIREWALL' | 'ENDPOINT';
  srcIp: string;
  dstIp: string;
  user: string;
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  message: string;
}

export interface SocScenario {
  slug: string;
  id: string;
  title: string;
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  category: string;
  expectedClassification: 'True Positive' | 'False Positive';
  expectedSeverity: 'Low' | 'Medium' | 'High' | 'Critical';
  expectedKeywords: string[];
  summary: string;
  affectedAsset: string;
  sourceIp: string;
  logs: SocEventLog[];
}

export const SOC_SCENARIOS: SocScenario[] = [
  {
    slug: 'soc-failed-logins',
    id: 'ALT-1001',
    title: 'Multiple Failed SSH Login Attempts',
    severity: 'High',
    category: 'Brute Force / Credential Stuffing',
    expectedClassification: 'True Positive',
    expectedSeverity: 'High',
    expectedKeywords: ['block', 'password', 'ssh', '203.0.113.45', 'mfa', 'rate'],
    summary: 'SIEM detected 84 failed SSH logins followed by 1 successful login from documentation IP 203.0.113.45.',
    affectedAsset: 'linux-jumpbox-01 (192.0.2.10)',
    sourceIp: '203.0.113.45',
    logs: [
      { timestamp: '08:14:19 IST', source: 'AUTH', srcIp: '203.0.113.45', dstIp: '192.0.2.10', user: 'admin', severity: 'Medium', message: 'Failed password for invalid user admin (attempt 42)' },
      { timestamp: '08:14:25 IST', source: 'AUTH', srcIp: '203.0.113.45', dstIp: '192.0.2.10', user: 'intern_dev', severity: 'High', message: 'Accepted password for intern_dev from 203.0.113.45' },
      { timestamp: '08:15:02 IST', source: 'ENDPOINT', srcIp: '192.0.2.10', dstIp: '192.0.2.10', user: 'intern_dev', severity: 'High', message: 'Executed: cat /etc/passwd && id' },
    ],
  },
  {
    slug: 'soc-impossible-travel',
    id: 'ALT-1002',
    title: 'Suspicious Login Location (Impossible Travel)',
    severity: 'High',
    category: 'Account Takeover',
    expectedClassification: 'True Positive',
    expectedSeverity: 'High',
    expectedKeywords: ['revoke', 'session', 'reset', 'mfa', 'password'],
    summary: 'User "priya.sharma" logged in from Pune and 6 minutes later from an unfamiliar overseas VPN IP without MFA.',
    affectedAsset: 'student-sso-portal (192.0.2.25)',
    sourceIp: '198.51.100.91',
    logs: [
      { timestamp: '11:02:10 IST', source: 'AUTH', srcIp: '198.51.100.12', dstIp: '192.0.2.25', user: 'priya.sharma', severity: 'Informational', message: 'SSO login success (Pune, IN)' },
      { timestamp: '11:08:14 IST', source: 'AUTH', srcIp: '198.51.100.91', dstIp: '192.0.2.25', user: 'priya.sharma', severity: 'High', message: 'SSO login success from anonymized exit node; legacy token used' },
    ],
  },
  {
    slug: 'soc-file-modification',
    id: 'ALT-1003',
    title: 'Unusual System File Modification',
    severity: 'Medium',
    category: 'File Integrity Monitoring',
    expectedClassification: 'False Positive',
    expectedSeverity: 'Low',
    expectedKeywords: ['change', 'maintenance', 'authorized', 'ticket', 'false'],
    summary: 'FIM flagged modification to /etc/nginx/nginx.conf during an approved Saturday maintenance window (Ticket CHG-441).',
    affectedAsset: 'web-prod-02 (192.0.2.80)',
    sourceIp: '192.0.2.5',
    logs: [
      { timestamp: '02:00:05 IST', source: 'AUTH', srcIp: '192.0.2.5', dstIp: '192.0.2.80', user: 'ops_admin', severity: 'Informational', message: 'SSH key login matching scheduled ticket CHG-441' },
      { timestamp: '02:01:44 IST', source: 'ENDPOINT', srcIp: '192.0.2.80', dstIp: '192.0.2.80', user: 'ops_admin', severity: 'Medium', message: 'Modified /etc/nginx/nginx.conf (added HSTS header)' },
    ],
  },
  {
    slug: 'soc-dns-beaconing',
    id: 'ALT-1004',
    title: 'Suspicious Periodic DNS Beaconing',
    severity: 'Critical',
    category: 'Command & Control (C2)',
    expectedClassification: 'True Positive',
    expectedSeverity: 'Critical',
    expectedKeywords: ['isolate', 'dns', 'block', 'domain', 'endpoint', 'host'],
    summary: 'Workstation 192.0.2.44 issues high-entropy TXT DNS queries to beacon-test.invalid every 60 seconds.',
    affectedAsset: 'lab-pc-44 (192.0.2.44)',
    sourceIp: '192.0.2.44',
    logs: [
      { timestamp: '10:01:00 IST', source: 'DNS', srcIp: '192.0.2.44', dstIp: '192.0.2.53', user: 'labuser', severity: 'High', message: 'TXT query: a9f1c2e4.beacon-test.invalid' },
      { timestamp: '10:02:00 IST', source: 'DNS', srcIp: '192.0.2.44', dstIp: '192.0.2.53', user: 'labuser', severity: 'High', message: 'TXT query: b7c3d8a1.beacon-test.invalid' },
      { timestamp: '10:03:00 IST', source: 'DNS', srcIp: '192.0.2.44', dstIp: '192.0.2.53', user: 'labuser', severity: 'Critical', message: 'Periodic 60s DNS tunneling pattern confirmed' },
    ],
  },
  {
    slug: 'soc-phishing-email',
    id: 'ALT-1005',
    title: 'Fictional Payroll Phishing Campaign',
    severity: 'High',
    category: 'Phishing',
    expectedClassification: 'True Positive',
    expectedSeverity: 'High',
    expectedKeywords: ['quarantine', 'spf', 'block', 'password', 'sender', 'reset'],
    summary: 'Email gateway flagged SPF-fail message impersonating HR asking staff to verify bank details on a lookalike domain.',
    affectedAsset: 'mail-gw-01 (192.0.2.25)',
    sourceIp: '203.0.113.77',
    logs: [
      { timestamp: '09:40:12 IST', source: 'FIREWALL', srcIp: '203.0.113.77', dstIp: '192.0.2.25', user: 'mail-relay', severity: 'High', message: 'Inbound SMTP SPF=FAIL Reply-To=hr-verify.invalid' },
      { timestamp: '09:42:01 IST', source: 'DNS', srcIp: '192.0.2.61', dstIp: '192.0.2.53', user: 'rohan.k', severity: 'High', message: 'User workstation resolved hr-verify.invalid' },
    ],
  },
  {
    slug: 'soc-unexpected-admin',
    id: 'ALT-1006',
    title: 'Unexpected Administrator Account Creation',
    severity: 'Critical',
    category: 'Privilege Escalation',
    expectedClassification: 'True Positive',
    expectedSeverity: 'Critical',
    expectedKeywords: ['disable', 'delete', 'revoke', 'audit', 'isolate', 'account'],
    summary: 'Account "svc_backup_99" was created at 03:12 IST and added to the sudo/administrators group without a change ticket.',
    affectedAsset: 'iam-directory-01 (192.0.2.12)',
    sourceIp: '192.0.2.12',
    logs: [
      { timestamp: '03:12:04 IST', source: 'ENDPOINT', srcIp: '192.0.2.12', dstIp: '192.0.2.12', user: 'compromised_svc', severity: 'Critical', message: 'useradd -m svc_backup_99 && usermod -aG sudo svc_backup_99' },
    ],
  },
  {
    slug: 'soc-outbound-exfil',
    id: 'ALT-1007',
    title: 'Unusual Outbound Data Transfer',
    severity: 'Critical',
    category: 'Data Exfiltration',
    expectedClassification: 'True Positive',
    expectedSeverity: 'Critical',
    expectedKeywords: ['block', 'firewall', 'isolate', 'exfiltration', 'contain'],
    summary: 'Database backup server transferred 4.2 GB outbound over non-standard TCP/8443 to an uncategorized external IP.',
    affectedAsset: 'db-replica-01 (192.0.2.33)',
    sourceIp: '192.0.2.33',
    logs: [
      { timestamp: '01:22:18 IST', source: 'FIREWALL', srcIp: '192.0.2.33', dstIp: '203.0.113.200', user: 'db-service', severity: 'Critical', message: 'Outbound TCP/8443 session transferred 4.2 GB in 14 minutes' },
    ],
  },
  {
    slug: 'soc-scheduled-task',
    id: 'ALT-1008',
    title: 'Suspicious Cron Persistence Task',
    severity: 'High',
    category: 'Persistence',
    expectedClassification: 'True Positive',
    expectedSeverity: 'High',
    expectedKeywords: ['remove', 'cron', 'isolate', 'investigate', 'script'],
    summary: 'A new root cron job executing a hidden /tmp/.sync.sh script every 5 minutes was registered on app-server-03.',
    affectedAsset: 'app-server-03 (192.0.2.30)',
    sourceIp: '192.0.2.30',
    logs: [
      { timestamp: '02:14:00 IST', source: 'ENDPOINT', srcIp: '192.0.2.30', dstIp: '192.0.2.30', user: 'root', severity: 'High', message: 'Created /etc/cron.d/update_cache running /tmp/.sync.sh' },
    ],
  },
  {
    slug: 'soc-endpoint-malware',
    id: 'ALT-1009',
    title: 'Endpoint Malware Quarantine Alert',
    severity: 'High',
    category: 'Malware Detection',
    expectedClassification: 'True Positive',
    expectedSeverity: 'High',
    expectedKeywords: ['scan', 'isolate', 'quarantine', 'reimage', 'password'],
    summary: 'EDR quarantined a Trojan dropper ("invoice_viewer.exe") downloaded via a student browser session.',
    affectedAsset: 'workstation-19 (192.0.2.19)',
    sourceIp: '192.0.2.19',
    logs: [
      { timestamp: '14:05:11 IST', source: 'ENDPOINT', srcIp: '192.0.2.19', dstIp: '192.0.2.19', user: 'student_19', severity: 'High', message: 'EDR Quarantined Trojan.Generic.Demo (SHA256: e3b0c442...)' },
    ],
  },
  {
    slug: 'soc-unauthorized-access',
    id: 'ALT-1010',
    title: 'Authorized Internal Health Check Probe',
    severity: 'Low',
    category: 'Reconnaissance / Monitoring',
    expectedClassification: 'False Positive',
    expectedSeverity: 'Low',
    expectedKeywords: ['false', 'monitoring', 'authorized', 'allowlist', 'health'],
    summary: 'Internal uptime monitor 192.0.2.2 sent HTTP GET /health probes across 12 intranet services.',
    affectedAsset: 'monitoring-node (192.0.2.2)',
    sourceIp: '192.0.2.2',
    logs: [
      { timestamp: '12:00:00 IST', source: 'FIREWALL', srcIp: '192.0.2.2', dstIp: '192.0.2.80', user: 'uptime-bot', severity: 'Low', message: 'Routine GET /health (200 OK) from documented monitoring node' },
    ],
  },
];

export interface PythonExercise {
  id: string;
  number: number;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  xp: number;
  prompt: string;
  starterCode: string;
  expectedOutputContains: string;
}

export const PYTHON_EXERCISES: PythonExercise[] = [
  { id: 'py-1', number: 1, title: 'Hello Cybersmart India', difficulty: 'Beginner', xp: 30, prompt: 'Print "Hello, Cybersmart India!" to stdout.', starterCode: 'print("Hello, Cybersmart India!")\n', expectedOutputContains: 'Hello, Cybersmart India!' },
  { id: 'py-2', number: 2, title: 'Variables & Port Metadata', difficulty: 'Beginner', xp: 30, prompt: 'Create variables service = "HTTPS" and port = 443 and print "HTTPS:443".', starterCode: 'service = "HTTPS"\nport = 443\nprint(f"{service}:{port}")\n', expectedOutputContains: 'HTTPS:443' },
  { id: 'py-3', number: 3, title: 'Conditional Port Risk Check', difficulty: 'Beginner', xp: 30, prompt: 'Check if port == 23 (Telnet). If so, print "INSECURE_PORT", else print "REVIEW".', starterCode: 'port = 23\nif port == 23:\n    print("INSECURE_PORT")\nelse:\n    print("REVIEW")\n', expectedOutputContains: 'INSECURE_PORT' },
  { id: 'py-4', number: 4, title: 'Loop Through Security Ports', difficulty: 'Beginner', xp: 30, prompt: 'Loop over [22, 80, 443] and print each port.', starterCode: 'for p in [22, 80, 443]:\n    print("Port:", p)\n', expectedOutputContains: 'Port: 443' },
  { id: 'py-5', number: 5, title: 'Normalize Username String', difficulty: 'Beginner', xp: 30, prompt: 'Strip whitespace and lowercase "  Admin_India  " and print the result.', starterCode: 'raw = "  Admin_India  "\nprint(raw.strip().lower())\n', expectedOutputContains: 'admin_india' },
  { id: 'py-6', number: 6, title: 'Password Length Rule Checker', difficulty: 'Beginner', xp: 30, prompt: 'Check if len("Secure#Pass2026") >= 12 and print "STRONG".', starterCode: 'pwd = "Secure#Pass2026"\nif len(pwd) >= 12:\n    print("STRONG")\nelse:\n    print("WEAK")\n', expectedOutputContains: 'STRONG' },
  { id: 'py-7', number: 7, title: 'SHA-256 Digest Computation', difficulty: 'Intermediate', xp: 30, prompt: 'Compute and print the SHA-256 hex digest of "cybersmart".', starterCode: 'import hashlib\nprint(hashlib.sha256(b"cybersmart").hexdigest())\n', expectedOutputContains: 'f7e8' },
  { id: 'py-8', number: 8, title: 'Parse JSON Security Alert', difficulty: 'Intermediate', xp: 30, prompt: 'Parse the JSON string and print the severity value.', starterCode: 'import json\nalert = json.loads(\'{"id": "ALT-1", "severity": "CRITICAL"}\')\nprint(alert["severity"])\n', expectedOutputContains: 'CRITICAL' },
  { id: 'py-9', number: 9, title: 'Filter Failed Log Entries', difficulty: 'Intermediate', xp: 30, prompt: 'Count how many lines contain "FAILED" and print the count.', starterCode: 'logs = ["OK login", "FAILED ssh", "FAILED ssh", "OK logout"]\ncount = sum(1 for l in logs if "FAILED" in l)\nprint("Failures:", count)\n', expectedOutputContains: 'Failures: 2' },
  { id: 'py-10', number: 10, title: 'Detect Brute-Force IP Threshold', difficulty: 'Intermediate', xp: 30, prompt: 'Identify the IP appearing 3 or more times in failed_ips and print it.', starterCode: 'failed_ips = ["203.0.113.45", "198.51.100.2", "203.0.113.45", "203.0.113.45"]\nfor ip in set(failed_ips):\n    if failed_ips.count(ip) >= 3:\n        print("ALERT:", ip)\n', expectedOutputContains: '203.0.113.45' },
  { id: 'py-11', number: 11, title: 'IPv4 Octet Range Validator', difficulty: 'Intermediate', xp: 30, prompt: 'Validate that "192.168.1.10" has 4 numeric octets in 0..255 and print "VALID_IPV4".', starterCode: 'ip = "192.168.1.10"\nparts = ip.split(".")\nif len(parts) == 4 and all(p.isdigit() and 0 <= int(p) <= 255 for p in parts):\n    print("VALID_IPV4")\n', expectedOutputContains: 'VALID_IPV4' },
  { id: 'py-12', number: 12, title: 'Extract Emails with Regex', difficulty: 'Intermediate', xp: 30, prompt: 'Extract the email address from the text using re.findall.', starterCode: 'import re\ntext = "Contact soc@cybersmart.example for incident help."\nprint(re.findall(r"[\\w.-]+@[\\w.-]+", text)[0])\n', expectedOutputContains: 'soc@cybersmart.example' },
  { id: 'py-13', number: 13, title: 'Caesar Shift Encoder', difficulty: 'Advanced', xp: 30, prompt: 'Shift "ABC" by +3 to produce "DEF" and print it.', starterCode: 'text = "ABC"\nout = "".join(chr(ord(c) + 3) for c in text)\nprint(out)\n', expectedOutputContains: 'DEF' },
  { id: 'py-14', number: 14, title: 'URL Protocol Safety Check', difficulty: 'Advanced', xp: 30, prompt: 'Verify whether "https://cybersmartindia.pages.dev" starts with "https://" and print "TLS_ENABLED".', starterCode: 'url = "https://cybersmartindia.pages.dev"\nprint("TLS_ENABLED" if url.startswith("https://") else "INSECURE")\n', expectedOutputContains: 'TLS_ENABLED' },
  { id: 'py-15', number: 15, title: 'Deduplicate IOC List', difficulty: 'Advanced', xp: 30, prompt: 'Sort unique IOCs from the list and print the count of unique indicators.', starterCode: 'iocs = ["203.0.113.1", "203.0.113.2", "203.0.113.1", "198.51.100.5"]\nunique_iocs = sorted(set(iocs))\nprint("Unique IOCs:", len(unique_iocs))\n', expectedOutputContains: 'Unique IOCs: 3' },
];

export interface ForensicsCase {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  fileName: string;
  claimedType: string;
  trueType: string;
  sizeBytes: number;
  hexHeader: string;
  sha256: string;
  md5: string;
  textPreview: string;
  timeline: Array<{ time: string; event: string }>;
  question: string;
  expectedAnswer: string;
}

export const FORENSICS_CASES: ForensicsCase[] = [
  {
    id: 'df-case-1',
    title: 'Case #DF-01: Disguised Invoice Artifact',
    difficulty: 'Beginner',
    summary: 'A student downloaded "scholarship_form.pdf" from an untrusted email attachment. Inspect its magic bytes and metadata.',
    fileName: 'scholarship_form.pdf',
    claimedType: 'PDF Document',
    trueType: 'PNG Image (Extension Mismatch)',
    sizeBytes: 42180,
    hexHeader: '89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52',
    sha256: '4a7d1ed414474e4033ac29ccb8653d9b1b59f87699a2e989c6f00811e02ab104',
    md5: 'c4ca4238a0b923820dcc509a6f75849b',
    textPreview: '‰PNG....IHDR....tEXtSoftware.Fictional-Lab-Generator....',
    timeline: [
      { time: '09:12:04 IST', event: 'Attachment downloaded from untrusted link' },
      { time: '09:12:19 IST', event: 'File saved to /home/student/Downloads/scholarship_form.pdf' },
      { time: '09:14:00 IST', event: 'Forensic analyst captured read-only image & computed SHA-256' },
    ],
    question: 'Based on the leading hex bytes (89 50 4E 47), what is the real 3-letter format of this file?',
    expectedAnswer: 'PNG',
  },
  {
    id: 'df-case-2',
    title: 'Case #DF-02: Suspicious Cron Persistence Log',
    difficulty: 'Intermediate',
    summary: 'Examine the fictional server evidence extract to determine the suspicious script path scheduled by cron.',
    fileName: 'cron_snapshot.txt',
    claimedType: 'ASCII Text',
    trueType: 'ASCII Text',
    sizeBytes: 1284,
    hexHeader: '23 20 2f 65 74 63 2f 63 72 6f 6e 2e 64 2f 75 70',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    md5: 'd41d8cd98f00b204e9800998ecf8427e',
    textPreview: '# /etc/cron.d/update_cache\n*/5 * * * * root /tmp/.sync.sh\n# Added at 02:14 UTC',
    timeline: [
      { time: '02:10:04 UTC', event: 'SSH login accepted from 203.0.113.88' },
      { time: '02:14:00 UTC', event: '/etc/cron.d/update_cache modified' },
      { time: '02:15:00 UTC', event: '/tmp/.sync.sh executed by cron' },
    ],
    question: 'What hidden script path in /tmp is executed every 5 minutes?',
    expectedAnswer: '/tmp/.sync.sh',
  },
  {
    id: 'df-case-3',
    title: 'Case #DF-03: Browser Artifact & Domain Pivot',
    difficulty: 'Advanced',
    summary: 'Analyze fictional browser history and DNS cache artifacts to spot the lookalike phishing domain.',
    fileName: 'browser_history.csv',
    claimedType: 'CSV Text',
    trueType: 'CSV Text',
    sizeBytes: 2048,
    hexHeader: '74 69 6d 65 73 74 61 6d 70 2c 75 72 6c 2c 73 74',
    sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    md5: '098f6bcd4621d373cade4e832627b4f6',
    textPreview: 'timestamp,url,status\n14:01:02,https://cybersmartindia.pages.dev,200\n14:04:19,http://kyc-update-bank.invalid/login,200\n14:04:50,http://kyc-update-bank.invalid/otp,302',
    timeline: [
      { time: '14:01:02 IST', event: 'Normal browsing on cybersmartindia.pages.dev' },
      { time: '14:04:19 IST', event: 'Visited unencrypted phishing page kyc-update-bank.invalid' },
      { time: '14:04:50 IST', event: 'POST submitted to /otp endpoint' },
    ],
    question: 'Enter the phishing domain visited at 14:04:19 IST:',
    expectedAnswer: 'kyc-update-bank.invalid',
  },
];
