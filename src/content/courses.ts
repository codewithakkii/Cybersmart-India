export interface LessonKnowledgeCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  slug: string;
  title: string;
  titleHi: string;
  durationMinutes: number;
  summaryHi: string;
  contentEn: string;
  contentHi?: string;
  practiceLink?: string;
  practiceLabel?: string;
  knowledgeCheck: LessonKnowledgeCheck;
}

export interface CourseModule {
  id: string;
  title: string;
  titleHi: string;
  lessons: CourseLesson[];
}

export interface Course {
  slug: string;
  title: string;
  titleHi: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  thumbnail: string;
  shortDescription: string;
  shortDescriptionHi: string;
  fullDescription: string;
  prerequisites: string[];
  objectives: string[];
  certificateEligible: boolean;
  status: 'published' | 'draft';
  modules: CourseModule[];
}

const IMG_HERO = '/src/assets/images/hero_cyber_workbench_1795717843034.jpg';
const IMG_LINUX = '/src/assets/images/course_linux_network_1795717844643.jpg';
const IMG_SOC = '/src/assets/images/course_soc_forensics_1795717843035.jpg';

export const COURSES: Course[] = [
  {
    slug: 'cybersecurity-fundamentals',
    title: 'Cybersecurity Fundamentals',
    titleHi: 'साइबर सुरक्षा के मूल सिद्धांत',
    category: 'Cybersecurity Fundamentals',
    difficulty: 'Beginner',
    estimatedHours: 6,
    thumbnail: IMG_HERO,
    shortDescription: 'Build a rock-solid foundation in the CIA Triad, threat actors, authentication, malware, firewalls, encryption, and ethical responsibility.',
    shortDescriptionHi: 'CIA ट्रायड, साइबर खतरे, ऑथेंटिकेशन, मैलवेयर, फ़ायरवॉल, एन्क्रिप्शन और नैतिक ज़िम्मेदारी की मजबूत समझ बनाएं।',
    fullDescription: 'Designed specifically for students starting from scratch. Every module pairs clear security models with practical Indian and global defensive examples, security warnings, and interactive knowledge checks.',
    prerequisites: ['No prior security experience required'],
    objectives: [
      'Apply Confidentiality, Integrity, and Availability to real systems',
      'Distinguish vulnerabilities, threats, and business risks',
      'Implement strong authentication, password hygiene, and MFA',
      'Recognize phishing, social engineering, and malware families',
      'Follow responsible disclosure and lawful cybersecurity practices',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'cf-m1',
        title: 'Module 1: Core Security Foundations',
        titleHi: 'मॉड्यूल 1: सुरक्षा की बुनियाद',
        lessons: [
          {
            slug: 'intro-to-cybersecurity',
            title: 'Introduction & Importance of Cybersecurity',
            titleHi: 'साइबर सुरक्षा का परिचय और महत्व',
            durationMinutes: 12,
            summaryHi: 'साइबर सुरक्षा डिजिटल सिस्टम, नेटवर्क और डेटा को अनधिकृत पहुंच और हमलों से बचाने की प्रक्रिया है। भारत के डिजिटल भुगतान (UPI, आधार, बैंकिंग) की सुरक्षा के लिए यह अत्यंत आवश्यक है।',
            contentEn: `## Why Cybersecurity Matters Today

Cybersecurity is the practice of protecting computer systems, networks, applications, and data from unauthorized access, disruption, or theft.

In India, rapid digital adoption—across **UPI payments**, digital governance portals, cloud startups, and university campuses—means every software developer and student needs baseline security literacy.

### Key Pillars of Security Engineering
- **Prevention**: Reducing attack surface through patching, least privilege, and secure coding.
- **Detection**: Monitoring authentication, network, and endpoint logs to spot anomalies early.
- **Response & Recovery**: Containing incidents cleanly and restoring verified backups.

> **Security Note**: Cybersecurity is a defensive discipline. Even offensive testing ("ethical hacking") exists strictly to help system owners find and fix weaknesses with explicit written authorization.`,
            contentHi: `## आज साइबर सुरक्षा क्यों ज़रूरी है?

साइबर सुरक्षा कंप्यूटर सिस्टम, नेटवर्क, एप्लिकेशन और डेटा को अनधिकृत पहुंच, रुकावट या चोरी से बचाने का अभ्यास है।

भारत में **UPI भुगतान**, डिजिटल बैंकिंग और क्लाउड सेवाओं के तेज़ विस्तार के कारण प्रत्येक छात्र और डेवलपर के लिए साइबर सुरक्षा की बुनियादी समझ आवश्यक हो गई है।

### सुरक्षा के तीन मुख्य स्तंभ
- **रोकथाम (Prevention)**: नियमित अपडेट, मजबूत पासवर्ड और सुरक्षित कोडिंग।
- **पहचान (Detection)**: लॉग्स की निगरानी करके संदिग्ध गतिविधि को समय पर पकड़ना।
- **प्रतिक्रिया (Response)**: घटना को नियंत्रित करना और सुरक्षित बैकअप से सिस्टम बहाल करना।`,
            knowledgeCheck: {
              question: 'What is the primary purpose of authorized ethical security testing?',
              options: [
                'To help system owners identify and remediate weaknesses with permission',
                'To test random public websites without asking the owner',
                'To bypass encryption on personal accounts',
                'To disable system logging',
              ],
              correctIndex: 0,
              explanation: 'Authorized ethical testing strictly requires written permission and aims to strengthen defensive posture.',
            },
          },
          {
            slug: 'cia-triad',
            title: 'The CIA Triad: Confidentiality, Integrity & Availability',
            titleHi: 'CIA ट्रायड: गोपनीयता, अखंडता और उपलब्धता',
            durationMinutes: 15,
            summaryHi: 'CIA ट्रायड के तीन सिद्धांत हैं: Confidentiality (केवल अधिकृत व्यक्ति डेटा देखे), Integrity (डेटा में अनधिकृत बदलाव न हो), और Availability (सेवा समय पर उपलब्ध रहे)।',
            contentEn: `## Understanding the CIA Triad

Every security control maps back to one or more elements of the **CIA Triad**:

| Principle | Core Question | Example Controls |
| :--- | :--- | :--- |
| **Confidentiality** | Who is allowed to read this data? | TLS encryption, AES-256, RBAC, MFA |
| **Integrity** | Has this data been altered or tampered with? | SHA-256 hashes, digital signatures, Git commit signing |
| **Availability** | Can authorized users access the service reliably? | Backups, DDoS rate limiting, redundant servers |

### Real-World Example
If an attacker alters exam grades in a college portal database, that is primarily an **Integrity** breach. If they copy student Aadhaar records, that is a **Confidentiality** breach. If they flood the portal with traffic so students cannot download admit cards, that is an **Availability** breach.`,
            practiceLink: '/tools/sha256-generator',
            practiceLabel: 'Test Integrity with SHA-256 Tool',
            knowledgeCheck: {
              question: 'Verifying a downloaded Linux ISO with a SHA-256 checksum primarily protects which CIA principle?',
              options: ['Integrity', 'Availability', 'Confidentiality', 'Non-repudiation only'],
              correctIndex: 0,
              explanation: 'Cryptographic hashes detect even a single-bit alteration, verifying data integrity.',
            },
          },
          {
            slug: 'threats-actors-risks',
            title: 'Threats, Vulnerabilities, Risks & Threat Actors',
            titleHi: 'खतरे, कमजोरियाँ, जोखिम और थ्रेट एक्टर्स',
            durationMinutes: 15,
            summaryHi: 'Vulnerability सिस्टम की कमजोरी है, Threat वह शक्ति है जो इसका लाभ उठा सकती है, और Risk संभावित नुकसान की संभावना और प्रभाव का संयोजन है।',
            contentEn: `## Separating Vulnerability, Threat, and Risk

Students often confuse these three terms. Memorize this formula:

\`\`\`text
Risk = Likelihood(Threat exploiting Vulnerability) × Business Impact
\`\`\`

- **Vulnerability**: A weakness in software, configuration, or human process (e.g., an unpatched web server or weak default password).
- **Threat**: A potential cause of an unwanted incident (e.g., credential-stuffing bots, ransomware operators, hardware failure).
- **Risk**: The measurable probability and impact if a threat exploits a vulnerability.

### Threat Actor Categories
1. **Cybercriminals**: Financially motivated (phishing, ransomware, UPI/KYC scams).
2. **Nation-State / APT Groups**: Highly resourced espionage or critical-infrastructure operations.
3. **Insider Threats**: Current or former insiders misusing authorized access (malicious or accidental).
4. **Hacktivists**: Ideologically driven disruption or defacement.`,
            knowledgeCheck: {
              question: 'An unpatched OpenSSH service running with a default password is an example of a:',
              options: ['Vulnerability', 'Firewall policy', 'Threat actor', 'Cryptographic salt'],
              correctIndex: 0,
              explanation: 'A weakness in software or configuration that can be exploited is a vulnerability.',
            },
          },
          {
            slug: 'authentication-passwords-mfa',
            title: 'Authentication, Authorization, Passwords & MFA',
            titleHi: 'ऑथेंटिकेशन, ऑथराइजेशन, पासवर्ड और MFA',
            durationMinutes: 16,
            summaryHi: 'Authentication आपकी पहचान सत्यापित करता है (आप कौन हैं), जबकि Authorization यह तय करता है कि आप क्या कर सकते हैं। MFA पासवर्ड चोरी होने पर भी खाते को बचाता है।',
            contentEn: `## AuthN vs AuthZ

- **Authentication (AuthN)**: Proving *who* you are (password, passkey, hardware token).
- **Authorization (AuthZ)**: Determining *what* you are permitted to access (student vs. administrator role).

### Multi-Factor Authentication (MFA) Factors
1. **Something you know**: Passphrase or PIN.
2. **Something you have**: Authenticator app (TOTP), FIDO2 hardware security key.
3. **Something you are**: Biometrics (fingerprint, Face ID).

### Password Best Practices
- Use **passphrases of 14+ characters** and never reuse passwords across sites.
- Use a reputable password manager so every account has a unique random credential.
- Prefer **TOTP authenticator apps or passkeys** over SMS OTP where available.`,
            practiceLink: '/tools/password-generator',
            practiceLabel: 'Try Secure Password Generator',
            knowledgeCheck: {
              question: 'Checking whether a signed-in user has the "admin" role before allowing course deletion is:',
              options: ['Authorization', 'Authentication', 'Encoding', 'Subnetting'],
              correctIndex: 0,
              explanation: 'Authorization enforces permissions and roles after identity has been authenticated.',
            },
          },
        ],
      },
      {
        id: 'cf-m2',
        title: 'Module 2: Attacks, Defenses & Ethics',
        titleHi: 'मॉड्यूल 2: हमले, सुरक्षा उपाय और नैतिकता',
        lessons: [
          {
            slug: 'social-engineering-phishing',
            title: 'Social Engineering & Phishing Awareness',
            titleHi: 'सोशल इंजीनियरिंग और फ़िशिंग जागरूकता',
            durationMinutes: 14,
            summaryHi: 'फ़िशिंग और सोशल इंजीनियरिंग तकनीकी कमजोरी के बजाय मानव मनोविज्ञान (डर, जल्दबाजी, लालच) का फायदा उठाते हैं।',
            contentEn: `## How Social Engineering Works

Attackers often bypass firewalls entirely by persuading a human to click a link, share an OTP, or approve a fake payment request.

### Red Flags to Spot Immediately
- **Artificial Urgency**: "Your KYC will be blocked in 2 hours — click now!"
- **Sender vs. Reply-To Mismatch**: Display name says "Bank Support", actual domain is \`support-verify-login.example\`.
- **Lookalike Domains**: Subtle typos (\`rn\` instead of \`m\`, or Punycode \`xn--\`).
- **Requests for OTP / UPI PIN**: No bank, government office, or delivery agent ever needs your UPI PIN to *receive* money.

> **Verify Out-of-Band**: Always navigate directly to the official app or call the printed helpline number rather than clicking links in messages.`,
            practiceLink: '/tools/phishing-analyzer',
            practiceLabel: 'Inspect Headers in Phishing Analyzer',
            knowledgeCheck: {
              question: 'Why do attackers add strict deadlines like "Account suspended in 30 minutes" in phishing emails?',
              options: [
                'To trigger panic and stop the victim from verifying carefully',
                'Because email servers automatically delete messages after 30 minutes',
                'To improve SPF alignment',
                'To encrypt the attachment',
              ],
              correctIndex: 0,
              explanation: 'Manufactured urgency suppresses critical thinking and verification.',
            },
          },
          {
            slug: 'malware-firewalls-encryption',
            title: 'Malware Fundamentals, Firewalls & Encryption Basics',
            titleHi: 'मैलवेयर, फ़ायरवॉल और एन्क्रिप्शन की मूल बातें',
            durationMinutes: 18,
            summaryHi: 'मैलवेयर (रैंसमवेयर, ट्रोजन, स्पाइवेयर) से बचाव के लिए फ़ायरवॉल नेटवर्क ट्रैफ़िक को फ़िल्टर करता है और एन्क्रिप्शन डेटा को गोपनीय रखता है।',
            contentEn: `## Common Malware Families
- **Ransomware**: Encrypts files and demands payment; defeated primarily by offline immutable backups.
- **Trojan**: Disguises itself as legitimate software (cracked apps, fake PDF viewers).
- **Spyware / Infostealer**: Harvests browser cookies, saved passwords, and keystrokes.
- **Worm**: Self-propagates across unpatched network services without user clicks.

## Defensive Layers (Defense in Depth)
1. **Firewalls**: Enforce network allow/deny rules on IPs, protocols, and ports (default implicit deny).
2. **Encryption**: Protects data **in transit** (TLS 1.3 / HTTPS) and **at rest** (AES-256 full-disk encryption).
3. **Least Privilege**: Run daily accounts as standard users, not root/Administrator.`,
            knowledgeCheck: {
              question: 'Which control is the single most reliable safeguard for recovering files after a ransomware attack?',
              options: [
                'Tested, offline (immutable) backups',
                'Paying the attacker quickly',
                'Using Base64 encoding on documents',
                'Disabling the firewall',
              ],
              correctIndex: 0,
              explanation: 'Offline, verified backups allow clean system restoration without paying ransom.',
            },
          },
          {
            slug: 'incident-response-ethics-careers',
            title: 'Incident Response, Responsible Disclosure & Careers',
            titleHi: 'इंसिडेंट रिस्पॉन्स, जिम्मेदार प्रकटीकरण और करियर',
            durationMinutes: 16,
            summaryHi: 'इंसिडेंट रिस्पॉन्स के 6 चरण (Preparation से Lessons Learned तक) और भारतीय साइबर कानून (IT Act 2000) व CERT-In के प्रति जिम्मेदारी।',
            contentEn: `## Incident Response Lifecycle (NIST / SANS)
1. **Preparation**: Playbooks, logging, backups, and team contacts.
2. **Identification**: Triaging alerts and confirming scope.
3. **Containment**: Isolating affected hosts without destroying volatile evidence.
4. **Eradication**: Removing persistence mechanisms and patching root causes.
5. **Recovery**: Restoring clean services and monitoring closely.
6. **Lessons Learned**: Updating detections and processes.

## Legal & Ethical Responsibilities in India
Under India's **Information Technology Act, 2000** (Section 43 & Section 66), unauthorized access to any computer system is a punishable offense. Always practice exclusively in legal labs, authorized bug bounty programs, or **CERT-In** coordinated vulnerability disclosure channels.`,
            knowledgeCheck: {
              question: 'In the Incident Response lifecycle, isolating a compromised laptop from the network happens during:',
              options: ['Containment', 'Preparation', 'Lessons Learned', 'Marketing'],
              correctIndex: 0,
              explanation: 'Containment stops an active threat from spreading laterally while preserving evidence.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'linux-fundamentals',
    title: 'Linux Fundamentals',
    titleHi: 'लिनक्स फंडामेंटल्स',
    category: 'Linux Fundamentals',
    difficulty: 'Beginner',
    estimatedHours: 8,
    thumbnail: IMG_LINUX,
    shortDescription: 'Master the Linux filesystem, navigation, text search, pipes, redirection, permissions, processes, and log investigation inside our browser terminal.',
    shortDescriptionHi: 'लिनक्स फाइल सिस्टम, नेविगेशन, grep, पाइप्स, अनुमतियाँ (chmod), प्रोसेस और लॉग जांच का ब्राउज़र टर्मिनल में व्यावहारिक अभ्यास करें।',
    fullDescription: 'Most cloud servers, firewalls, containers, and security workstations run Linux. Every lesson in this course connects directly to guided missions inside our browser-based Linux Virtual File System simulator.',
    prerequisites: ['Cybersecurity Fundamentals (recommended)'],
    objectives: [
      'Navigate the Linux FHS hierarchy (/etc, /var/log, /home, /tmp)',
      'Search and process logs with grep, find, cut, sort, uniq, and wc',
      'Audit and harden file permissions with chmod and ownership metadata',
      'Combine commands cleanly with pipes (|) and redirection (>, >>)',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'lx-m1',
        title: 'Module 1: Filesystem & Essential Navigation',
        titleHi: 'मॉड्यूल 1: फाइल सिस्टम और नेविगेशन',
        lessons: [
          {
            slug: 'linux-filesystem-hierarchy',
            title: 'Linux Distributions & File System Hierarchy',
            titleHi: 'लिनक्स डिस्ट्रीब्यूशन और फाइल सिस्टम संरचना',
            durationMinutes: 15,
            summaryHi: 'लिनक्स में सब कुछ "/" (root) से शुरू होता है। /etc में कॉन्फ़िगरेशन, /var/log में सिस्टम लॉग्स और /home में यूजर फाइलें रहती हैं।',
            contentEn: `## The Linux Filesystem Hierarchy Standard (FHS)

Unlike Windows drive letters (\`C:\\\`), Linux organizes everything under a single root directory \`/\`:

| Directory | Purpose | Security Relevance |
| :--- | :--- | :--- |
| \`/home/<user>\` | User personal files | User scripts, SSH keys (\`.ssh\`) |
| \`/etc\` | System-wide configuration | \`/etc/passwd\`, \`/etc/hosts\`, SSH configs |
| \`/var/log\` | System & service logs | \`auth.log\`, \`syslog\` for intrusion detection |
| \`/tmp\` | World-writable temporary files | Often abused for staging; monitor closely |
| \`/usr/bin\` | Standard user binaries | Core CLI utilities |

Try running \`tree /\` or \`ls -la /etc\` inside the Cybersmart Linux Simulator.`,
            practiceLink: '/labs/terminal',
            practiceLabel: 'Open Linux Terminal Simulator',
            knowledgeCheck: {
              question: 'Which Linux directory stores authentication and system security logs such as auth.log?',
              options: ['/var/log', '/usr/bin', '/tmp', '/dev/null'],
              correctIndex: 0,
              explanation: '/var/log holds variable log files generated by the OS and system daemons.',
            },
          },
          {
            slug: 'navigation-and-files',
            title: 'Directory Navigation, Hidden Files & File Management',
            titleHi: 'डायरेक्टरी नेविगेशन, छुपी हुई फाइलें और प्रबंधन',
            durationMinutes: 18,
            summaryHi: 'pwd, cd, ls -la, mkdir, touch, cp, mv और rm कमांड्स से लिनक्स में फाइलों और डायरेक्टरी को नियंत्रित करें।',
            contentEn: `## Essential Navigation Commands

\`\`\`bash
pwd                 # Print current working directory
ls -la              # Long list including hidden dotfiles (starting with .)
cd /var/log         # Absolute path navigation
cd ..               # Move up one parent directory
mkdir -p audit/2026 # Create nested directories
cp notes.txt backup.txt
mv old.txt new.txt
\`\`\`

### Hidden Files in Linux
Any file starting with a dot \`.\` (like \`.bashrc\` or \`.secret_note\`) is hidden from plain \`ls\`. Always pass \`-a\` when auditing a directory!`,
            practiceLink: '/labs/terminal',
            practiceLabel: 'Complete Hidden File Mission',
            knowledgeCheck: {
              question: 'Which flag makes "ls" display hidden dotfiles starting with a period (.)?',
              options: ['-a', '-r', '-h', '-t'],
              correctIndex: 0,
              explanation: 'ls -a ("all") includes directory entries whose names begin with a dot.',
            },
          },
          {
            slug: 'reading-searching-logs',
            title: 'Reading & Searching Files with cat, head, tail, grep & find',
            titleHi: 'cat, head, tail, grep और find से फाइल और लॉग खोजें',
            durationMinutes: 20,
            summaryHi: 'सुरक्षा लॉग्स में हमलावर के IP पते या संदिग्ध कीवर्ड खोजने के लिए grep और find सबसे महत्वपूर्ण कमांड हैं।',
            contentEn: `## Hunting Indicators in Log Files

Security analysts spend hours inspecting logs. Master these filters:

\`\`\`bash
head -n 5 /var/log/auth.log
tail -n 5 /var/log/auth.log
grep -i "failed password" /var/log/auth.log
grep -n "203.0.113.45" /var/log/auth.log
find /home/student/labs -name "*.txt" -type f
\`\`\`

- \`grep -i\`: Case-insensitive search
- \`grep -n\`: Show matching line numbers
- \`grep -c\`: Count matching lines only`,
            practiceLink: '/labs/terminal',
            practiceLabel: 'Practice grep on auth.log',
            knowledgeCheck: {
              question: 'Which command searches recursively inside /home/student for any file named flag.txt?',
              options: [
                'find /home/student -name flag.txt',
                'pwd /home/student flag.txt',
                'chmod flag.txt /home/student',
                'whoami flag.txt',
              ],
              correctIndex: 0,
              explanation: 'find traverses directories recursively and filters entries by -name or -type.',
            },
          },
        ],
      },
      {
        id: 'lx-m2',
        title: 'Module 2: Permissions, Pipes & Process Security',
        titleHi: 'मॉड्यूल 2: अनुमतियाँ, पाइप्स और प्रोसेस सुरक्षा',
        lessons: [
          {
            slug: 'permissions-ownership-chmod',
            title: 'File Permissions, Ownership & chmod',
            titleHi: 'फाइल अनुमतियाँ, ओनरशिप और chmod',
            durationMinutes: 20,
            summaryHi: 'लिनक्स में r (4), w (2), x (1) अनुमतियाँ Owner, Group और Others के लिए सेट की जाती हैं। प्राइवेट की फाइलों के लिए chmod 600 आवश्यक है।',
            contentEn: `## Understanding Linux Permission Bits

In \`ls -l\`, a permission string like \`-rwxr-xr--\` breaks down into 4 sections:
1. File type (\`-\` regular file, \`d\` directory)
2. **Owner (u)**: \`rwx\` = 4 + 2 + 1 = **7**
3. **Group (g)**: \`r-x\` = 4 + 0 + 1 = **5**
4. **Others (o)**: \`r--\` = 4 + 0 + 0 = **4**

### Common Security Modes
- \`chmod 600 id_rsa\`: Owner read/write only (\`-rw-------\`). Required for SSH private keys!
- \`chmod 644 config.txt\`: Owner read/write, everyone else read-only.
- \`chmod 755 script.sh\`: Executable script readable by all, writable only by owner.`,
            practiceLink: '/labs/terminal',
            practiceLabel: 'Practice chmod 600 Mission',
            knowledgeCheck: {
              question: 'What octal chmod permission grants Read & Write to the owner only, and zero access to group or others?',
              options: ['600', '777', '644', '755'],
              correctIndex: 0,
              explanation: '6 = r(4)+w(2) for owner; 0 for group; 0 for others -> -rw-------.',
            },
          },
          {
            slug: 'pipes-redirection-text',
            title: 'Pipes, Redirection & Text Processing Pipelines',
            titleHi: 'पाइप्स, रीडायरेक्शन और टेक्स्ट प्रोसेसिंग',
            durationMinutes: 18,
            summaryHi: 'पाइप (|) एक कमांड के आउटपुट को दूसरे के इनपुट में भेजता है, और > / >> आउटपुट को फाइल में सेव करते हैं।',
            contentEn: `## Chaining Commands Like a SOC Analyst

Linux utilities shine when chained with the pipe operator \`|\`:

\`\`\`bash
# Count failed logins from a suspicious IP
grep "203.0.113.45" /var/log/auth.log | wc -l

# Extract sorted unique usernames from /etc/passwd
cut -d: -f1 /etc/passwd | sort | uniq

# Save findings to a new file (>) or append (>>)
grep "ALERT" /var/log/auth.log > /home/student/alerts.txt
\`\`\`

> **Caution**: \`>\` overwrites an existing file completely, whereas \`>>\` safely appends to the end.`,
            practiceLink: '/labs/terminal',
            practiceLabel: 'Run Pipeline Missions',
            knowledgeCheck: {
              question: 'What is the difference between ">" and ">>" in shell redirection?',
              options: [
                '">" overwrites the target file; ">>" appends to the end of it',
                '">" sends errors only; ">>" deletes the file',
                'They behave identically',
                '">>" creates a directory',
              ],
              correctIndex: 0,
              explanation: 'Single > truncates/overwrites, while >> appends without erasing existing content.',
            },
          },
          {
            slug: 'processes-env-hashing',
            title: 'Processes, Environment Variables & Integrity Hashing',
            titleHi: 'प्रोसेस, एनवायरनमेंट वेरिएबल्स और हैशिंग',
            durationMinutes: 16,
            summaryHi: 'ps, top और kill से चलने वाले प्रोसेस की निगरानी करें तथा sha256sum से फाइल की सत्यता जांचें।',
            contentEn: `## Monitoring Processes & Verifying Integrity

\`\`\`bash
ps                      # Snapshot of running processes
kill 1337               # Terminate a process by PID
env                     # Inspect environment variables
sha256sum integrity.txt # Compute SHA-256 cryptographic digest
\`\`\`

Never store production passwords or secret API keys inside world-readable scripts or shell history!`,
            knowledgeCheck: {
              question: 'Which command displays a list of running processes along with their PIDs?',
              options: ['ps', 'mkdir', 'chmod', 'basename'],
              correctIndex: 0,
              explanation: 'ps reports a snapshot of active processes and their process IDs (PIDs).',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'computer-networking',
    title: 'Computer Networking',
    titleHi: 'कंप्यूटर नेटवर्किंग',
    category: 'Computer Networking',
    difficulty: 'Beginner',
    estimatedHours: 7,
    thumbnail: IMG_LINUX,
    shortDescription: 'Understand OSI & TCP/IP models, IPv4/IPv6 addressing, CIDR subnetting, TCP vs UDP, common ports, DNS, HTTP/HTTPS, TLS, and firewalls.',
    shortDescriptionHi: 'OSI और TCP/IP मॉडल, IPv4/IPv6, सबनेटिंग, TCP बनाम UDP, पोर्ट नंबर, DNS, HTTPS और फ़ायरवॉल को गहराई से समझें।',
    fullDescription: 'You cannot defend a network you do not understand. Learn how packets travel from browser to server and verify concepts live inside the Interactive Networking Lab.',
    prerequisites: ['Basic familiarity with computers'],
    objectives: [
      'Map protocols and security controls to the 7-layer OSI model',
      'Calculate network, broadcast, and usable host ranges for CIDR subnets',
      'Identify well-known TCP/UDP service ports and secure alternatives',
      'Trace DNS resolution, TLS handshakes, routing, and firewall ACLs',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'net-m1',
        title: 'Module 1: Models, IP Addressing & Subnetting',
        titleHi: 'मॉड्यूल 1: नेटवर्क मॉडल, IP एड्रेस और सबनेटिंग',
        lessons: [
          {
            slug: 'osi-and-tcpip-models',
            title: 'OSI 7-Layer Model & TCP/IP Stack',
            titleHi: 'OSI 7-लेयर मॉडल और TCP/IP स्टैक',
            durationMinutes: 16,
            summaryHi: 'OSI मॉडल नेटवर्क संचार को 7 परतों (Physical से Application तक) में विभाजित करता है जिससे समस्या निवारण और सुरक्षा विश्लेषण आसान होता है।',
            contentEn: `## The 7 Layers of the OSI Model

| Layer | Name | Protocol / Example | Security Device / Concept |
| :--- | :--- | :--- | :--- |
| 7 | Application | HTTP, HTTPS, DNS, SSH | Web Application Firewall (WAF) |
| 6 | Presentation | TLS/SSL, UTF-8 | Encryption & Encoding |
| 5 | Session | NetBIOS, RPC | Session Token Management |
| 4 | Transport | TCP, UDP | Stateful Firewall (Port Filtering) |
| 3 | Network | IPv4, IPv6, ICMP | Routers, IPsec, Subnetting |
| 2 | Data Link | Ethernet, MAC, ARP | Switches, VLANs, Port Security |
| 1 | Physical | Fiber, Copper, Wi-Fi | Physical Access Controls |`,
            knowledgeCheck: {
              question: 'At which OSI layer do routers forward packets using IPv4/IPv6 addresses?',
              options: ['Layer 3 (Network)', 'Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 7 (Application)'],
              correctIndex: 0,
              explanation: 'Routers operate at Layer 3 (Network layer), making forwarding decisions based on IP addresses.',
            },
          },
          {
            slug: 'ipv4-ipv6-subnetting',
            title: 'IPv4, IPv6, MAC Addresses & CIDR Subnetting',
            titleHi: 'IPv4, IPv6, MAC एड्रेस और CIDR सबनेटिंग',
            durationMinutes: 22,
            summaryHi: 'IPv4 32-बिट और IPv6 128-बिट एड्रेस होते हैं। CIDR (/24, /25) नेटवर्क को छोटे सुरक्षित सबनेट में विभाजित करता है।',
            contentEn: `## CIDR Subnetting Made Practical

An IPv4 address has **32 bits** (4 octets). A CIDR prefix like \`192.168.10.0/24\` fixes the first 24 bits for the network and leaves \`32 - 24 = 8\` host bits:
- Total addresses = \`2^8 = 256\`
- Usable hosts = \`256 - 2 = 254\` (excluding network address \`.0\` and broadcast \`.255\`)

### Private IPv4 Ranges (RFC 1918)
- \`10.0.0.0/8\`
- \`172.16.0.0/12\`
- \`192.168.0.0/16\`

### Documentation-Reserved Ranges (RFC 5737)
In Cybersmart India labs, we use \`192.0.2.0/24\`, \`198.51.100.0/24\`, and \`203.0.113.0/24\` so no real external host is ever referenced.`,
            practiceLink: '/tools/subnet-calculator',
            practiceLabel: 'Practice in Subnet Calculator',
            knowledgeCheck: {
              question: 'How many usable host IPv4 addresses are available in a standard /25 subnet?',
              options: ['126', '254', '62', '510'],
              correctIndex: 0,
              explanation: 'A /25 leaves 7 host bits: 2^7 = 128 total addresses minus 2 (network & broadcast) = 126 usable.',
            },
          },
        ],
      },
      {
        id: 'net-m2',
        title: 'Module 2: Transport Protocols, Ports & Network Defense',
        titleHi: 'मॉड्यूल 2: प्रोटोकॉल, पोर्ट्स और नेटवर्क सुरक्षा',
        lessons: [
          {
            slug: 'tcp-udp-common-ports',
            title: 'TCP vs UDP & Essential Service Ports',
            titleHi: 'TCP बनाम UDP और प्रमुख सर्विस पोर्ट्स',
            durationMinutes: 16,
            summaryHi: 'TCP विश्वसनीय कनेक्शन (3-way handshake: SYN, SYN-ACK, ACK) बनाता है जबकि UDP तेज़ और कनेक्शनलेस होता है।',
            contentEn: `## TCP Three-Way Handshake
1. Client sends **SYN**
2. Server responds **SYN-ACK**
3. Client confirms **ACK**

## Must-Know Security Ports
| Port | Protocol | Service | Security Note |
| :--- | :--- | :--- | :--- |
| 22 | TCP | SSH | Encrypted remote admin (prefer key auth) |
| 53 | UDP/TCP | DNS | Domain lookup; monitor for tunneling |
| 80 | TCP | HTTP | Unencrypted — redirect to 443 |
| 443 | TCP | HTTPS | Encrypted web traffic (TLS) |
| 3389 | TCP | RDP | Never expose directly to the public internet |`,
            practiceLink: '/labs/networking',
            practiceLabel: 'Test Ports in Networking Lab',
            knowledgeCheck: {
              question: 'Which protocol uses a three-way handshake (SYN, SYN-ACK, ACK) to establish a reliable connection?',
              options: ['TCP', 'UDP', 'ICMP', 'ARP'],
              correctIndex: 0,
              explanation: 'TCP is connection-oriented and establishes state via SYN, SYN-ACK, ACK.',
            },
          },
          {
            slug: 'dns-http-https-tls-firewalls',
            title: 'DNS, HTTP/HTTPS, TLS & Firewall Rules',
            titleHi: 'DNS, HTTP/HTTPS, TLS और फ़ायरवॉल नियम',
            durationMinutes: 18,
            summaryHi: 'DNS डोमेन नाम को IP पते में बदलता है, TLS वेबसाइट ट्रैफिक को एन्क्रिप्ट करता है, और फ़ायरवॉल नियमों के आधार पर ट्रैफिक को ALLOW या DENY करता है।',
            contentEn: `## How Firewalls Evaluate Rules

Firewalls evaluate Access Control Lists (ACLs) **top-to-bottom** (first match wins), ending with an **Implicit Deny All** rule:

\`\`\`text
Rule 1: ALLOW TCP 443 from 192.168.10.0/24  (HTTPS allowed)
Rule 2: ALLOW UDP  53 from 192.168.10.0/24  (DNS allowed)
Rule 3: DENY  TCP 4444 from 0.0.0.0/0       (Block suspicious port)
Rule *: IMPLICIT DENY ANY                   (Default safe posture)
\`\`\`

Try editing firewall rules and tracing packets live in our **Networking Lab**.`,
            practiceLink: '/labs/networking',
            practiceLabel: 'Simulate Firewall ACLs',
            knowledgeCheck: {
              question: 'What happens to a packet that does not match any explicit ALLOW rule in a default-deny firewall?',
              options: [
                'It is dropped by the implicit deny rule',
                'It is automatically encrypted with TLS',
                'It is forwarded to port 80',
                'It converts from TCP to UDP',
              ],
              correctIndex: 0,
              explanation: 'Default-deny firewalls drop all traffic not explicitly permitted.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'python-for-cybersecurity',
    title: 'Python for Cybersecurity',
    titleHi: 'साइबर सुरक्षा के लिए पायथन',
    category: 'Python for Cybersecurity',
    difficulty: 'Intermediate',
    estimatedHours: 7,
    thumbnail: IMG_SOC,
    shortDescription: 'Automate security log parsing, password strength verification, hashing, JSON telemetry parsing, and regex extraction directly in your browser.',
    shortDescriptionHi: 'ब्राउज़र में सीधे लॉग पार्सिंग, पासवर्ड चेकिंग, हैशिंग, JSON विश्लेषण और Regex ऑटोमेशन सीखें।',
    fullDescription: 'Defensive security engineers use Python daily to parse gigabytes of logs, validate indicators, and automate alert triage. Run every example live inside our browser Python Playground.',
    prerequisites: ['Basic programming logic helpful but not mandatory'],
    objectives: [
      'Write clean Python functions, loops, dictionaries, and string parsers',
      'Extract suspicious IP addresses and failed logins using regular expressions',
      'Compute SHA-256 digests with Python hashlib and parse JSON alerts',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'py-m1',
        title: 'Module 1: Defensive Python Core',
        titleHi: 'मॉड्यूल 1: डिफेंसिव पायथन कोर',
        lessons: [
          {
            slug: 'python-security-basics',
            title: 'Python Syntax, Lists, Dictionaries & Password Checks',
            titleHi: 'पायथन सिंटैक्स, लिस्ट, डिक्शनरी और पासवर्ड जांच',
            durationMinutes: 18,
            summaryHi: 'पायथन की लिस्ट, डिक्शनरी और फ़ंक्शन का उपयोग करके सुरक्षित पासवर्ड पॉलिसी वैलिडेटर लिखें।',
            contentEn: `## Writing Defensive Validation Logic in Python

\`\`\`python
def is_strong_password(pwd: str) -> bool:
    has_upper = any(c.isupper() for c in pwd)
    has_digit = any(c.isdigit() for c in pwd)
    return len(pwd) >= 12 and has_upper and has_digit

print(is_strong_password("CyberSmart#2026"))  # True
\`\`\`

Run and modify this script in the **Python Playground** with automated test cases.`,
            practiceLink: '/labs/python',
            practiceLabel: 'Open Python Playground',
            knowledgeCheck: {
              question: 'Which Python data structure is best suited for counting failed login attempts per IP address?',
              options: ['Dictionary (dict)', 'Boolean (bool)', 'Float', 'NoneType'],
              correctIndex: 0,
              explanation: 'A dictionary maps each unique IP string key to its integer failure count in O(1) lookup time.',
            },
          },
          {
            slug: 'python-regex-log-analysis',
            title: 'Log Parsing, Regular Expressions & Failed Login Detection',
            titleHi: 'लॉग पार्सिंग, रेगुलर एक्सप्रेशन और ब्रूट-फोर्स पहचान',
            durationMinutes: 20,
            summaryHi: 'Python के re मॉड्यूल और डिक्शनरी का उपयोग करके auth.log से संदिग्ध IP पते निकालें।',
            contentEn: `## Detecting Brute-Force Patterns with Python

\`\`\`python
import re
from collections import Counter

logs = [
    "Failed password from 203.0.113.45",
    "Failed password from 203.0.113.45",
    "Accepted publickey from 198.51.100.14",
]

ip_pattern = re.compile(r"\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b")
counts = Counter()
for line in logs:
    if "Failed password" in line:
        match = ip_pattern.search(line)
        if match:
            counts[match.group(0)] += 1

print(dict(counts))
\`\`\``,
            practiceLink: '/labs/python',
            practiceLabel: 'Solve Log Analysis Exercises',
            knowledgeCheck: {
              question: 'Which standard Python library provides regular expression pattern matching?',
              options: ['re', 'math', 'turtle', 'random'],
              correctIndex: 0,
              explanation: 'Python’s built-in "re" module supports regex search, match, and findall operations.',
            },
          },
          {
            slug: 'python-hashing-json',
            title: 'Hashing with hashlib & JSON Telemetry Analysis',
            titleHi: 'hashlib से हैशिंग और JSON डेटा विश्लेषण',
            durationMinutes: 16,
            summaryHi: 'hashlib.sha256() और json.loads() की मदद से सुरक्षा अलर्ट और फाइल अखंडता की जांच स्वचालित करें।',
            contentEn: `## Integrity Verification & JSON Alerts

\`\`\`python
import hashlib, json

artifact = b"cybersmart-india-verified"
digest = hashlib.sha256(artifact).hexdigest()
print("SHA-256:", digest)

alert = json.loads('{"severity":"high","ip":"203.0.113.45"}')
print("Alert IP:", alert["ip"])
\`\`\`

> **Secure Coding Rule**: Never use \`eval()\` on untrusted JSON or log input — always use \`json.loads()\`.`,
            practiceLink: '/labs/python',
            practiceLabel: 'Run Hashing Exercise',
            knowledgeCheck: {
              question: 'Why must you use json.loads() instead of eval() when parsing untrusted security logs?',
              options: [
                'eval() can execute arbitrary malicious code, whereas json.loads() only parses data',
                'json.loads() encrypts the string automatically',
                'eval() does not support strings',
                'json.loads() requires paid licenses',
              ],
              correctIndex: 0,
              explanation: 'eval() executes arbitrary Python code and creates severe remote code execution risk.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'soc-analyst-training',
    title: 'SOC Analyst Training',
    titleHi: 'SOC एनालिस्ट प्रशिक्षण',
    category: 'SOC Analyst Training',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    thumbnail: IMG_SOC,
    shortDescription: 'Learn SIEM monitoring, alert triage, IOC identification, false-positive filtering, and structured incident reporting inside our SOC Simulator.',
    shortDescriptionHi: 'SIEM मॉनिटरिंग, अलर्ट ट्राइएज, IOC पहचान, फॉल्स पॉज़िटिव फ़िल्टरिंग और इंसिडेंट रिपोर्टिंग सीखें।',
    fullDescription: 'Step into the seat of a Tier-1 Security Operations Center analyst. Practice triaging realistic fictional alerts across authentication, DNS, firewall, and endpoint telemetry.',
    prerequisites: ['Cybersecurity Fundamentals', 'Computer Networking'],
    objectives: [
      'Classify security alerts by severity and true/false positive status',
      'Correlate Indicators of Compromise (IOCs) across multiple log sources',
      'Author structured incident reports with evidence and remediation',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'soc-m1',
        title: 'Module 1: Alert Triage & Log Correlation',
        titleHi: 'मॉड्यूल 1: अलर्ट ट्राइएज और लॉग विश्लेषण',
        lessons: [
          {
            slug: 'soc-fundamentals-siem',
            title: 'SOC Operations, SIEM Architecture & Alert Triage',
            titleHi: 'SOC संचालन, SIEM और अलर्ट ट्राइएज',
            durationMinutes: 16,
            summaryHi: 'SOC (Security Operations Center) 24/7 सुरक्षा निगरानी करता है और SIEM विभिन्न लॉग स्रोतों को एकत्रित करके अलर्ट उत्पन्न करता है।',
            contentEn: `## Inside a Security Operations Center (SOC)

A Tier-1 SOC Analyst monitors incoming alerts in a **SIEM** (Security Information and Event Management) platform and answers four questions:
1. **What happened?** (Authentication failure, suspicious DNS query, new admin user?)
2. **Who and what is affected?** (Username, host IP, service)
3. **Is it a True Positive or False Positive?** (Authorized maintenance vs. attack)
4. **What immediate action is needed?** (Block IP, reset credentials, escalate to Tier-2)`,
            practiceLink: '/labs/soc',
            practiceLabel: 'Launch SOC Simulator',
            knowledgeCheck: {
              question: 'An alert triggered by an authorized, scheduled IT vulnerability scan is classified as a:',
              options: ['Benign / False Positive', 'Critical Ransomware Outbreak', 'Zero-Day Kernel Exploit', 'Data Destruction Event'],
              correctIndex: 0,
              explanation: 'Expected authorized activity that triggers a detection rule is a false positive (benign true trigger).',
            },
          },
          {
            slug: 'iocs-and-incident-reporting',
            title: 'Indicators of Compromise (IOCs) & Incident Reporting',
            titleHi: 'IOCs की पहचान और इंसिडेंट रिपोर्ट लेखन',
            durationMinutes: 18,
            summaryHi: 'IP पते, डोमेन, फाइल हैश और संदिग्ध कमांड्स मुख्य IOC हैं। एक अच्छी रिपोर्ट में साक्ष्य, प्रभाव और सुधार के स्पष्ट कदम होते हैं।',
            contentEn: `## The Pyramid of Pain & IOCs

Common Indicators of Compromise include:
- **Network IOCs**: Suspicious destination IPs, unusual C2 domains, high-entropy DNS subdomains.
- **Host IOCs**: Malicious SHA-256 file hashes, unexpected scheduled tasks / cron jobs, newly created admin accounts.

### Writing a Clear Incident Report
Always document: **Timeline (UTC/IST)**, **Affected Assets**, **Correlated Log Evidence**, **Classification**, and **Concrete Remediation Steps**.`,
            practiceLink: '/labs/soc',
            practiceLabel: 'Submit a SOC Incident Report',
            knowledgeCheck: {
              question: 'Which of the following is an example of a Host-based Indicator of Compromise (IOC)?',
              options: [
                'An unauthorized cron job / scheduled task created at 02:14 UTC',
                'A standard HTTPS 200 OK homepage response',
                'A documented RFC 1918 subnet mask',
                'A user changing their theme preference',
              ],
              correctIndex: 0,
              explanation: 'Unexpected persistence mechanisms like unauthorized scheduled tasks are strong host IOCs.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'web-application-security',
    title: 'Web Application Security',
    titleHi: 'वेब एप्लिकेशन सुरक्षा',
    category: 'Web Application Security',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    thumbnail: IMG_HERO,
    shortDescription: 'Learn HTTP mechanics, cookies, OWASP Top 10 concepts (Injection, XSS, CSRF, IDOR), input validation, output encoding, and secure headers.',
    shortDescriptionHi: 'HTTP, कुकीज़, OWASP Top 10 (Injection, XSS, CSRF, IDOR), इनपुट वैलिडेशन और सिक्योर हेडर्स को समझें।',
    fullDescription: 'Defensive web security training for developers and students. Learn why vulnerabilities happen at the code level and how to fix them properly.',
    prerequisites: ['Computer Networking', 'Basic HTML/HTTP knowledge'],
    objectives: [
      'Secure session cookies using HttpOnly, Secure, and SameSite flags',
      'Prevent SQL Injection via parameterized queries and XSS via safe output encoding',
      'Enforce server-side ownership checks to eliminate IDOR flaws',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'web-m1',
        title: 'Module 1: OWASP Core Defenses',
        titleHi: 'मॉड्यूल 1: OWASP मुख्य सुरक्षा उपाय',
        lessons: [
          {
            slug: 'http-cookies-sessions',
            title: 'HTTP Security Headers, Cookies & Session Hardening',
            titleHi: 'HTTP सिक्योरिटी हेडर्स, कुकीज़ और सेशन सुरक्षा',
            durationMinutes: 16,
            summaryHi: 'HttpOnly, Secure और SameSite कुकी फ्लैग्स तथा Content-Security-Policy (CSP) वेब सत्र को चोरी होने से बचाते हैं।',
            contentEn: `## Securing Browser Sessions

| Control | Protection Provided |
| :--- | :--- |
| \`HttpOnly\` Cookie | Prevents JavaScript (\`document.cookie\`) from reading session tokens |
| \`Secure\` Cookie | Ensures cookie is sent only over encrypted HTTPS |
| \`SameSite\` Cookie | Mitigates Cross-Site Request Forgery (CSRF) |
| \`Content-Security-Policy\` | Restricts allowed script origins to mitigate XSS |`,
            knowledgeCheck: {
              question: 'Which cookie attribute prevents client-side JavaScript from reading the session cookie?',
              options: ['HttpOnly', 'Path', 'Max-Age', 'Domain'],
              correctIndex: 0,
              explanation: 'HttpOnly blocks access via document.cookie, reducing session hijacking impact from XSS.',
            },
          },
          {
            slug: 'injection-xss-idor-remediation',
            title: 'Preventing SQL Injection, XSS & IDOR',
            titleHi: 'SQL इंजेक्शन, XSS और IDOR से बचाव',
            durationMinutes: 20,
            summaryHi: 'पैरामीटराइज्ड क्वेरी से SQLi, सेफ आउटपुट एन्कोडिंग से XSS और सर्वर-साइड ओनरशिप चेक से IDOR को पूरी तरह रोका जा सकता है।',
            contentEn: `## Three Critical Flaws & Their Exact Fixes

1. **SQL Injection**: Never concatenate user strings into SQL. Always use **parameterized queries** or type-safe ORM query builders (e.g., Drizzle \`eq(users.id, id)\`).
2. **Cross-Site Scripting (XSS)**: Never inject untrusted input into \`innerHTML\` or \`dangerouslySetInnerHTML\`. Use framework text bindings and sanitize Markdown with DOMPurify.
3. **Broken Access Control (IDOR)**: Never trust a client-supplied \`userId\` alone — always verify on the server that \`resource.ownerUid === authenticatedUser.uid\`.`,
            knowledgeCheck: {
              question: 'What is the most reliable defense against SQL Injection?',
              options: [
                'Parameterized queries / prepared statements',
                'Hiding the SQL table name in CSS',
                'Base64-encoding the URL',
                'Using client-side alert boxes',
              ],
              correctIndex: 0,
              explanation: 'Parameterized queries strictly separate SQL code structure from user-supplied data values.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'cyber-awareness-india',
    title: 'Cyber Awareness & Online Safety (India)',
    titleHi: 'साइबर जागरूकता और ऑनलाइन सुरक्षा (भारत)',
    category: 'Cyber Awareness and Online Safety',
    difficulty: 'Beginner',
    estimatedHours: 4,
    thumbnail: IMG_HERO,
    shortDescription: 'Practical protection against UPI/QR fraud, fake job offers, digital arrest scams, phishing links, and official Indian cybercrime reporting.',
    shortDescriptionHi: 'UPI/QR धोखाधड़ी, नकली नौकरी ऑफर, फ़िशिंग लिंक से बचाव और भारत में साइबर क्राइम रिपोर्टिंग (1930 / cybercrime.gov.in) की सही जानकारी।',
    fullDescription: 'Essential everyday safety training crafted specifically for Indian students, families, and first-time internet users.',
    prerequisites: ['None — open to everyone'],
    objectives: [
      'Spot UPI collect-request scams and fake QR code payment traps',
      'Identify fake internship/job scams and impersonation calls',
      'Know the exact official Indian cybercrime reporting channels (1930 & cybercrime.gov.in)',
    ],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'ca-m1',
        title: 'Module 1: Everyday Digital Safety in India',
        titleHi: 'मॉड्यूल 1: भारत में दैनिक डिजिटल सुरक्षा',
        lessons: [
          {
            slug: 'upi-qr-and-job-scams',
            title: 'UPI Fraud, QR Code Scams & Fake Job Offers',
            titleHi: 'UPI धोखाधड़ी, QR कोड स्कैम और नकली नौकरी ऑफर',
            durationMinutes: 15,
            summaryHi: 'याद रखें: पैसे प्राप्त करने के लिए कभी भी UPI PIN नहीं डालना पड़ता और न ही कोई QR कोड स्कैन करना पड़ता है।',
            contentEn: `## Golden Rules of UPI & QR Safety

- **Receiving money NEVER requires entering your UPI PIN** or scanning a QR code. Entering your PIN always *debits* money from your account.
- **Beware of "Collect Requests"**: Scammers send a payment request disguised as a refund or prize.
- **Fake Internship / Job Scams**: Legitimate employers never ask students to pay "registration fees", "laptop security deposits", or "task recharge amounts" via Telegram/WhatsApp.
- **Impersonation / "Digital Arrest" Scams**: Indian police and courts do NOT conduct arrests over WhatsApp/Skype video calls or demand immediate money transfers to "verify" bank accounts.`,
            contentHi: `## UPI और QR सुरक्षा के सुनहरे नियम

- **पैसे प्राप्त करने के लिए कभी भी UPI PIN नहीं डालना होता** और न ही कोई QR कोड स्कैन करना पड़ता है। PIN डालने का मतलब हमेशा आपके खाते से पैसे कटना है।
- **नकली नौकरी/इंटर्नशिप स्कैम**: कोई भी वैध कंपनी नौकरी या इंटर्नशिप के नाम पर रजिस्ट्रेशन शुल्क या टेलीग्राम टास्क रिचार्ज नहीं मांगती।
- **"डिजिटल अरेस्ट" से सावधान**: भारतीय पुलिस या न्यायालय कभी भी वीडियो कॉल पर गिरफ्तारी नहीं करते और न ही जांच के नाम पर पैसे ट्रांसफर करवाते हैं।`,
            knowledgeCheck: {
              question: 'A buyer on a classifieds site sends you a QR code and asks you to scan it and enter your UPI PIN to receive ₹5,000. What will happen if you do?',
              options: [
                '₹5,000 will be debited FROM your bank account to the scammer',
                '₹5,000 will be credited to your account',
                'Your KYC will automatically update',
                'Nothing happens until you restart your phone',
              ],
              correctIndex: 0,
              explanation: 'Scanning a payment QR and entering your UPI PIN authorizes an outgoing debit, never an incoming credit.',
            },
          },
          {
            slug: 'reporting-cybercrime-india',
            title: 'Account Recovery, Privacy Hygiene & Reporting Cybercrime',
            titleHi: 'खाता रिकवरी, प्राइवेसी और साइबर क्राइम रिपोर्टिंग',
            durationMinutes: 12,
            summaryHi: 'वित्तीय धोखाधड़ी होने पर तुरंत राष्ट्रीय साइबर क्राइम हेल्पलाइन 1930 पर कॉल करें और cybercrime.gov.in पर शिकायत दर्ज करें।',
            contentEn: `## Official Cybercrime Reporting in India

If you or someone you know experiences financial cyber fraud, act within the **"Golden Hour"**:
1. Call the **National Cyber Crime Helpline: 1930** immediately to help freeze fraudulent fund movement.
2. File a formal complaint online at **https://cybercrime.gov.in** (National Cyber Crime Reporting Portal, Ministry of Home Affairs).
3. Contact your bank's official fraud helpline to block compromised cards/UPI handles.
4. Preserve all evidence: transaction UTR numbers, screenshots, phone numbers, and email headers.`,
            knowledgeCheck: {
              question: 'What is India’s official National Cyber Crime Helpline number for reporting financial cyber fraud?',
              options: ['1930', '101', '108', '139'],
              correctIndex: 0,
              explanation: '1930 is the official National Cyber Crime Helpline operated alongside cybercrime.gov.in.',
            },
          },
        ],
      },
    ],
  },
  // Additional curriculum tracks clearly marked draft/structured until full lessons are authored
  {
    slug: 'ethical-hacking-fundamentals',
    title: 'Ethical Hacking Fundamentals',
    titleHi: 'एथिकल हैकिंग फंडामेंटल्स',
    category: 'Ethical Hacking Fundamentals',
    difficulty: 'Intermediate',
    estimatedHours: 6,
    thumbnail: IMG_LINUX,
    shortDescription: 'Authorization, scope definition, controlled lab methodology, risk classification, and professional remediation reporting.',
    shortDescriptionHi: 'अधिकृत परीक्षण, स्कोप परिभाषा, नियंत्रित लैब पद्धति और पेशेवर रिपोर्ट लेखन।',
    fullDescription: 'Structured methodology for lawful security assessments using fictional targets and browser simulations.',
    prerequisites: ['Linux Fundamentals', 'Computer Networking'],
    objectives: ['Define legal scope and rules of engagement', 'Document risk severity and clear remediation steps'],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'eh-m1',
        title: 'Module 1: Ethics, Scope & Methodology',
        titleHi: 'मॉड्यूल 1: नैतिकता, स्कोप और पद्धति',
        lessons: [
          {
            slug: 'ethics-authorization-scope',
            title: 'Rules of Engagement, Scope & Responsible Disclosure',
            titleHi: 'नियम, स्कोप और जिम्मेदार प्रकटीकरण',
            durationMinutes: 15,
            summaryHi: 'किसी भी सुरक्षा परीक्षण से पहले लिखित अनुमति (Rules of Engagement) और स्पष्ट स्कोप अनिवार्य है।',
            contentEn: `## Scope & Authorization First

Never run active scans or tests against any domain, IP, or application without **explicit written authorization**.

### Five Phases of an Authorized Security Assessment
1. **Pre-Engagement & Scope**: Define allowed targets, testing hours, and emergency contacts.
2. **Reconnaissance & Enumeration**: Map authorized assets and exposed services.
3. **Vulnerability Analysis**: Validate real security impact safely.
4. **Evidence Collection**: Record clean, minimal proof without exfiltrating real user data.
5. **Reporting & Remediation**: Deliver actionable fixes prioritized by risk.`,
            knowledgeCheck: {
              question: 'What is mandatory BEFORE beginning any security test on an organization’s system?',
              options: [
                'Explicit written authorization and defined scope',
                'A dark terminal theme',
                'Public social media announcement',
                'Disabling HTTPS',
              ],
              correctIndex: 0,
              explanation: 'Written authorization and clear scope distinguish lawful ethical testing from illegal intrusion.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'cryptography-fundamentals',
    title: 'Cryptography Fundamentals',
    titleHi: 'क्रिप्टोग्राफी फंडामेंटल्स',
    category: 'Cryptography',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    thumbnail: IMG_SOC,
    shortDescription: 'Encoding vs encryption, symmetric & asymmetric ciphers, hashing, digital signatures, and secure key management.',
    shortDescriptionHi: 'एन्कोडिंग बनाम एन्क्रिप्शन, सिमेट्रिक/असिमेट्रिक क्रिप्टोग्राफी, हैशिंग और डिजिटल हस्ताक्षर।',
    fullDescription: 'Master practical cryptography fundamentals and avoid classic pitfalls like treating Base64 as encryption or MD5 as a password hash.',
    prerequisites: ['Cybersecurity Fundamentals'],
    objectives: ['Distinguish encoding, encryption, and hashing', 'Verify integrity with SHA-256 and understand TLS certificates'],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'cry-m1',
        title: 'Module 1: Encoding, Hashing & Encryption',
        titleHi: 'मॉड्यूल 1: एन्कोडिंग, हैशिंग और एन्क्रिप्शन',
        lessons: [
          {
            slug: 'encoding-vs-hashing-vs-encryption',
            title: 'Encoding vs. Hashing vs. Encryption',
            titleHi: 'एन्कोडिंग बनाम हैशिंग बनाम एन्क्रिप्शन',
            durationMinutes: 16,
            summaryHi: 'Encoding (Base64/Hex) बिना की के रिवर्सिबल है; Hashing (SHA-256) वन-वे है; Encryption (AES/RSA) सीक्रेट की के बिना नहीं पढ़ा जा सकता।',
            contentEn: `## Never Confuse These Three

| Mechanism | Purpose | Reversible? | Key Required? | Examples |
| :--- | :--- | :--- | :--- | :--- |
| **Encoding** | Data transport format | Yes (anyone) | No | Base64, Hex, URL encoding |
| **Hashing** | Data integrity / fingerprints | No (one-way) | No | SHA-256, SHA-512, Argon2 (passwords) |
| **Encryption** | Confidentiality | Yes (with key) | Yes | AES-256-GCM, ChaCha20, RSA |

> **Security Warning**: MD5 and SHA-1 suffer from practical collision attacks and must NOT be used for password storage or modern cryptographic signatures.`,
            practiceLink: '/tools/base64-tool',
            practiceLabel: 'Try Encoding & Hashing Tools',
            knowledgeCheck: {
              question: 'Why is Base64 NOT a form of encryption?',
              options: [
                'Anyone can decode Base64 immediately without a secret key',
                'Base64 requires a 2048-bit RSA key',
                'Base64 is one-way and cannot be reversed',
                'Base64 only works on numbers',
              ],
              correctIndex: 0,
              explanation: 'Base64 is a public data-encoding scheme with no secrecy or key.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'digital-forensics',
    title: 'Digital Forensics',
    titleHi: 'डिजिटल फॉरेंसिक्स',
    category: 'Digital Forensics',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    thumbnail: IMG_SOC,
    shortDescription: 'Digital evidence handling, chain of custody, file signatures (magic bytes), cryptographic hash verification, and timeline analysis.',
    shortDescriptionHi: 'डिजिटल साक्ष्य, चेन ऑफ कस्टडी, फाइल सिग्नेचर (मैजिक बाइट्स), हैश सत्यापन और टाइमलाइन विश्लेषण।',
    fullDescription: 'Hands-on digital investigation fundamentals paired directly with the Cybersmart Browser Forensics Workspace.',
    prerequisites: ['Linux Fundamentals'],
    objectives: ['Verify evidence integrity using SHA-256', 'Identify disguised file types via hex magic bytes'],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'df-m1',
        title: 'Module 1: Evidence Integrity & Signatures',
        titleHi: 'मॉड्यूल 1: साक्ष्य अखंडता और फाइल सिग्नेचर',
        lessons: [
          {
            slug: 'chain-of-custody-magic-bytes',
            title: 'Chain of Custody, Hashing & File Magic Bytes',
            titleHi: 'चेन ऑफ कस्टडी, हैशिंग और फाइल मैजिक बाइट्स',
            durationMinutes: 18,
            summaryHi: 'फॉरेंसिक जांच हमेशा मूल साक्ष्य की रीड-ओनली कॉपी पर होती है, और फाइल के पहले बाइट्स (मैजिक बाइट्स) उसका असली प्रकार बताते हैं।',
            contentEn: `## Preserving Digital Evidence

1. Never analyze the original disk directly — work on a verified forensic copy.
2. Compute **SHA-256** immediately upon acquisition and document every handoff in the **Chain of Custody**.
3. Never trust file extensions alone! Inspect the leading **Hex Magic Bytes**:
   - \`89 50 4E 47\` → **PNG Image**
   - \`25 50 44 46\` → **PDF Document**
   - \`50 4B 03 04\` → **ZIP / DOCX Archive**
   - \`7F 45 4C 46\` → **Linux ELF Executable**`,
            practiceLink: '/labs/forensics',
            practiceLabel: 'Inspect Artifacts in Forensics Lab',
            knowledgeCheck: {
              question: 'A file named "invoice.pdf" starts with hex bytes "89 50 4E 47". What type of file is it actually?',
              options: ['A PNG image renamed with a .pdf extension', 'A valid PDF document', 'A plain text file', 'An MP3 audio file'],
              correctIndex: 0,
              explanation: '89 50 4E 47 (\\x89PNG) is the magic byte header of a PNG image.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'osint-fundamentals',
    title: 'OSINT Fundamentals',
    titleHi: 'OSINT फंडामेंटल्स',
    category: 'OSINT Fundamentals',
    difficulty: 'Beginner',
    estimatedHours: 4,
    thumbnail: IMG_HERO,
    shortDescription: 'Ethical public-source verification, metadata inspection concepts, DNS records, and personal digital footprint reduction.',
    shortDescriptionHi: 'नैतिक ओपन-सोर्स सत्यापन, मेटाडेटा जागरूकता, DNS रिकॉर्ड्स और डिजिटल फुटप्रिंट सुरक्षा।',
    fullDescription: 'Strictly ethical, privacy-respecting open-source research methodology using fictional case studies.',
    prerequisites: ['Cybersecurity Fundamentals'],
    objectives: ['Verify public sources responsibly', 'Understand EXIF metadata privacy risks'],
    certificateEligible: true,
    status: 'published',
    modules: [
      {
        id: 'os-m1',
        title: 'Module 1: Ethical OSINT Methodology',
        titleHi: 'मॉड्यूल 1: नैतिक OSINT पद्धति',
        lessons: [
          {
            slug: 'osint-ethics-metadata',
            title: 'Ethical OSINT Boundaries & Metadata Hygiene',
            titleHi: 'नैतिक OSINT सीमाएँ और मेटाडेटा सुरक्षा',
            durationMinutes: 14,
            summaryHi: 'OSINT केवल सार्वजनिक जानकारी का नैतिक विश्लेषण है — निजी खातों तक पहुंच या डॉक्सिंग पूरी तरह निषिद्ध है।',
            contentEn: `## Responsible Open-Source Research

Open-Source Intelligence (OSINT) collects and verifies **publicly available** information for defensive awareness, journalism verification, or authorized threat intelligence.

- **Prohibited**: Doxxing, private account intrusion, harassment, or personal-data harvesting.
- **Metadata Hygiene**: Photos and documents can embed EXIF timestamps, camera models, and author names. Strip unnecessary metadata before sharing files publicly.`,
            knowledgeCheck: {
              question: 'What kind of unintended privacy data can image EXIF metadata reveal if not stripped?',
              options: [
                'Camera model, capture timestamp, and optional GPS coordinates',
                'The user’s Wi-Fi router password',
                'Bank account PINs',
                'Linux kernel source code',
              ],
              correctIndex: 0,
              explanation: 'EXIF metadata can store device model, date/time, and GPS location coordinates.',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'cloud-security-fundamentals',
    title: 'Cloud Security Fundamentals',
    titleHi: 'क्लाउड सिक्योरिटी फंडामेंटल्स',
    category: 'Cloud Security Fundamentals',
    difficulty: 'Intermediate',
    estimatedHours: 5,
    thumbnail: IMG_LINUX,
    shortDescription: 'Shared responsibility model, IAM least privilege, storage bucket hardening, secrets management, and cloud logging concepts.',
    shortDescriptionHi: 'शेयर्ड रिस्पॉन्सिबिलिटी मॉडल, IAM लीस्ट प्रिविलेज, स्टोरेज सुरक्षा और सीक्रेट्स मैनेजमेंट।',
    fullDescription: 'Conceptual cloud security training requiring zero paid cloud accounts.',
    prerequisites: ['Computer Networking', 'Linux Fundamentals'],
    objectives: ['Distinguish provider vs customer responsibilities', 'Apply least privilege to IAM roles and storage buckets'],
    certificateEligible: false,
    status: 'draft',
    modules: [
      {
        id: 'cl-m1',
        title: 'Module 1: Shared Responsibility & IAM (Draft Preview)',
        titleHi: 'मॉड्यूल 1: शेयर्ड रिस्पॉन्सिबिलिटी और IAM',
        lessons: [
          {
            slug: 'shared-responsibility-iam',
            title: 'Shared Responsibility Model & IAM Least Privilege',
            titleHi: 'शेयर्ड रिस्पॉन्सिबिलिटी मॉडल और IAM',
            durationMinutes: 15,
            summaryHi: 'क्लाउड प्रदाता बुनियादी ढांचे की सुरक्षा करता है, जबकि ग्राहक अपने डेटा, IAM अनुमतियों और कॉन्फ़िगरेशन के लिए जिम्मेदार होता है।',
            contentEn: `## Security OF the Cloud vs. Security IN the Cloud

- **Cloud Provider**: Physical data centers, hypervisors, hardware networking.
- **Customer (You)**: IAM policies, MFA, storage bucket access rules, secrets management, and application code.

Never commit cloud keys or database credentials into public Git repositories!`,
            knowledgeCheck: {
              question: 'Under the Cloud Shared Responsibility Model, who is responsible for preventing public misconfiguration of a private storage bucket?',
              options: ['The customer / application team', 'The physical data center guard', 'The internet service provider', 'The browser vendor'],
              correctIndex: 0,
              explanation: 'Access control configuration and data protection in the cloud are always the customer’s responsibility.',
            },
          },
        ],
      },
    ],
  },
];

export function getPublishedCourses(): Course[] {
  return COURSES.filter((c) => c.status === 'published');
}

export function getCourseBySlug(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug);
}

export function getCourseLessons(course: Course): CourseLesson[] {
  return course.modules.flatMap((m) => m.lessons);
}

export function getTotalPublishedLessonsCount(): number {
  return getPublishedCourses().reduce((sum, c) => sum + getCourseLessons(c).length, 0);
}
