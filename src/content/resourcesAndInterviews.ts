export interface InterviewQuestion {
  id: string;
  category:
    | 'Cybersecurity Fundamentals'
    | 'Linux'
    | 'Networking'
    | 'SOC Analyst'
    | 'Ethical Hacking'
    | 'Web Security'
    | 'Python'
    | 'Digital Forensics';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  answer: string;
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  { id: 'iq-1', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'Explain the CIA Triad with a real-world example.', answer: 'Confidentiality protects data from unauthorized reading (encryption/RBAC), Integrity ensures data has not been tampered with (SHA-256/signatures), and Availability guarantees reliable access for authorized users (backups/DDoS protection).' },
  { id: 'iq-2', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'What is the difference between a vulnerability, a threat, and a risk?', answer: 'A vulnerability is a weakness in a system; a threat is any actor or event capable of exploiting it; risk is the likelihood and business impact of that threat exploiting the vulnerability.' },
  { id: 'iq-3', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'Difference between Authentication and Authorization?', answer: 'Authentication verifies identity (who you are via password/MFA/passkey); Authorization enforces permissions (what actions or resources you are allowed to access).' },
  { id: 'iq-4', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'What is Defense in Depth?', answer: 'Layering multiple independent security controls (network firewalls, MFA, least privilege, endpoint detection, backups) so that if one control fails, others still contain the attack.' },
  { id: 'iq-5', category: 'Cybersecurity Fundamentals', difficulty: 'Intermediate', question: 'Difference between Symmetric and Asymmetric Encryption?', answer: 'Symmetric encryption (AES-256) uses one shared secret key for fast bulk data encryption. Asymmetric encryption (RSA, ECC) uses a public/private key pair for key exchange and digital signatures.' },
  { id: 'iq-6', category: 'Cybersecurity Fundamentals', difficulty: 'Intermediate', question: 'Why should passwords be salted and hashed with Argon2 or bcrypt instead of SHA-256?', answer: 'Fast hashes like SHA-256 allow billions of GPU guesses per second. Argon2id/bcrypt/scrypt are intentionally slow and memory-hard, and a unique salt defeats rainbow tables.' },
  { id: 'iq-7', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'What is Least Privilege?', answer: 'Granting every user, service, and process only the minimum permissions strictly required to perform its job, reducing blast radius if compromised.' },
  { id: 'iq-8', category: 'Linux', difficulty: 'Beginner', question: 'What does "chmod 600 id_rsa" do and why is it required?', answer: 'It sets permissions to -rw------- (read/write for owner only). OpenSSH rejects private keys readable by other local users.' },
  { id: 'iq-9', category: 'Linux', difficulty: 'Beginner', question: 'Where are authentication logs stored on Debian/Ubuntu Linux?', answer: 'In /var/log/auth.log (and /var/log/secure on RHEL/CentOS systems).' },
  { id: 'iq-10', category: 'Linux', difficulty: 'Beginner', question: 'How do you find files matching a pattern recursively?', answer: 'Use find, e.g., find /var/log -type f -name "*.log".' },
  { id: 'iq-11', category: 'Linux', difficulty: 'Intermediate', question: 'Difference between /etc/passwd and /etc/shadow?', answer: '/etc/passwd is readable and holds account metadata, while /etc/shadow is restricted to root and stores salted password hashes.' },
  { id: 'iq-12', category: 'Linux', difficulty: 'Intermediate', question: 'How do you count top attacking IPs in a log using pipes?', answer: 'Extract the IP field, pipe to sort, then pipe to uniq -c | sort -nr.' },
  { id: 'iq-13', category: 'Linux', difficulty: 'Intermediate', question: 'Difference between a hard link and a symbolic link?', answer: 'A hard link shares the same inode on the same filesystem; a symlink points to a path string and breaks if the target moves.' },
  { id: 'iq-14', category: 'Linux', difficulty: 'Advanced', question: 'What is the SUID permission bit and its security risk?', answer: 'SUID runs an executable with the file owner’s privileges (often root). Misconfigured SUID binaries can allow local privilege escalation.' },
  { id: 'iq-15', category: 'Networking', difficulty: 'Beginner', question: 'Explain the TCP 3-way handshake.', answer: 'Client sends SYN -> Server replies SYN-ACK -> Client sends ACK, establishing a synchronized stateful connection.' },
  { id: 'iq-16', category: 'Networking', difficulty: 'Beginner', question: 'Difference between TCP and UDP?', answer: 'TCP is connection-oriented with guaranteed ordered delivery (HTTPS, SSH). UDP is connectionless and low-latency without delivery guarantees (DNS, VoIP).' },
  { id: 'iq-17', category: 'Networking', difficulty: 'Beginner', question: 'What are the private IPv4 ranges defined in RFC 1918?', answer: '10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.' },
  { id: 'iq-18', category: 'Networking', difficulty: 'Intermediate', question: 'What happens during a TLS handshake?', answer: 'Client and server negotiate protocol version and cipher suite, server presents its certificate for verification, and both derive a shared ephemeral session key (ECDHE).' },
  { id: 'iq-19', category: 'Networking', difficulty: 'Intermediate', question: 'What is DNS tunneling?', answer: 'Encoding data inside long DNS subdomain queries/responses to stealthily exfiltrate data or maintain C2 past firewalls.' },
  { id: 'iq-20', category: 'Networking', difficulty: 'Beginner', question: 'Name the OSI layer for Switches, Routers, and HTTPS.', answer: 'Switches operate at Layer 2 (Data Link / MAC), Routers at Layer 3 (Network / IP), and HTTPS at Layer 7 (Application).' },
  { id: 'iq-21', category: 'Networking', difficulty: 'Intermediate', question: 'What is NAT (Network Address Translation)?', answer: 'NAT maps private internal IPv4 addresses to a public IPv4 address at the perimeter router, conserving IPv4 addresses.' },
  { id: 'iq-22', category: 'SOC Analyst', difficulty: 'Beginner', question: 'Difference between a False Positive and a False Negative?', answer: 'A False Positive flags benign activity as malicious. A False Negative misses a real attack.' },
  { id: 'iq-23', category: 'SOC Analyst', difficulty: 'Beginner', question: 'What is a SIEM?', answer: 'Security Information and Event Management — centralizes logs from endpoints, firewalls, and apps to correlate events and alert analysts.' },
  { id: 'iq-24', category: 'SOC Analyst', difficulty: 'Intermediate', question: 'List the NIST Incident Response phases.', answer: 'Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity.' },
  { id: 'iq-25', category: 'SOC Analyst', difficulty: 'Intermediate', question: 'How do you triage a phishing alert?', answer: 'Inspect email headers (SPF/DKIM/DMARC, Reply-To), check DNS/proxy logs for clicks, quarantine tenant-wide, reset affected sessions, and block indicators.' },
  { id: 'iq-26', category: 'SOC Analyst', difficulty: 'Intermediate', question: 'What is MITRE ATT&CK?', answer: 'A structured knowledge base of adversary tactics and techniques used to map detections and threat intelligence.' },
  { id: 'iq-27', category: 'SOC Analyst', difficulty: 'Advanced', question: 'Difference between IOC and IOA?', answer: 'An IOC is forensic evidence (IP, hash, domain). An IOA captures live adversary behavior and intent.' },
  { id: 'iq-28', category: 'Ethical Hacking', difficulty: 'Beginner', question: 'Difference between Vulnerability Assessment and Penetration Testing?', answer: 'Vulnerability Assessment identifies potential weaknesses broadly; Penetration Testing validates exploitability and impact under strict written authorization.' },
  { id: 'iq-29', category: 'Ethical Hacking', difficulty: 'Beginner', question: 'What are Rules of Engagement (RoE)?', answer: 'Written authorization defining in-scope targets, exclusions, testing hours, and emergency contacts prior to testing.' },
  { id: 'iq-30', category: 'Ethical Hacking', difficulty: 'Intermediate', question: 'Explain Responsible Vulnerability Disclosure.', answer: 'Privately reporting a discovered flaw to the vendor or CERT-In with clear reproduction steps and allowing reasonable patch time.' },
  { id: 'iq-31', category: 'Ethical Hacking', difficulty: 'Intermediate', question: 'Black-Box vs Grey-Box vs White-Box testing?', answer: 'Black-box has no prior internal knowledge; Grey-box has partial info; White-box has full source code and architecture access.' },
  { id: 'iq-32', category: 'Web Security', difficulty: 'Beginner', question: 'How do you prevent SQL Injection?', answer: 'Use parameterized queries / prepared statements so untrusted input is never parsed as SQL code.' },
  { id: 'iq-33', category: 'Web Security', difficulty: 'Beginner', question: 'Explain XSS and its primary defenses.', answer: 'XSS injects untrusted scripts into pages viewed by others. Defend with safe output encoding, avoiding innerHTML, DOMPurify sanitization, and CSP.' },
  { id: 'iq-34', category: 'Web Security', difficulty: 'Intermediate', question: 'What is CSRF and how do SameSite cookies help?', answer: 'CSRF tricks an authenticated browser into sending forged requests. SameSite cookies and CSRF tokens block cross-origin submissions.' },
  { id: 'iq-35', category: 'Web Security', difficulty: 'Intermediate', question: 'What is IDOR?', answer: 'Insecure Direct Object Reference — accessing another user’s record by changing an ID because server ownership checks are missing.' },
  { id: 'iq-36', category: 'Web Security', difficulty: 'Intermediate', question: 'Why is decoding a JWT not verification?', answer: 'JWT payloads are plain Base64URL JSON. Authenticity requires server-side cryptographic signature verification.' },
  { id: 'iq-37', category: 'Web Security', difficulty: 'Advanced', question: 'How do you mitigate SSRF?', answer: 'Restrict URL schemes to http/https, allowlist expected hosts, and block loopback, private RFC 1918, and 169.254.169.254 metadata IPs.' },
  { id: 'iq-38', category: 'Web Security', difficulty: 'Beginner', question: 'Explain HttpOnly, Secure, and SameSite cookie flags.', answer: 'HttpOnly blocks JS access; Secure requires HTTPS; SameSite restricts cross-site cookie transmission.' },
  { id: 'iq-39', category: 'Python', difficulty: 'Beginner', question: 'Why is Python widely used in cybersecurity?', answer: 'Readable syntax and rich standard libraries (hashlib, re, json, ipaddress) make log parsing and automation fast.' },
  { id: 'iq-40', category: 'Python', difficulty: 'Beginner', question: 'Why avoid eval() on untrusted strings?', answer: 'eval() executes arbitrary Python code, leading to remote code execution. Use json.loads() for data.' },
  { id: 'iq-41', category: 'Python', difficulty: 'Intermediate', question: 'How do you hash large files safely in Python?', answer: 'Read the file in fixed binary chunks (e.g., 64 KB) and call hasher.update(chunk) in a loop.' },
  { id: 'iq-42', category: 'Python', difficulty: 'Intermediate', question: 'How do you prevent command injection in subprocess?', answer: 'Pass an argument list with shell=False and validate inputs strictly.' },
  { id: 'iq-43', category: 'Python', difficulty: 'Beginner', question: 'When should you use a Python set in log analysis?', answer: 'Sets store unique items with O(1) lookup, making them ideal for deduplicating IP addresses and IOCs.' },
  { id: 'iq-44', category: 'Digital Forensics', difficulty: 'Beginner', question: 'What is Chain of Custody?', answer: 'Chronological documentation proving who collected, handled, and analyzed evidence without alteration.' },
  { id: 'iq-45', category: 'Digital Forensics', difficulty: 'Beginner', question: 'Why hash evidence before and after imaging?', answer: 'Matching SHA-256 digests prove the forensic copy is bit-for-bit identical to the original.' },
  { id: 'iq-46', category: 'Digital Forensics', difficulty: 'Intermediate', question: 'What are File Magic Bytes?', answer: 'Leading hexadecimal signature bytes (e.g., 89 50 4E 47 for PNG) identifying a file’s true binary format.' },
  { id: 'iq-47', category: 'Digital Forensics', difficulty: 'Intermediate', question: 'Explain Order of Volatility.', answer: 'Collect the most transient data first: CPU cache -> RAM -> active connections/processes -> disk -> archival backups.' },
  { id: 'iq-48', category: 'Digital Forensics', difficulty: 'Advanced', question: 'What is forensic timeline analysis?', answer: 'Correlating file timestamps, auth logs, and browser history in UTC to reconstruct an intrusion sequence.' },
  { id: 'iq-49', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'What is India’s official helpline and portal for financial cyber fraud?', answer: 'Call 1930 immediately and submit complaints at https://cybercrime.gov.in.' },
  { id: 'iq-50', category: 'Cybersecurity Fundamentals', difficulty: 'Beginner', question: 'Why are FIDO2 passkeys stronger than SMS OTP?', answer: 'Passkeys are cryptographically bound to the real domain, stopping phishing and SIM-swapping attacks.' },
];

export interface CheatSheet {
  slug: string;
  title: string;
  category: string;
  summary: string;
  items: Array<{ label: string; detail: string }>;
}

export const CHEAT_SHEETS: CheatSheet[] = [
  {
    slug: 'linux-essentials',
    title: 'Linux Security CLI Cheat Sheet',
    category: 'Linux',
    summary: 'Most used commands for navigation, permissions, log hunting, and hashing.',
    items: [
      { label: 'ls -la', detail: 'List all files including hidden dotfiles with permissions and owner' },
      { label: 'grep -in "failed" /var/log/auth.log', detail: 'Case-insensitive search with line numbers' },
      { label: 'find /home/student -name "*.txt"', detail: 'Find matching files recursively' },
      { label: 'chmod 600 keyfile', detail: 'Owner read/write only (-rw-------)' },
      { label: 'sha256sum artifact.bin', detail: 'Compute SHA-256 integrity hash' },
      { label: 'cut -d: -f1 /etc/passwd | sort', detail: 'Extract sorted list of local usernames' },
    ],
  },
  {
    slug: 'common-ports',
    title: 'Common TCP/UDP Port Numbers',
    category: 'Networking',
    summary: 'Essential ports every SOC analyst and network defender must recognize immediately.',
    items: [
      { label: '22 / TCP', detail: 'SSH — Secure Shell encrypted remote login' },
      { label: '25 / TCP', detail: 'SMTP — Email routing' },
      { label: '53 / UDP & TCP', detail: 'DNS — Domain Name System' },
      { label: '80 / TCP', detail: 'HTTP — Unencrypted web traffic' },
      { label: '443 / TCP', detail: 'HTTPS — TLS-encrypted web traffic' },
      { label: '3306 / TCP', detail: 'MySQL database (keep internal)' },
      { label: '5432 / TCP', detail: 'PostgreSQL database (keep internal)' },
      { label: '3389 / TCP', detail: 'RDP — Remote Desktop Protocol (keep behind VPN)' },
    ],
  },
  {
    slug: 'networking-subnetting',
    title: 'CIDR Subnetting Quick Reference',
    category: 'Networking',
    summary: 'Fast subnet mask and usable host lookup for IPv4 networks.',
    items: [
      { label: '/24 (255.255.255.0)', detail: '256 total · 254 usable hosts' },
      { label: '/25 (255.255.255.128)', detail: '128 total · 126 usable hosts' },
      { label: '/26 (255.255.255.192)', detail: '64 total · 62 usable hosts' },
      { label: '/27 (255.255.255.224)', detail: '32 total · 30 usable hosts' },
      { label: '/28 (255.255.255.240)', detail: '16 total · 14 usable hosts' },
      { label: '/30 (255.255.255.252)', detail: '4 total · 2 usable hosts (router point-to-point)' },
    ],
  },
  {
    slug: 'owasp-top-10',
    title: 'OWASP Top 10 Defensive Summary',
    category: 'Web Security',
    summary: 'Top web security risks and their primary developer remediations.',
    items: [
      { label: 'A01: Broken Access Control', detail: 'Enforce server-side auth & ownership checks on every route' },
      { label: 'A02: Cryptographic Failures', detail: 'Enforce TLS 1.3, AES-256, and Argon2/bcrypt for passwords' },
      { label: 'A03: Injection', detail: 'Use parameterized SQL queries and strict input validation' },
      { label: 'A05: Security Misconfiguration', detail: 'Disable debug output, enforce CSP/HSTS, remove defaults' },
      { label: 'A07: Auth Failures', detail: 'Require MFA, rate-limit logins, rotate session tokens' },
      { label: 'A10: SSRF', detail: 'Allowlist outbound hosts and block 127.0.0.1 / 169.254.169.254' },
    ],
  },
  {
    slug: 'soc-triage-checklist',
    title: 'SOC Tier-1 Alert Triage Checklist',
    category: 'SOC Analysis',
    summary: 'Repeatable steps to classify alerts accurately and write clean escalations.',
    items: [
      { label: '1. Validate Context', detail: 'Check asset owner, maintenance tickets, and user role' },
      { label: '2. Correlate Logs', detail: 'Pivot across Auth, DNS, Firewall, and Endpoint logs' },
      { label: '3. Classify', detail: 'Determine True Positive vs False Positive with log evidence' },
      { label: '4. Contain & Escalate', detail: 'Document affected asset, user, and isolation steps' },
    ],
  },
  {
    slug: 'forensics-magic-bytes',
    title: 'Digital Forensics File Signatures',
    category: 'Digital Forensics',
    summary: 'Common hex magic bytes to spot spoofed file extensions.',
    items: [
      { label: '89 50 4E 47', detail: 'PNG Image' },
      { label: 'FF D8 FF', detail: 'JPEG Image' },
      { label: '25 50 44 46', detail: 'PDF Document (%PDF)' },
      { label: '50 4B 03 04', detail: 'ZIP / DOCX / XLSX Archive' },
      { label: '7F 45 4C 46', detail: 'Linux ELF Executable' },
      { label: '4D 5A', detail: 'Windows PE / EXE / DLL (MZ)' },
    ],
  },
  {
    slug: 'cryptography-reference',
    title: 'Cryptography Quick Reference',
    category: 'Cryptography',
    summary: 'Modern approved algorithms vs deprecated algorithms to avoid.',
    items: [
      { label: 'Symmetric (Recommended)', detail: 'AES-256-GCM, ChaCha20-Poly1305' },
      { label: 'Asymmetric (Recommended)', detail: 'Ed25519, ECDSA P-256, RSA-2048+' },
      { label: 'Hashing (Integrity)', detail: 'SHA-256, SHA-512, SHA-3' },
      { label: 'Password Storage', detail: 'Argon2id, scrypt, bcrypt (never raw SHA-256 or MD5)' },
      { label: 'Deprecated / Broken', detail: 'MD5, SHA-1, DES, RC4, ECB mode' },
    ],
  },
  {
    slug: 'python-security-snippets',
    title: 'Python Security Automation Snippets',
    category: 'Python',
    summary: 'Safe standard-library patterns for defensive scripting.',
    items: [
      { label: 'hashlib.sha256(b"data").hexdigest()', detail: 'Compute SHA-256 digest' },
      { label: 'secrets.token_urlsafe(32)', detail: 'Cryptographically secure random token' },
      { label: 'json.loads(raw_text)', detail: 'Safe JSON parsing (never eval)' },
      { label: 'ipaddress.ip_network("192.168.1.0/24")', detail: 'Built-in subnet calculation' },
    ],
  },
  {
    slug: 'incident-response-playbook',
    title: 'Incident Response Quick Playbook',
    category: 'SOC Analysis',
    summary: 'Actionable checklist during a suspected security incident.',
    items: [
      { label: 'Preserve Evidence', detail: 'Capture volatile logs and hashes before wiping machines' },
      { label: 'Contain First', detail: 'Disable compromised accounts, revoke tokens, isolate VLAN' },
      { label: 'Eradicate Root Cause', detail: 'Patch exploited service and audit persistence (cron/keys)' },
      { label: 'Report & Learn', detail: 'Notify CERT-In / stakeholders and improve detections' },
    ],
  },
  {
    slug: 'india-cyber-safety',
    title: 'India Cyber Safety & Reporting Guide',
    category: 'Cyber Awareness',
    summary: 'Official Indian emergency numbers and practical daily scam prevention.',
    items: [
      { label: '1930 Helpline', detail: 'National Cyber Crime Financial Fraud Helpline' },
      { label: 'cybercrime.gov.in', detail: 'Official Ministry of Home Affairs reporting portal' },
      { label: 'UPI PIN Rule', detail: 'PIN is ONLY for sending money — never for receiving' },
      { label: 'Sanchar Saathi', detail: 'Official DoT portal to check SIMs in your name' },
    ],
  },
];

export interface GlossaryTerm {
  term: string;
  category: string;
  definition: string;
  definitionHi: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  { term: 'CIA Triad', category: 'Fundamentals', definition: 'Core security model of Confidentiality, Integrity, and Availability.', definitionHi: 'गोपनीयता, अखंडता और उपलब्धता का मूल सुरक्षा मॉडल।' },
  { term: 'Phishing', category: 'Social Engineering', definition: 'Deceptive emails, SMS, or websites designed to steal credentials, OTPs, or money.', definitionHi: 'पासवर्ड, OTP या पैसे चुराने के लिए भेजे गए नकली संदेश या वेबसाइट।' },
  { term: 'MFA', category: 'Identity', definition: 'Multi-Factor Authentication requiring two or more independent verification factors.', definitionHi: 'लॉगिन के लिए पासवर्ड के अलावा दूसरा सत्यापन कारक मांगना।' },
  { term: 'Firewall', category: 'Networking', definition: 'Network security system filtering incoming and outgoing traffic using explicit rules.', definitionHi: 'नियमों के आधार पर नेटवर्क ट्रैफ़िक को अनुमति देने या रोकने वाली प्रणाली।' },
  { term: 'CIDR', category: 'Networking', definition: 'Classless Inter-Domain Routing notation like /24 defining network prefix length.', definitionHi: 'IP एड्रेस ब्लॉक के नेटवर्क हिस्से की लंबाई दर्शाने की पद्धति।' },
  { term: 'TLS', category: 'Cryptography', definition: 'Transport Layer Security protocol securing HTTPS traffic against eavesdropping.', definitionHi: 'HTTPS ट्रैफ़िक को एन्क्रिप्ट करने वाला क्रिप्टोग्राफिक प्रोटोकॉल।' },
  { term: 'SHA-256', category: 'Cryptography', definition: '256-bit cryptographic hash function used to verify file and message integrity.', definitionHi: 'फाइल की अखंडता सत्यापित करने के लिए प्रयुक्त 256-बिट हैश।' },
  { term: 'SIEM', category: 'SOC', definition: 'Security Information and Event Management platform centralizing logs and alerts.', definitionHi: 'विभिन्न सिस्टम लॉग्स को एकत्रित करके अलर्ट दिखाने वाला प्लेटफॉर्म।' },
  { term: 'IOC', category: 'SOC', definition: 'Indicator of Compromise — forensic artifact (IP, domain, hash) showing intrusion.', definitionHi: 'संभावित साइबर हमले का संकेत देने वाला तकनीकी प्रमाण।' },
  { term: 'False Positive', category: 'SOC', definition: 'Security alert triggered by benign or authorized activity.', definitionHi: 'सामान्य या अधिकृत गतिविधि पर उत्पन्न गलत अलर्ट।' },
  { term: 'SQL Injection', category: 'Web Security', definition: 'Vulnerability where untrusted input alters SQL queries; stopped by parameterized queries.', definitionHi: 'अनसत्यापित इनपुट से डेटाबेस क्वेरी बदलने की कमजोरी।' },
  { term: 'XSS', category: 'Web Security', definition: 'Cross-Site Scripting — injecting untrusted scripts into pages viewed by other users.', definitionHi: 'वेब पेज में दुर्भावनापूर्ण स्क्रिप्ट डालना।' },
  { term: 'CSRF', category: 'Web Security', definition: 'Cross-Site Request Forgery — tricking an authenticated browser into forged actions.', definitionHi: 'लॉग-इन उपयोगकर्ता के ब्राउज़र से अनधिकृत अनुरोध भिजवाना।' },
  { term: 'IDOR', category: 'Web Security', definition: 'Insecure Direct Object Reference — accessing another user’s record without ownership checks.', definitionHi: 'सर्वर पर ओनरशिप जांच न होने से अन्य उपयोगकर्ता का डेटा एक्सेस होना।' },
  { term: 'JWT', category: 'Web Security', definition: 'JSON Web Token — compact signed token whose Base64URL payload is publicly readable.', definitionHi: 'हस्ताक्षरित टोकन प्रारूप जिसका पेलोड Base64URL एन्कोडेड होता है।' },
  { term: 'Zero-Day', category: 'Threats', definition: 'Newly discovered vulnerability with no official vendor patch yet.', definitionHi: 'नई सुरक्षा कमजोरी जिसका पैच अभी उपलब्ध नहीं है।' },
  { term: 'Ransomware', category: 'Malware', definition: 'Malware that encrypts victim files and demands ransom for decryption keys.', definitionHi: 'ऐसा मैलवेयर जो फाइलों को एन्क्रिप्ट करके फिरौती मांगता है।' },
  { term: 'Least Privilege', category: 'Governance', definition: 'Granting only the minimal permissions necessary to complete a task.', definitionHi: 'केवल आवश्यक न्यूनतम अनुमतियाँ देना।' },
  { term: 'Chain of Custody', category: 'Forensics', definition: 'Documented chronological trail proving digital evidence remained unaltered.', definitionHi: 'डिजिटल साक्ष्य की अखंडता का क्रमबद्ध रिकॉर्ड।' },
  { term: 'Magic Bytes', category: 'Forensics', definition: 'Leading hexadecimal signature bytes identifying a file’s true binary format.', definitionHi: 'फाइल के शुरुआती हेक्साडेसिमल बाइट्स जो उसका वास्तविक प्रकार बताते हैं।' },
  { term: 'OSINT', category: 'Investigation', definition: 'Open-Source Intelligence — ethical analysis of publicly available information.', definitionHi: 'सार्वजनिक जानकारी का नैतिक विश्लेषण।' },
  { term: 'CERT-In', category: 'India Compliance', definition: 'Indian Computer Emergency Response Team — India’s national cybersecurity nodal agency.', definitionHi: 'भारत की राष्ट्रीय साइबर सुरक्षा प्रतिक्रिया एजेंसी।' },
];

export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  publishedDate: string;
  readMinutes: number;
  excerpt: string;
  content: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'starting-cybersecurity-in-india-2026',
    title: 'How Indian Students Can Build a Cybersecurity Career on a Zero Budget',
    category: 'Career Guide',
    publishedDate: 'November 2026',
    readMinutes: 5,
    excerpt: 'You do not need expensive bootcamps to master Linux, networking, Python, and SOC triage. Follow this structured roadmap.',
    content: `## Build Foundations Before Chasing Expensive Certifications

Hiring managers for entry-level **SOC Analyst** and **Security Engineer** roles test four practical skills:

1. **Linux Command Line Fluency**: Auditing \`/var/log/auth.log\`, chaining \`grep | sort | uniq\`, and locking down permissions.
2. **Computer Networking**: Understanding OSI layers, CIDR subnetting, DNS, TLS, and firewall policies.
3. **Python Automation**: Parsing JSON alerts, validating hashes, and extracting IOCs.
4. **Clear Incident Reporting**: Explaining what happened, proving it with log lines, and recommending practical remediation.`,
  },
  {
    slug: 'understanding-upi-qr-scams-india',
    title: 'Anatomy of UPI & QR Code Scams — and How to Protect Your Family',
    category: 'Cyber Awareness',
    publishedDate: 'November 2026',
    readMinutes: 4,
    excerpt: 'Why scammers send QR codes pretending to pay you and why calling 1930 quickly matters.',
    content: `## The One Rule Every Family Member Should Know

Entering your UPI PIN **always authorizes money leaving your account**. Receiving money requires only your UPI ID or phone number — never a PIN, never an OTP, and never a screen-sharing app.

If financial cyber fraud occurs, call **1930** immediately and lodge evidence on **cybercrime.gov.in**.`,
  },
  {
    slug: 'why-base64-is-not-encryption',
    title: 'Why Base64 Is Encoding, MD5 Is Legacy, and Passwords Need Slow Salted Hashes',
    category: 'Cryptography',
    publishedDate: 'November 2026',
    readMinutes: 6,
    excerpt: 'A practical breakdown of three cryptographic mistakes commonly spotted in beginner web applications.',
    content: `## Three Cryptography Rules for Developers

1. **Base64 provides zero confidentiality**: Anyone can decode it immediately without a secret key.
2. **MD5 is broken for security**: Use **SHA-256** or **SHA-512** for modern integrity checks.
3. **Passwords need slow, salted hashes**: Always use **Argon2id**, **scrypt**, or **bcrypt** on the backend.`,
  },
  {
    slug: 'reading-linux-auth-logs-like-a-soc-analyst',
    title: 'Reading /var/log/auth.log Like a Tier-1 SOC Analyst',
    category: 'SOC & Linux',
    publishedDate: 'November 2026',
    readMinutes: 5,
    excerpt: 'Use grep, cut, sort, uniq, and wc to spot SSH brute-force attempts and account compromises in seconds.',
    content: `## Turning Raw Text Logs Into Actionable Findings

\`\`\`bash
grep "Failed password" /var/log/auth.log | wc -l
grep "Accepted" /var/log/auth.log
\`\`\`

Always check for an **Accepted** event immediately following a burst of failures — that separates noisy scanning from an active compromise.`,
  },
];

export const PORT_DICTIONARY = [
  { port: 20, proto: 'TCP', service: 'FTP Data', risk: 'Unencrypted — prefer SFTP (22)' },
  { port: 21, proto: 'TCP', service: 'FTP Control', risk: 'Cleartext credentials — prefer SFTP' },
  { port: 22, proto: 'TCP', service: 'SSH / SFTP', risk: 'Secure when hardened with keys & MFA' },
  { port: 23, proto: 'TCP', service: 'Telnet', risk: 'Critical — completely unencrypted; disable' },
  { port: 25, proto: 'TCP', service: 'SMTP', risk: 'Require STARTTLS, SPF, DKIM, DMARC' },
  { port: 53, proto: 'UDP/TCP', service: 'DNS', risk: 'Monitor for DNS tunneling & open resolvers' },
  { port: 67, proto: 'UDP', service: 'DHCP Server', risk: 'Protect LAN with DHCP snooping' },
  { port: 80, proto: 'TCP', service: 'HTTP', risk: 'Unencrypted — redirect to HTTPS (443)' },
  { port: 110, proto: 'TCP', service: 'POP3', risk: 'Unencrypted mail — use POP3S (995)' },
  { port: 123, proto: 'UDP', service: 'NTP', risk: 'Keep patched against amplification' },
  { port: 143, proto: 'TCP', service: 'IMAP', risk: 'Unencrypted mail — use IMAPS (993)' },
  { port: 161, proto: 'UDP', service: 'SNMP', risk: 'Use SNMPv3 authPriv; never public v1/v2c' },
  { port: 389, proto: 'TCP', service: 'LDAP', risk: 'Use LDAPS (636) or StartTLS' },
  { port: 443, proto: 'TCP', service: 'HTTPS', risk: 'Encrypted web traffic (TLS 1.2/1.3)' },
  { port: 445, proto: 'TCP', service: 'SMB', risk: 'High risk if exposed to internet; internal only' },
  { port: 587, proto: 'TCP', service: 'SMTP Submission', risk: 'Authenticated mail submission with TLS' },
  { port: 636, proto: 'TCP', service: 'LDAPS', risk: 'Encrypted directory service' },
  { port: 1433, proto: 'TCP', service: 'MS SQL Server', risk: 'Restrict to internal application subnet' },
  { port: 3306, proto: 'TCP', service: 'MySQL', risk: 'Restrict to private network / socket' },
  { port: 3389, proto: 'TCP', service: 'RDP', risk: 'High brute-force target — place behind VPN' },
  { port: 5432, proto: 'TCP', service: 'PostgreSQL', risk: 'Restrict to backend VPC / Auth Proxy' },
  { port: 6379, proto: 'TCP', service: 'Redis', risk: 'Never expose publicly without auth/TLS' },
  { port: 8080, proto: 'TCP', service: 'HTTP Alternate', risk: 'Common dev/proxy port; restrict access' },
];

export const HTTP_STATUS_DICTIONARY = [
  { code: 200, name: 'OK', category: '2xx Success', meaning: 'Request succeeded cleanly.' },
  { code: 201, name: 'Created', category: '2xx Success', meaning: 'New resource created on the server.' },
  { code: 204, name: 'No Content', category: '2xx Success', meaning: 'Succeeded with empty response body.' },
  { code: 301, name: 'Moved Permanently', category: '3xx Redirect', meaning: 'Permanent redirect (e.g., HTTP -> HTTPS).' },
  { code: 302, name: 'Found', category: '3xx Redirect', meaning: 'Temporary redirect; watch for open-redirect bugs.' },
  { code: 304, name: 'Not Modified', category: '3xx Redirect', meaning: 'Client cached version is still valid.' },
  { code: 400, name: 'Bad Request', category: '4xx Client Error', meaning: 'Malformed syntax or failed input validation.' },
  { code: 401, name: 'Unauthorized', category: '4xx Client Error', meaning: 'Authentication required or token invalid.' },
  { code: 403, name: 'Forbidden', category: '4xx Client Error', meaning: 'Authenticated, but lacks required role/permission.' },
  { code: 404, name: 'Not Found', category: '4xx Client Error', meaning: 'Resource does not exist.' },
  { code: 405, name: 'Method Not Allowed', category: '4xx Client Error', meaning: 'HTTP verb not permitted on this endpoint.' },
  { code: 429, name: 'Too Many Requests', category: '4xx Client Error', meaning: 'Rate limit exceeded (protects against brute force).' },
  { code: 500, name: 'Internal Server Error', category: '5xx Server Error', meaning: 'Unhandled backend error — never leak stack traces.' },
  { code: 502, name: 'Bad Gateway', category: '5xx Server Error', meaning: 'Upstream service returned invalid response.' },
  { code: 503, name: 'Service Unavailable', category: '5xx Server Error', meaning: 'Server temporarily overloaded or in maintenance.' },
];

export const FAQ_ITEMS = [
  {
    q: 'Is Cybersmart India really 100% free?',
    a: 'Yes. Every course, browser lab, Linux simulator, Python playground, CTF challenge, SOC scenario, and security utility tool on Cybersmart India is completely free for students with zero paywalls or subscriptions.',
  },
  {
    q: 'Are the Linux terminal and hacking labs connected to real servers?',
    a: 'No. All practical environments run safely as browser-based simulations using fictional scenarios and documentation-reserved IP ranges (RFC 5737). They are clearly labeled as educational simulators, never real external targets.',
  },
  {
    q: 'Does Cybersmart India support Hindi?',
    a: 'Yes. You can switch the interface between English and हिन्दी anytime, and courses include Hindi explanations and bilingual quiz support.',
  },
  {
    q: 'Are Cybersmart India certificates government-accredited?',
    a: 'No. Certificates issued by Cybersmart India are platform-issued course completion certificates verifying that you completed all required lessons and assessments on our platform, verifiable via unique ID and QR code.',
  },
  {
    q: 'Do you store passwords or files I enter into the Cyber Tools?',
    a: 'No. All 32 cybersecurity tools execute 100% locally inside your browser without transmitting inputs to external servers.',
  },
];
