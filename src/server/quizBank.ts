// SERVER-ONLY QUIZ BANK (Never import into client components!)
// Answers and explanations are withheld until POST /api/quizzes/submit.

export interface ServerQuizQuestion {
  id: string;
  topic: string;
  courseSlug?: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  questionHi?: string;
  options: string[];
  correct: string[];
  explanation: string;
}

const CORE_QUESTIONS: ServerQuizQuestion[] = [
  // Cybersecurity Fundamentals
  { id: 'q-cf-1', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'Which pillar of the CIA Triad ensures data has not been altered in transit or storage?', questionHi: 'CIA ट्रायड का कौन सा स्तंभ सुनिश्चित करता है कि डेटा में अनधिकृत बदलाव नहीं हुआ है?', options: ['Integrity', 'Availability', 'Confidentiality', 'Portability'], correct: ['Integrity'], explanation: 'Integrity guarantees data accuracy and detects unauthorized modification (e.g., via SHA-256).' },
  { id: 'q-cf-2', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'What is the primary distinction between Authentication and Authorization?', questionHi: 'ऑथेंटिकेशन और ऑथराइजेशन में मुख्य अंतर क्या है?', options: ['Authentication verifies identity; Authorization checks permissions', 'Authentication encrypts files; Authorization deletes logs', 'They are identical terms', 'Authorization happens before identity verification'], correct: ['Authentication verifies identity; Authorization checks permissions'], explanation: 'AuthN confirms who you are; AuthZ enforces what actions your role can perform.' },
  { id: 'q-cf-3', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'Which control provides the strongest recovery guarantee against ransomware?', questionHi: 'रैंसमवेयर हमले से सुरक्षित रिकवरी के लिए सबसे विश्वसनीय उपाय क्या है?', options: ['Tested, offline immutable backups', 'Paying the attacker quickly', 'Encoding files with Base64', 'Hiding file extensions'], correct: ['Tested, offline immutable backups'], explanation: 'Offline verified backups let defenders restore systems cleanly without paying ransom.' },
  { id: 'q-cf-4', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'Which MFA factor is "something you have"?', options: ['FIDO2 hardware security key or TOTP app', 'A memorized passphrase', 'Your fingerprint', 'Your birth city'], correct: ['FIDO2 hardware security key or TOTP app'], explanation: 'Possession factors include physical security keys or authenticator devices.' },
  { id: 'q-cf-5', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'What is the Principle of Least Privilege?', options: ['Granting only the minimum permissions needed to perform a task', 'Giving every developer admin access for speed', 'Disabling password policies for trusted staff', 'Running web apps as root'], correct: ['Granting only the minimum permissions needed to perform a task'], explanation: 'Least privilege minimizes the blast radius if an account or process is compromised.' },
  { id: 'q-cf-6', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Intermediate', question: 'In the NIST Incident Response lifecycle, isolating an infected host from the VLAN occurs during:', options: ['Containment', 'Preparation', 'Lessons Learned', 'Procurement'], correct: ['Containment'], explanation: 'Containment stops lateral movement while preserving forensic artifacts.' },
  { id: 'q-cf-7', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'Which Indian statute addresses unauthorized computer access under Sections 43 and 66?', options: ['Information Technology Act, 2000', 'Companies Act, 1956', 'Motor Vehicles Act', 'Copyright Act, 1957'], correct: ['Information Technology Act, 2000'], explanation: 'India’s IT Act, 2000 defines legal penalties for unauthorized access and cyber offenses.' },
  { id: 'q-cf-8', topic: 'Cybersecurity Fundamentals', courseSlug: 'cybersecurity-fundamentals', difficulty: 'Beginner', question: 'A weakness in software or configuration that can be exploited is formally called a:', options: ['Vulnerability', 'Threat actor', 'Control', 'Checksum'], correct: ['Vulnerability'], explanation: 'A vulnerability is an exploitable weakness; threats exploit vulnerabilities to create risk.' },

  // Linux Fundamentals
  { id: 'q-lx-1', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Beginner', question: 'Which command displays hidden files starting with a dot (.) in a Linux directory?', questionHi: 'लिनक्स में डॉट (.) से शुरू होने वाली छुपी हुई फाइलों को देखने के लिए कौन सा कमांड उपयोग होता है?', options: ['ls -la', 'pwd -a', 'cat -h', 'whoami -l'], correct: ['ls -la'], explanation: 'The -a flag tells ls to include hidden dotfiles.' },
  { id: 'q-lx-2', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Beginner', question: 'Which octal permission restricts a private SSH key to owner read/write only (-rw-------)?', questionHi: 'SSH प्राइवेट की को केवल ओनर रीड/राइट (-rw-------) करने के लिए कौन सा chmod मोड सही है?', options: ['600', '777', '644', '755'], correct: ['600'], explanation: '6 = rw- for owner; 0 for group; 0 for others.' },
  { id: 'q-lx-3', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Beginner', question: 'Where are authentication logs like auth.log stored on standard Linux systems?', options: ['/var/log', '/usr/bin', '/home/root/bin', '/mnt'], correct: ['/var/log'], explanation: 'System and daemon logs live under /var/log.' },
  { id: 'q-lx-4', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Beginner', question: 'What does the pipe operator "|" do in a Linux shell?', options: ['Passes stdout of the left command as stdin to the right command', 'Deletes the previous file', 'Runs commands as root', 'Encrypts terminal output'], correct: ['Passes stdout of the left command as stdin to the right command'], explanation: 'Pipes chain small focused utilities like grep | sort | uniq.' },
  { id: 'q-lx-5', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Intermediate', question: 'Which file holds salted user password hashes and is readable only by root?', options: ['/etc/shadow', '/etc/passwd', '/etc/hosts', '/etc/hostname'], correct: ['/etc/shadow'], explanation: '/etc/shadow protects password hashes from standard users.' },
  { id: 'q-lx-6', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Beginner', question: 'How does ">>" differ from ">" in output redirection?', options: ['">>" appends to a file; ">" overwrites it', '">>" deletes the file', '">" appends only errors', 'There is no difference'], correct: ['">>" appends to a file; ">" overwrites it'], explanation: 'Double >> safely appends output without erasing existing contents.' },
  { id: 'q-lx-7', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Intermediate', question: 'Which command extracts the first colon-delimited field (username) from /etc/passwd?', options: ['cut -d: -f1 /etc/passwd', 'chmod -f1 /etc/passwd', 'wc -l /etc/passwd', 'rmdir /etc/passwd'], correct: ['cut -d: -f1 /etc/passwd'], explanation: 'cut -d: sets ":" as delimiter and -f1 selects the first field.' },
  { id: 'q-lx-8', topic: 'Linux', courseSlug: 'linux-fundamentals', difficulty: 'Beginner', question: 'Which command lists currently running processes with their PIDs?', options: ['ps', 'df', 'du', 'cal'], correct: ['ps'], explanation: 'ps displays a snapshot of active processes.' },

  // Computer Networking
  { id: 'q-net-1', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Beginner', question: 'How many usable host IPv4 addresses exist in a /24 subnet?', questionHi: '/24 सबनेट में कितने उपयोग योग्य (usable) IPv4 होस्ट एड्रेस होते हैं?', options: ['254', '256', '126', '510'], correct: ['254'], explanation: '2^8 = 256 addresses minus network and broadcast addresses = 254 usable hosts.' },
  { id: 'q-net-2', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Beginner', question: 'Which OSI layer is responsible for IP routing between different networks?', options: ['Layer 3 (Network)', 'Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 5 (Session)'], correct: ['Layer 3 (Network)'], explanation: 'Routers forward packets using Layer 3 IP addresses.' },
  { id: 'q-net-3', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Beginner', question: 'Which protocol establishes a stateful connection via SYN, SYN-ACK, ACK?', options: ['TCP', 'UDP', 'ICMP', 'DNS'], correct: ['TCP'], explanation: 'TCP’s three-way handshake guarantees synchronized reliable delivery.' },
  { id: 'q-net-4', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Beginner', question: 'Which default TCP port is used by HTTPS?', options: ['443', '22', '53', '3389'], correct: ['443'], explanation: 'HTTPS runs HTTP over TLS on TCP port 443.' },
  { id: 'q-net-5', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Intermediate', question: 'What is the broadcast address of 192.168.42.10/25?', options: ['192.168.42.127', '192.168.42.255', '192.168.42.63', '192.168.42.0'], correct: ['192.168.42.127'], explanation: '/25 splits a /24 into 0–127 and 128–255; broadcast for .10 is .127.' },
  { id: 'q-net-6', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Beginner', question: 'Which range is an RFC 1918 private IPv4 address block?', options: ['192.168.0.0/16', '8.8.8.0/24', '1.1.1.0/24', '203.0.113.0/24'], correct: ['192.168.0.0/16'], explanation: '10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16 are RFC 1918 private ranges.' },
  { id: 'q-net-7', topic: 'Networking', courseSlug: 'computer-networking', difficulty: 'Intermediate', question: 'How are rules evaluated in a standard perimeter firewall ACL?', options: ['Top-to-bottom (first match wins) with implicit deny at the end', 'Random order', 'Bottom-to-top allowing everything by default', 'Alphabetically by description'], correct: ['Top-to-bottom (first match wins) with implicit deny at the end'], explanation: 'ACLs match sequentially and drop unmatched packets via implicit deny.' },

  // Python for Cybersecurity
  { id: 'q-py-1', topic: 'Python', courseSlug: 'python-for-cybersecurity', difficulty: 'Beginner', question: 'Why must developers use json.loads() instead of eval() on untrusted JSON input?', options: ['eval() can execute arbitrary malicious code', 'json.loads() is slower', 'eval() only reads integers', 'json.loads() encrypts strings'], correct: ['eval() can execute arbitrary malicious code'], explanation: 'eval() executes arbitrary Python expressions and causes code execution vulnerabilities.' },
  { id: 'q-py-2', topic: 'Python', courseSlug: 'python-for-cybersecurity', difficulty: 'Beginner', question: 'Which Python standard module generates cryptographically secure tokens?', options: ['secrets', 'random', 'math', 'time'], correct: ['secrets'], explanation: 'The secrets module uses OS CSPRNG; the random module is predictable and insecure for tokens.' },
  { id: 'q-py-3', topic: 'Python', courseSlug: 'python-for-cybersecurity', difficulty: 'Beginner', question: 'Which standard library module computes SHA-256 digests in Python?', options: ['hashlib', 'urllib', 'csv', 'datetime'], correct: ['hashlib'], explanation: 'hashlib provides sha256(), sha512(), and blake2b().' },
  { id: 'q-py-4', topic: 'Python', courseSlug: 'python-for-cybersecurity', difficulty: 'Intermediate', question: 'How do you prevent shell command injection when using Python subprocess?', options: ['Pass command and arguments as a list with shell=False', 'Concatenate user input into a string with shell=True', 'Use os.system() directly', 'Base64-encode the shell string'], correct: ['Pass command and arguments as a list with shell=False'], explanation: 'Avoiding shell=True prevents shell metacharacters from executing unintended commands.' },

  // Web Security
  { id: 'q-web-1', topic: 'Web Security', courseSlug: 'web-application-security', difficulty: 'Beginner', question: 'What is the primary defense against SQL Injection?', questionHi: 'SQL इंजेक्शन से बचाव का सबसे प्रभावी तरीका क्या है?', options: ['Parameterized queries / prepared statements', 'Minifying JavaScript', 'Using HTTP instead of HTTPS', 'Hiding form fields'], correct: ['Parameterized queries / prepared statements'], explanation: 'Parameterized queries strictly separate SQL syntax from user-supplied data.' },
  { id: 'q-web-2', topic: 'Web Security', courseSlug: 'web-application-security', difficulty: 'Beginner', question: 'Which cookie flag prevents client-side JavaScript from reading a session cookie?', options: ['HttpOnly', 'Expires', 'Path', 'Max-Age'], correct: ['HttpOnly'], explanation: 'HttpOnly blocks access via document.cookie.' },
  { id: 'q-web-3', topic: 'Web Security', courseSlug: 'web-application-security', difficulty: 'Intermediate', question: 'An API returns another user’s invoice when you change ?id=101 to ?id=102. Which vulnerability is this?', options: ['IDOR (Broken Access Control)', 'DNS Spoofing', 'Buffer Overflow', 'ARP Poisoning'], correct: ['IDOR (Broken Access Control)'], explanation: 'The server failed to verify that the authenticated user owns invoice 102.' },
  { id: 'q-web-4', topic: 'Web Security', courseSlug: 'web-application-security', difficulty: 'Intermediate', question: 'Which HTTP response header restricts which script origins may execute in a browser to mitigate XSS?', options: ['Content-Security-Policy', 'Accept-Language', 'ETag', 'Server'], correct: ['Content-Security-Policy'], explanation: 'CSP restricts allowed script, frame, and fetch sources.' },
  { id: 'q-web-5', topic: 'Web Security', courseSlug: 'web-application-security', difficulty: 'Intermediate', question: 'Why is Base64-decoding a JWT payload NOT authentication verification?', options: ['Anyone can decode or forge an unsigned payload; the server must verify the cryptographic signature', 'JWT payloads are encrypted with AES by default', 'Browsers automatically verify every JWT secret', 'JWTs never expire'], correct: ['Anyone can decode or forge an unsigned payload; the server must verify the cryptographic signature'], explanation: 'Only server-side signature validation guarantees a JWT was not tampered with.' },

  // Cryptography & Forensics
  { id: 'q-cry-1', topic: 'Cryptography', courseSlug: 'cryptography-fundamentals', difficulty: 'Beginner', question: 'Why is Base64 NOT encryption?', options: ['It uses no secret key and anyone can reverse it immediately', 'It uses 256-bit keys', 'It is irreversible', 'It only works on PDFs'], correct: ['It uses no secret key and anyone can reverse it immediately'], explanation: 'Base64 is a public data encoding format providing zero confidentiality.' },
  { id: 'q-cry-2', topic: 'Cryptography', courseSlug: 'cryptography-fundamentals', difficulty: 'Intermediate', question: 'Why is MD5 unsuitable for modern security integrity or password storage?', options: ['MD5 is vulnerable to fast collision attacks and brute-force cracking', 'MD5 produces hashes too long for databases', 'MD5 requires paid licenses', 'MD5 only hashes uppercase letters'], correct: ['MD5 is vulnerable to fast collision attacks and brute-force cracking'], explanation: 'Practical MD5 collisions exist; use SHA-256 for integrity and Argon2/scrypt/bcrypt for passwords.' },
  { id: 'q-df-1', topic: 'Digital Forensics', courseSlug: 'digital-forensics', difficulty: 'Beginner', question: 'A file named "report.pdf" starts with hex bytes "89 50 4E 47". What is its actual file type?', options: ['PNG Image', 'PDF Document', 'ZIP Archive', 'Plain ASCII text'], correct: ['PNG Image'], explanation: '89 50 4E 47 is the PNG file signature (magic bytes).' },
  { id: 'q-df-2', topic: 'Digital Forensics', courseSlug: 'digital-forensics', difficulty: 'Beginner', question: 'Why do forensic investigators document Chain of Custody?', options: ['To prove chronologically that evidence was handled lawfully and never tampered with', 'To speed up CPU clock rates', 'To compress disk images', 'To replace firewalls'], correct: ['To prove chronologically that evidence was handled lawfully and never tampered with'], explanation: 'Chain of Custody establishes legal and technical integrity of digital evidence.' },

  // SOC & India Cyber Awareness
  { id: 'q-soc-1', topic: 'SOC Analyst', courseSlug: 'soc-analyst-training', difficulty: 'Beginner', question: 'An alert triggered by an authorized scheduled IT maintenance task is classified as:', options: ['False Positive', 'Critical Zero-Day', 'Data Exfiltration', 'False Negative'], correct: ['False Positive'], explanation: 'Benign authorized activity triggering an alert rule is a false positive.' },
  { id: 'q-soc-2', topic: 'SOC Analyst', courseSlug: 'soc-analyst-training', difficulty: 'Intermediate', question: 'A host queries random high-entropy subdomains of an external domain every 60 seconds. What does this strongly indicate?', options: ['Potential DNS C2 beaconing / tunneling', 'Normal printer driver update', 'Valid ARP reply', 'Healthy TLS certificate renewal'], correct: ['Potential DNS C2 beaconing / tunneling'], explanation: 'Regular periodic intervals with random subdomains are classic DNS C2 indicators.' },
  { id: 'q-ca-1', topic: 'Cyber Awareness', courseSlug: 'cyber-awareness-india', difficulty: 'Beginner', question: 'What is India’s official National Cyber Crime Helpline number for financial cyber fraud?', questionHi: 'वित्तीय साइबर धोखाधड़ी की रिपोर्ट करने के लिए भारत का आधिकारिक राष्ट्रीय हेल्पलाइन नंबर क्या है?', options: ['1930', '1000', '139', '104'], correct: ['1930'], explanation: 'Call 1930 immediately and file a complaint on cybercrime.gov.in.' },
  { id: 'q-ca-2', topic: 'Cyber Awareness', courseSlug: 'cyber-awareness-india', difficulty: 'Beginner', question: 'Do you ever need to enter your UPI PIN or scan a QR code to RECEIVE money?', questionHi: 'क्या पैसे प्राप्त (RECEIVE) करने के लिए कभी UPI PIN डालना या QR कोड स्कैन करना पड़ता है?', options: ['No — entering your UPI PIN only authorizes outgoing payments', 'Yes, for amounts above ₹1,000', 'Yes, when receiving refunds', 'Only on weekends'], correct: ['No — entering your UPI PIN only authorizes outgoing payments'], explanation: 'Receiving money never requires your UPI PIN or scanning a payment QR.' },
  { id: 'q-eh-1', topic: 'Ethical Hacking', courseSlug: 'ethical-hacking-fundamentals', difficulty: 'Beginner', question: 'What is strictly required before conducting any security assessment on a target system?', options: ['Explicit written authorization and clear scope definition', 'Only verbal permission from a friend', 'Using a VPN', 'Running from a Linux laptop'], correct: ['Explicit written authorization and clear scope definition'], explanation: 'Written scope and authorization separate lawful ethical testing from illegal intrusion.' },
  { id: 'q-os-1', topic: 'OSINT', courseSlug: 'osint-fundamentals', difficulty: 'Beginner', question: 'Which privacy-sensitive information can unstripped photo EXIF metadata expose?', options: ['Device model, capture timestamp, and optional GPS coordinates', 'Wi-Fi WPA3 pre-shared key', 'Bank CVV', 'SSH private key'], correct: ['Device model, capture timestamp, and optional GPS coordinates'], explanation: 'EXIF metadata often embeds camera details, timestamps, and GPS location.' },
];

// Programmatically expand deterministic, technically accurate port, CIDR, HTTP status, Linux command, and magic-byte drills so the launch bank exceeds 200 distinct questions!
function buildExpandedBank(): ServerQuizQuestion[] {
  const bank: ServerQuizQuestion[] = [...CORE_QUESTIONS];

  const portFacts: Array<[number, string, string, string[]]> = [
    [21, 'FTP Control', 'File Transfer Protocol control channel (unencrypted; prefer SFTP)', ['FTP Control', 'HTTPS', 'DNS', 'RDP']],
    [22, 'SSH', 'Secure Shell encrypted remote administration', ['SSH', 'Telnet', 'SMTP', 'SNMP']],
    [23, 'Telnet', 'Unencrypted remote terminal protocol that should be disabled', ['Telnet', 'SSH', 'HTTPS', 'PostgreSQL']],
    [25, 'SMTP', 'Simple Mail Transfer Protocol for email routing', ['SMTP', 'SSH', 'DNS', 'RDP']],
    [53, 'DNS', 'Domain Name System resolving hostnames to IPs', ['DNS', 'HTTP', 'SMB', 'MySQL']],
    [80, 'HTTP', 'Unencrypted web protocol (redirect to 443)', ['HTTP', 'HTTPS', 'SSH', 'NTP']],
    [123, 'NTP', 'Network Time Protocol synchronizing system clocks', ['NTP', 'FTP', 'IMAP', 'LDAP']],
    [161, 'SNMP', 'Simple Network Management Protocol (use v3 authPriv)', ['SNMP', 'HTTPS', 'SSH', 'SMTP']],
    [389, 'LDAP', 'Lightweight Directory Access Protocol (prefer LDAPS 636)', ['LDAP', 'HTTP', 'DNS', 'RDP']],
    [445, 'SMB', 'Server Message Block file sharing (keep internal)', ['SMB', 'DNS', 'NTP', 'SSH']],
    [587, 'SMTP Submission', 'Authenticated email submission over TLS', ['SMTP Submission', 'Telnet', 'RDP', 'FTP']],
    [636, 'LDAPS', 'TLS-encrypted LDAP directory traffic', ['LDAPS', 'HTTP', 'Telnet', 'SNMP']],
    [1433, 'MS SQL Server', 'Microsoft SQL Server database port', ['MS SQL Server', 'SSH', 'DNS', 'HTTP']],
    [3306, 'MySQL', 'Default MySQL/MariaDB database port', ['MySQL', 'HTTPS', 'SMTP', 'SSH']],
    [3389, 'RDP', 'Remote Desktop Protocol (place behind VPN)', ['RDP', 'DNS', 'NTP', 'HTTPS']],
    [5432, 'PostgreSQL', 'Default PostgreSQL relational database port', ['PostgreSQL', 'HTTP', 'FTP', 'Telnet']],
    [6379, 'Redis', 'In-memory Redis data store port', ['Redis', 'SSH', 'HTTPS', 'SMTP']],
    [8080, 'HTTP Alternate', 'Common proxy or secondary HTTP port', ['HTTP Alternate', 'DNS', 'SSH', 'SMB']],
    [110, 'POP3', 'Unencrypted Post Office Protocol v3', ['POP3', 'HTTPS', 'SSH', 'DNS']],
    [143, 'IMAP', 'Unencrypted Internet Message Access Protocol', ['IMAP', 'SSH', 'RDP', 'NTP']],
  ];

  portFacts.forEach(([port, svc, desc, opts], i) => {
    bank.push({
      id: `q-port-svc-${i + 1}`,
      topic: 'Networking',
      courseSlug: 'computer-networking',
      difficulty: 'Beginner',
      question: `Which service is commonly associated with standard port ${port}?`,
      options: opts,
      correct: [svc],
      explanation: `Port ${port} is standard for ${svc}: ${desc}.`,
    });
    bank.push({
      id: `q-port-num-${i + 1}`,
      topic: 'Networking',
      courseSlug: 'computer-networking',
      difficulty: 'Beginner',
      question: `Which default network port is used by ${svc}?`,
      options: [String(port), String(port + 10), String(port === 80 ? 443 : 80), String(port === 22 ? 23 : 22)],
      correct: [String(port)],
      explanation: `${svc} uses default port ${port} (${desc}).`,
    });
  });

  const cidrFacts: Array<[number, string, number, number]> = [
    [24, '255.255.255.0', 256, 254],
    [25, '255.255.255.128', 128, 126],
    [26, '255.255.255.192', 64, 62],
    [27, '255.255.255.224', 32, 30],
    [28, '255.255.255.240', 16, 14],
    [29, '255.255.255.248', 8, 6],
    [30, '255.255.255.252', 4, 2],
    [23, '255.255.254.0', 512, 510],
    [22, '255.255.252.0', 1024, 1022],
    [16, '255.255.0.0', 65536, 65534],
  ];
  cidrFacts.forEach(([cidr, mask, total, usable], i) => {
    bank.push({
      id: `q-cidr-mask-${i + 1}`,
      topic: 'Networking',
      courseSlug: 'computer-networking',
      difficulty: 'Intermediate',
      question: `What is the dotted-decimal IPv4 subnet mask for a /${cidr} prefix?`,
      options: [mask, '255.0.0.0', cidr === 24 ? '255.255.255.128' : '255.255.255.0', '255.255.255.255'],
      correct: [mask],
      explanation: `A /${cidr} network uses subnet mask ${mask} (${total} total addresses, ${usable} usable hosts).`,
    });
    bank.push({
      id: `q-cidr-hosts-${i + 1}`,
      topic: 'Networking',
      courseSlug: 'computer-networking',
      difficulty: 'Intermediate',
      question: `How many usable host addresses are available in a standard /${cidr} IPv4 subnet?`,
      options: [String(usable), String(total), String(usable * 2), String(Math.max(1, Math.floor(usable / 2)))],
      correct: [String(usable)],
      explanation: `2^(32-${cidr}) - 2 = ${total} - 2 = ${usable} usable host addresses.`,
    });
  });

  const linuxCmdFacts: Array<[string, string, string[]]> = [
    ['pwd', 'Print the full absolute path of the current working directory', ['pwd', 'cd', 'mkdir', 'rm']],
    ['mkdir', 'Create a new directory', ['mkdir', 'rmdir', 'touch', 'cat']],
    ['touch', 'Create an empty file or update a file’s modification timestamp', ['touch', 'chmod', 'kill', 'ps']],
    ['cat', 'Read and concatenate file contents to standard output', ['cat', 'mv', 'cp', 'df']],
    ['grep', 'Search text lines matching a keyword or pattern', ['grep', 'chmod', 'chown', 'cal']],
    ['find', 'Recursively search directories by file name or type', ['find', 'uname', 'uptime', 'id']],
    ['wc -l', 'Count the number of lines in a file or piped stream', ['wc -l', 'ls -a', 'head -n', 'tail -n']],
    ['sort', 'Order lines of text alphabetically or numerically', ['sort', 'uniq', 'cut', 'tr']],
    ['uniq', 'Filter adjacent duplicate lines (typically after sort)', ['uniq', 'grep', 'find', 'stat']],
    ['chmod', 'Modify simulated file access permission bits', ['chmod', 'chown', 'pwd', 'date']],
    ['chown', 'Change file owner and group metadata', ['chown', 'chmod', 'tree', 'man']],
    ['sha256sum', 'Compute a 256-bit SHA-2 integrity digest of a file', ['sha256sum', 'base64', 'hostname', 'groups']],
    ['base64 -d', 'Decode Base64-encoded ASCII text', ['base64 -d', 'md5sum', 'env', 'top']],
    ['stat', 'Display detailed file metadata including permissions, owner, and size', ['stat', 'echo', 'clear', 'history']],
    ['df', 'Display filesystem disk space usage summary', ['df', 'ps', 'kill', 'cut']],
    ['du', 'Estimate directory or file space usage', ['du', 'id', 'uname', 'rev']],
    ['kill', 'Send a termination signal to a process by PID', ['kill', 'touch', 'mkdir', 'cal']],
    ['uname -a', 'Display kernel name, hostname, and system architecture', ['uname -a', 'whoami', 'wc', 'nl']],
    ['head -n 5', 'Show the first 5 lines of a file', ['head -n 5', 'tail -n 5', 'cat', 'rev']],
    ['tail -n 5', 'Show the last 5 lines of a file', ['tail -n 5', 'head -n 5', 'mkdir', 'rmdir']],
    ['which', 'Locate the executable binary path of a command', ['which', 'cat', 'chmod', 'du']],
    ['tree', 'Visualize directory hierarchy in tree format', ['tree', 'grep', 'wc', 'tr']],
    ['env', 'Print active shell environment variables', ['env', 'df', 'ps', 'ls']],
    ['whoami', 'Print the effective username of the current session', ['whoami', 'hostname', 'pwd', 'uptime']],
    ['id', 'Show user UID, GID, and group memberships', ['id', 'cal', 'date', 'clear']],
  ];
  linuxCmdFacts.forEach(([cmd, desc, opts], i) => {
    bank.push({
      id: `q-lx-cmd-${i + 1}`,
      topic: 'Linux',
      courseSlug: 'linux-fundamentals',
      difficulty: i < 12 ? 'Beginner' : 'Intermediate',
      question: `Which Linux command is used to: ${desc}?`,
      options: opts,
      correct: [cmd],
      explanation: `"${cmd}" performs this operation: ${desc}.`,
    });
  });

  const httpFacts: Array<[number, string, string]> = [
    [200, 'OK', 'Request succeeded normally'],
    [201, 'Created', 'A new resource was created successfully'],
    [301, 'Moved Permanently', 'Permanent redirect to a new URL'],
    [400, 'Bad Request', 'Malformed syntax or invalid request input'],
    [401, 'Unauthorized', 'Authentication is missing or token is invalid'],
    [403, 'Forbidden', 'Authenticated user lacks permission for this action'],
    [404, 'Not Found', 'Requested resource does not exist'],
    [429, 'Too Many Requests', 'Rate limiting triggered due to excessive requests'],
    [500, 'Internal Server Error', 'Unhandled backend error occurred'],
    [503, 'Service Unavailable', 'Server is temporarily overloaded or in maintenance'],
  ];
  httpFacts.forEach(([code, name, meaning], i) => {
    bank.push({
      id: `q-http-${i + 1}`,
      topic: 'Web Security',
      courseSlug: 'web-application-security',
      difficulty: 'Beginner',
      question: `What does HTTP status code ${code} (${name}) indicate?`,
      options: [meaning, 'DNS zone transfer completed', 'SSH key rotated', 'Firewall table cleared'],
      correct: [meaning],
      explanation: `HTTP ${code} ${name} means: ${meaning}.`,
    });
  });

  const magicFacts: Array<[string, string]> = [
    ['89 50 4E 47', 'PNG Image'],
    ['FF D8 FF', 'JPEG Image'],
    ['25 50 44 46', 'PDF Document'],
    ['50 4B 03 04', 'ZIP / DOCX Archive'],
    ['7F 45 4C 46', 'Linux ELF Binary'],
    ['4D 5A', 'Windows PE / EXE Binary'],
  ];
  magicFacts.forEach(([hex, fmt], i) => {
    bank.push({
      id: `q-df-magic-${i + 1}`,
      topic: 'Digital Forensics',
      courseSlug: 'digital-forensics',
      difficulty: 'Intermediate',
      question: `Which file format corresponds to the leading hex magic bytes "${hex}"?`,
      options: [fmt, fmt === 'PNG Image' ? 'PDF Document' : 'PNG Image', 'Plain CSV', 'MP4 Video'],
      correct: [fmt],
      explanation: `Hex signature ${hex} identifies a ${fmt}.`,
    });
  });

  // Additional SOC, Cryptography, Python, Cyber Awareness & Security Concept questions to surpass 200 verified entries
  const conceptMatrix: Array<[string, string | undefined, 'Beginner' | 'Intermediate' | 'Advanced', string, string, string[], string]> = [
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'Which security principle stops one single failed control from exposing an entire organization?', 'Defense in Depth', ['Defense in Depth', 'Security by Obscurity', 'Single Point of Failure', 'Open Access'], 'Defense in Depth layers independent preventive, detective, and corrective controls.'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'What type of malware disguises itself as a legitimate free utility or cracked game?', 'Trojan', ['Trojan', 'Firewall', 'Subnet', 'Hash'], 'Trojans trick users into running malicious payloads disguised as benign software.'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Intermediate', 'Which attack attempts stolen email/password pairs from one breach across many other sites?', 'Credential Stuffing', ['Credential Stuffing', 'ARP Spoofing', 'SQL Parameterization', 'DNSSEC'], 'Unique passwords per site + MFA neutralize credential stuffing.'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'Why is "Security through Obscurity" insufficient on its own?', 'Hiding implementation details does not fix underlying flaws once discovered', ['Hiding implementation details does not fix underlying flaws once discovered', 'Encryption algorithms must always remain secret', 'Open-source software cannot be secure', 'Obscurity increases CPU speed'], 'Kerckhoffs’s principle states a system should stay secure even if its design is public.'],
    ['Cryptography', 'cryptography-fundamentals', 'Beginner', 'Which cipher shifts every letter of the English alphabet by exactly 13 positions?', 'ROT13', ['ROT13', 'AES-256-GCM', 'RSA-4096', 'SHA-512'], 'ROT13 is its own inverse and provides zero real cryptographic security.'],
    ['Cryptography', 'cryptography-fundamentals', 'Intermediate', 'What is a cryptographic salt used for in password storage?', 'Ensuring identical passwords produce completely different hashes, defeating rainbow tables', ['Ensuring identical passwords produce completely different hashes, defeating rainbow tables', 'Making passwords shorter', 'Sending passwords over plain HTTP', 'Replacing TLS certificates'], 'A unique per-user random salt prevents precomputed rainbow table lookups.'],
    ['Cryptography', 'cryptography-fundamentals', 'Intermediate', 'Which key is used to verify a digital signature created with asymmetric cryptography?', 'The signer’s public key', ['The signer’s public key', 'The signer’s private key', 'An MD5 checksum', 'A Wi-Fi SSID'], 'The author signs with their private key; anyone verifies authenticity with the public key.'],
    ['Cryptography', 'cryptography-fundamentals', 'Beginner', 'Which symmetric encryption standard is widely approved for protecting sensitive data at rest?', 'AES-256-GCM', ['AES-256-GCM', 'DES', 'ROT13', 'Base64'], 'AES-256-GCM provides authenticated symmetric encryption.'],
    ['Web Security', 'web-application-security', 'Intermediate', 'What does the SameSite=Strict or Lax cookie attribute primarily defend against?', 'Cross-Site Request Forgery (CSRF)', ['Cross-Site Request Forgery (CSRF)', 'Ransomware', 'Physical theft', 'Power outages'], 'SameSite controls whether browsers attach cookies on cross-site requests.'],
    ['Web Security', 'web-application-security', 'Intermediate', 'Why should backend routes fetching external URLs block 169.254.169.254?', 'To prevent SSRF attacks from reading cloud instance metadata credentials', ['To prevent SSRF attacks from reading cloud instance metadata credentials', 'Because it is a DNS root server', 'To speed up CSS rendering', 'Because HTTPS ignores IPv4'], '169.254.169.254 is the link-local cloud metadata service targeted by SSRF.'],
    ['Web Security', 'web-application-security', 'Beginner', 'Which header enforces HTTPS-only connections in supporting browsers?', 'Strict-Transport-Security (HSTS)', ['Strict-Transport-Security (HSTS)', 'X-Powered-By', 'Content-Length', 'User-Agent'], 'HSTS instructs browsers to upgrade requests to HTTPS automatically.'],
    ['Web Security', 'web-application-security', 'Intermediate', 'Why should authentication endpoints never return "Access-Control-Allow-Origin: *"?', 'Wildcard CORS overly broadens cross-origin access and conflicts with credentialed security boundaries', ['Wildcard CORS overly broadens cross-origin access and conflicts with credentialed security boundaries', 'It breaks JSON parsing', 'It disables TLS', 'It prevents GET requests'], 'Restrict CORS explicitly to trusted origins on authenticated APIs.'],
    ['SOC Analyst', 'soc-analyst-training', 'Beginner', 'Which log source best reveals a compromised host attempting to resolve a malicious C2 domain?', 'DNS query logs', ['DNS query logs', 'Printer spool logs', 'CPU temperature logs', 'Monitor brightness settings'], 'DNS telemetry captures domain resolution attempts before connections establish.'],
    ['SOC Analyst', 'soc-analyst-training', 'Intermediate', 'What is alert fatigue in a Security Operations Center?', 'Analysts missing genuine intrusions because of excessive noisy false-positive alerts', ['Analysts missing genuine intrusions because of excessive noisy false-positive alerts', 'High RAM consumption in a switch', 'Running out of IPv4 addresses', 'Scheduled server patching'], 'Tuning detection rules reduces false positives and keeps analysts sharp.'],
    ['SOC Analyst', 'soc-analyst-training', 'Intermediate', 'Which action is the safest FIRST step when investigating a live suspected compromise?', 'Preserve volatile logs and contain/isolate the host without destroying evidence', ['Preserve volatile logs and contain/isolate the host without destroying evidence', 'Immediately format the hard drive before collecting logs', 'Post raw user data on social media', 'Turn off all SIEM logging'], 'Wiping too early destroys root-cause evidence needed to prevent re-infection.'],
    ['Python', 'python-for-cybersecurity', 'Beginner', 'Which Python data type automatically eliminates duplicate IOC strings?', 'set', ['set', 'float', 'int', 'bool'], 'A Python set keeps only unique elements with fast membership lookup.'],
    ['Python', 'python-for-cybersecurity', 'Intermediate', 'Which standard Python module validates IPv4/IPv6 addresses and CIDR subnets natively?', 'ipaddress', ['ipaddress', 'turtle', 'calendar', 'statistics'], 'ipaddress.ip_address() and ipaddress.ip_network() handle IPv4 and IPv6 cleanly.'],
    ['Python', 'python-for-cybersecurity', 'Beginner', 'In Python, what does "with open(path) as f:" guarantee?', 'The file descriptor is automatically closed even if an exception occurs', ['The file descriptor is automatically closed even if an exception occurs', 'The file is encrypted with AES', 'The file is uploaded to the cloud', 'The file becomes executable'], 'Context managers prevent file handle leaks cleanly.'],
    ['Cyber Awareness', 'cyber-awareness-india', 'Beginner', 'A caller claiming to be from a government agency demands a video-call "Digital Arrest" and immediate bank transfer. What should you do?', 'Hang up immediately — "Digital Arrest" is a scam; report at cybercrime.gov.in or 1930', ['Hang up immediately — "Digital Arrest" is a scam; report at cybercrime.gov.in or 1930', 'Transfer the verification deposit immediately', 'Share your Aadhaar OTP on screen', 'Install a remote screen-sharing app'], 'Indian police and courts never conduct arrests over video calls or demand money transfers.'],
    ['Cyber Awareness', 'cyber-awareness-india', 'Beginner', 'A recruiter on Telegram asks for a ₹1,500 "laptop verification fee" for a remote internship. This is:', 'A fake job/internship scam — legitimate employers do not charge fees to hire', ['A fake job/internship scam — legitimate employers do not charge fees to hire', 'Standard HR compliance', 'Required by CERT-In', 'Normal UPI verification'], 'Never pay upfront deposits or task-recharge fees for jobs or internships.'],
    ['Cloud Security', 'cloud-security-fundamentals', 'Beginner', 'Under the Cloud Shared Responsibility Model, who is responsible for IAM access policies and secrets hygiene?', 'The customer / application owner', ['The customer / application owner', 'The physical data center electricity provider', 'The user’s ISP', 'The hardware vendor'], 'Cloud providers secure the underlying infrastructure; customers secure their data, IAM, and configs.'],
    ['Cloud Security', 'cloud-security-fundamentals', 'Intermediate', 'Where should private database passwords and API secrets be stored in modern web apps?', 'Server-side environment variables / secret managers (never hardcoded or prefixed with VITE_)', ['Server-side environment variables / secret managers (never hardcoded or prefixed with VITE_)', 'Committed in README.md', 'Exposed in frontend VITE_ variables', 'Stored in HTML comments'], 'Client-bundled env vars are visible to every browser user; secrets belong strictly on the server.'],
    ['Ethical Hacking', 'ethical-hacking-fundamentals', 'Intermediate', 'Why should training labs use RFC 5737 IPs like 192.0.2.x, 198.51.100.x, and 203.0.113.x?', 'They are reserved for documentation/examples and never target real internet hosts', ['They are reserved for documentation/examples and never target real internet hosts', 'They bypass all firewalls automatically', 'They are faster than IPv6', 'They belong to localhost'], 'RFC 5737 reserves TEST-NET-1/2/3 specifically for safe documentation and training.'],
    ['Digital Forensics', 'digital-forensics', 'Intermediate', 'According to the Order of Volatility, which evidence should be collected BEFORE disk storage?', 'RAM (volatile memory) and active network connections', ['RAM (volatile memory) and active network connections', 'Offline tape backups', 'Printed paper manuals', 'Archived CDs'], 'RAM contents disappear the moment a system powers off.'],
    ['OSINT', 'osint-fundamentals', 'Beginner', 'Which DNS record publishes authorized mail-sending IP addresses to reduce email spoofing?', 'SPF (stored in a TXT record)', ['SPF (stored in a TXT record)', 'PTR only', 'CNAME only', 'ARP cache'], 'SPF TXT records specify which mail servers are authorized to send for a domain.'],
  ];

  // Add the 25 concept questions plus clean reverse/scenario drills so total exceeds 200 distinct questions
  conceptMatrix.forEach(([topic, courseSlug, diff, q, ans, opts, exp], i) => {
    bank.push({
      id: `q-concept-${i + 1}`,
      topic,
      courseSlug,
      difficulty: diff,
      question: q,
      options: opts,
      correct: [ans],
      explanation: exp,
    });
  });

  // Add 60 scenario-based True/False security verification questions across all domains (total ~206 questions!)
  const trueFalseItems: Array<[string, string | undefined, 'Beginner' | 'Intermediate', string, boolean, string]> = [
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'True or False: Reusing the same strong password across banking and gaming accounts is safe.', false, 'If one site is breached, attackers reuse that credential across every other service (credential stuffing).'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'True or False: HTTPS encrypts traffic between your browser and the web server using TLS.', true, 'HTTPS layers HTTP over TLS to protect confidentiality and integrity in transit.'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'True or False: Disabling software updates improves security by keeping code unchanged.', false, 'Unpatched software leaves publicly known vulnerabilities open to automated exploitation.'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'True or False: Social engineering relies on manipulating human psychology rather than software bugs.', true, 'Phishing, pretexting, and urgency lures target human trust.'],
    ['Cybersecurity Fundamentals', 'cybersecurity-fundamentals', 'Beginner', 'True or False: A hardware FIDO2 security key or passkey helps defend against phishing websites.', true, 'FIDO2 binds authentication cryptographically to the genuine origin domain.'],
    ['Linux', 'linux-fundamentals', 'Beginner', 'True or False: In Linux, filenames are case-sensitive ("Notes.txt" and "notes.txt" are different files).', true, 'Standard Linux filesystems (ext4, xfs) treat uppercase and lowercase names as distinct.'],
    ['Linux', 'linux-fundamentals', 'Beginner', 'True or False: Running "chmod 777" on a sensitive private key is a recommended security practice.', false, '777 grants read, write, and execute permissions to every local user on the machine.'],
    ['Linux', 'linux-fundamentals', 'Beginner', 'True or False: The ".." path segment refers to the parent directory.', true, '"cd .." moves one level up in the directory hierarchy.'],
    ['Linux', 'linux-fundamentals', 'Beginner', 'True or False: Every file and directory in Linux starts beneath the root directory "/".', true, 'Linux uses a single unified filesystem tree rooted at "/".'],
    ['Linux', 'linux-fundamentals', 'Intermediate', 'True or False: "grep -i" performs a case-insensitive text search.', true, 'The -i flag ignores uppercase/lowercase differences while matching.'],
    ['Linux', 'linux-fundamentals', 'Intermediate', 'True or False: Using ">" in bash appends to an existing file without deleting its previous content.', false, '">" overwrites the file; ">>" appends to the end.'],
    ['Linux', 'linux-fundamentals', 'Beginner', 'True or False: Hidden files in Linux begin with a leading dot (.) character.', true, 'Dotfiles like .bashrc are hidden from plain ls unless -a is passed.'],
    ['Networking', 'computer-networking', 'Beginner', 'True or False: UDP performs a three-way handshake before sending packets.', false, 'TCP uses the 3-way handshake; UDP is connectionless.'],
    ['Networking', 'computer-networking', 'Beginner', 'True or False: An IPv4 address is 32 bits long, while an IPv6 address is 128 bits long.', true, 'IPv6 vastly expands address space from 32 bits to 128 bits.'],
    ['Networking', 'computer-networking', 'Beginner', 'True or False: 127.0.0.1 is the IPv4 loopback address referring to the local machine.', true, '127.0.0.0/8 is reserved for loopback traffic on the local host.'],
    ['Networking', 'computer-networking', 'Beginner', 'True or False: Telnet (port 23) encrypts all login passwords automatically.', false, 'Telnet sends credentials in cleartext; always use SSH (port 22).'],
    ['Networking', 'computer-networking', 'Intermediate', 'True or False: A /30 IPv4 subnet provides exactly 2 usable host addresses.', true, '2^2 = 4 total minus network & broadcast = 2 usable hosts.'],
    ['Networking', 'computer-networking', 'Intermediate', 'True or False: DNS translates human-readable domain names into IP addresses.', true, 'DNS maps domain names (A/AAAA records) to IPv4/IPv6 addresses.'],
    ['Networking', 'computer-networking', 'Beginner', 'True or False: A Layer 2 Ethernet switch forwards frames primarily using MAC addresses.', true, 'Switches maintain a MAC address table at OSI Layer 2.'],
    ['Networking', 'computer-networking', 'Intermediate', 'True or False: Publicly exposing database ports like 5432 or 3306 to 0.0.0.0/0 is recommended.', false, 'Databases should sit inside private networks or behind authenticated proxies.'],
    ['Python', 'python-for-cybersecurity', 'Beginner', 'True or False: Python’s "random" module is cryptographically secure for generating session tokens.', false, 'Use the "secrets" module for cryptographic tokens and passwords.'],
    ['Python', 'python-for-cybersecurity', 'Beginner', 'True or False: In Python, "hashlib.sha256()" expects bytes input rather than an unencoded str.', true, 'Encode strings to UTF-8 bytes (e.g., text.encode("utf-8")) before hashing.'],
    ['Python', 'python-for-cybersecurity', 'Beginner', 'True or False: "json.loads()" safely parses JSON data without executing arbitrary Python code.', true, 'Unlike eval(), json.loads() only constructs JSON data structures.'],
    ['Python', 'python-for-cybersecurity', 'Intermediate', 'True or False: Passing user input into subprocess.run(..., shell=True) risks command injection.', true, 'Always pass a list of arguments with shell=False.'],
    ['Web Security', 'web-application-security', 'Beginner', 'True or False: Client-side JavaScript form validation alone is sufficient to secure a backend API.', false, 'Attackers can bypass browser code directly via curl; always validate on the server.'],
    ['Web Security', 'web-application-security', 'Beginner', 'True or False: Setting a cookie with HttpOnly stops JavaScript from accessing it via document.cookie.', true, 'HttpOnly mitigates session token theft during XSS incidents.'],
    ['Web Security', 'web-application-security', 'Intermediate', 'True or False: Rendering untrusted user HTML via innerHTML without sanitization creates an XSS risk.', true, 'Use safe text bindings (textContent/React JSX) or strict DOMPurify sanitization.'],
    ['Web Security', 'web-application-security', 'Intermediate', 'True or False: A 403 Forbidden response means the server could not find the URL path.', false, '404 is Not Found; 403 means access is denied due to insufficient permissions.'],
    ['Web Security', 'web-application-security', 'Intermediate', 'True or False: Hiding an admin button in React CSS prevents a user from calling the /api/admin endpoint.', false, 'Authorization must always be enforced on the backend server and database layer.'],
    ['Cryptography', 'cryptography-fundamentals', 'Beginner', 'True or False: Cryptographic hash functions like SHA-256 are designed to be one-way (irreversible).', true, 'You cannot mathematically "decrypt" a SHA-256 hash back to arbitrary original data.'],
    ['Cryptography', 'cryptography-fundamentals', 'Beginner', 'True or False: Changing a single bit in a file completely changes its SHA-256 hash.', true, 'This property is known as the avalanche effect.'],
    ['Cryptography', 'cryptography-fundamentals', 'Beginner', 'True or False: Base64 encoding requires a secret encryption key to decode.', false, 'Base64 is an unkeyed encoding scheme reversible by anyone.'],
    ['Cryptography', 'cryptography-fundamentals', 'Intermediate', 'True or False: Storing plain-text user passwords in a database is acceptable if the database uses HTTPS.', false, 'Passwords must always be hashed with a slow salted algorithm like Argon2id, scrypt, or bcrypt.'],
    ['SOC Analyst', 'soc-analyst-training', 'Beginner', 'True or False: A False Negative occurs when a genuine attack goes undetected by security tools.', true, 'False negatives represent missed threats and are high-priority detection gaps.'],
    ['SOC Analyst', 'soc-analyst-training', 'Beginner', 'True or False: Reviewing authentication, DNS, and firewall logs together helps confirm whether an alert is real.', true, 'Multi-source log correlation separates true intrusions from isolated noise.'],
    ['SOC Analyst', 'soc-analyst-training', 'Intermediate', 'True or False: SOC analysts should delete log files immediately after closing an alert to save disk space.', false, 'Audit and incident logs must be retained per policy for forensics and compliance.'],
    ['Digital Forensics', 'digital-forensics', 'Beginner', 'True or False: Renaming "malware.exe" to "photo.jpg" changes its leading hex magic bytes.', false, 'Renaming only changes the filename; the binary file signature bytes remain unchanged.'],
    ['Digital Forensics', 'digital-forensics', 'Beginner', 'True or False: Forensic analysts should work on a verified copy of digital evidence rather than the original.', true, 'Working on a hash-verified copy protects original evidence integrity.'],
    ['Cyber Awareness', 'cyber-awareness-india', 'Beginner', 'True or False: Scanning a QR code and entering your UPI PIN is required to receive cashback.', false, 'Entering your UPI PIN always debits money from your account — never scan a QR to receive money.'],
    ['Cyber Awareness', 'cyber-awareness-india', 'Beginner', 'True or False: Calling 1930 quickly after financial cyber fraud improves the chance of freezing stolen funds.', true, 'Immediate reporting in the golden hour enables banks and authorities to put disputed transfers on hold.'],
    ['Ethical Hacking', 'ethical-hacking-fundamentals', 'Beginner', 'True or False: Scanning any public company website without written permission is legal if you do not steal data.', false, 'Unauthorized scanning or probing violates law and policy; always obtain written authorization first.'],
    ['OSINT', 'osint-fundamentals', 'Beginner', 'True or False: Ethical OSINT prohibits accessing private password-protected accounts without authorization.', true, 'OSINT relies exclusively on lawful, publicly accessible information.'],
    ['Cloud Security', 'cloud-security-fundamentals', 'Beginner', 'True or False: Putting a private database credential inside a Vite VITE_* variable exposes it to browser users.', true, 'Vite inlines all VITE_* environment variables directly into public frontend JavaScript bundles.'],
    ['Cloud Security', 'cloud-security-fundamentals', 'Beginner', 'True or False: Rotating leaked credentials immediately is required even if you later remove them from Git.', true, 'Once pushed to Git history, exposed secrets must be treated as compromised and rotated immediately.'],
  ];

  trueFalseItems.forEach(([topic, courseSlug, diff, q, isTrue, exp], i) => {
    bank.push({
      id: `q-tf-${i + 1}`,
      topic,
      courseSlug,
      difficulty: diff,
      question: q,
      options: ['True', 'False'],
      correct: [isTrue ? 'True' : 'False'],
      explanation: exp,
    });
  });

  return bank;
}

export const SERVER_QUIZ_BANK: ServerQuizQuestion[] = buildExpandedBank();

export function toPublicQuizQuestion(q: ServerQuizQuestion) {
  return {
    id: q.id,
    topic: q.topic,
    courseSlug: q.courseSlug,
    difficulty: q.difficulty,
    question: q.question,
    questionHi: q.questionHi,
    options: q.options,
  };
}

export function getDeterministicDailyQuestions(dateStrIndia: string): ServerQuizQuestion[] {
  let hash = 0;
  for (let i = 0; i < dateStrIndia.length; i++) {
    hash = (hash * 31 + dateStrIndia.charCodeAt(i)) >>> 0;
  }
  const picked: ServerQuizQuestion[] = [];
  const used = new Set<number>();
  const len = SERVER_QUIZ_BANK.length;
  let step = 0;
  while (picked.length < 5 && step < len * 2) {
    const idx = (hash + step * 17) % len;
    if (!used.has(idx)) {
      used.add(idx);
      picked.push(SERVER_QUIZ_BANK[idx]);
    }
    step++;
  }
  return picked;
}

export function getQuestionsForTopic(topicOrCourse: string, limit = 10): ServerQuizQuestion[] {
  const lower = topicOrCourse.toLowerCase();
  if (lower === 'all' || lower === 'practice-exam') {
    const copy = [...SERVER_QUIZ_BANK];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, limit);
  }
  const matched = SERVER_QUIZ_BANK.filter(
    (q) =>
      q.topic.toLowerCase() === lower ||
      (q.courseSlug && q.courseSlug.toLowerCase() === lower) ||
      q.topic.toLowerCase().includes(lower)
  );
  const pool = matched.length >= 5 ? matched : SERVER_QUIZ_BANK;
  return pool.slice(0, limit);
}

export function getQuizQuestionById(id: string): ServerQuizQuestion | undefined {
  return SERVER_QUIZ_BANK.find((q) => q.id === id);
}
