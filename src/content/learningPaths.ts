export interface LearningPath {
  slug: string;
  title: string;
  titleHi: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  overview: string;
  overviewHi: string;
  prerequisites: string[];
  objectives: string[];
  courseSlugs: string[];
  requiredLabSlugs: string[];
  certificateEligible: boolean;
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    slug: 'cybersecurity-beginner',
    title: 'Cybersecurity Beginner',
    titleHi: 'साइबर सुरक्षा शुरुआती पाथ',
    level: 'Beginner',
    estimatedHours: 24,
    overview: 'Start from zero and build core literacy across security principles, Linux CLI, networking fundamentals, and safe online hygiene in India.',
    overviewHi: 'शून्य से शुरुआत करें और सुरक्षा सिद्धांतों, लिनक्स कमांड लाइन, नेटवर्किंग और ऑनलाइन सुरक्षा में मजबूत आधार बनाएं।',
    prerequisites: ['Basic computer usage', 'Curiosity to learn command-line workflows'],
    objectives: [
      'Apply the CIA Triad to evaluate everyday security risks',
      'Navigate and secure Linux filesystems using standard CLI utilities',
      'Explain OSI layers, TCP/IP, DNS, HTTP/HTTPS, and subnetting',
      'Recognize phishing, UPI/QR scams, and report cybercrime responsibly',
    ],
    courseSlugs: ['cybersecurity-fundamentals', 'linux-fundamentals', 'computer-networking', 'cyber-awareness-india'],
    requiredLabSlugs: ['lab-linux-permissions', 'lab-subnet-design', 'lab-phishing-upi'],
    certificateEligible: true,
  },
  {
    slug: 'soc-analyst-level-1',
    title: 'SOC Analyst Level 1',
    titleHi: 'SOC एनालिस्ट लेवल 1',
    level: 'Intermediate',
    estimatedHours: 32,
    overview: 'Train for blue-team security monitoring, SIEM log correlation, alert triage, false-positive analysis, and structured incident reporting.',
    overviewHi: 'ब्लू-टीम सिक्योरिटी मॉनिटरिंग, SIEM लॉग विश्लेषण, अलर्ट ट्राइएज और इंसिडेंट रिपोर्टिंग का व्यावहारिक प्रशिक्षण।',
    prerequisites: ['Basic Linux command line', 'Familiarity with IP addresses and ports'],
    objectives: [
      'Correlate authentication, DNS, firewall, and endpoint telemetry logs',
      'Separate true-positive intrusions from benign false positives',
      'Write actionable incident reports with remediation steps',
      'Automate repetitive log parsing using Python scripts',
    ],
    courseSlugs: ['cybersecurity-fundamentals', 'computer-networking', 'python-for-cybersecurity', 'soc-analyst-training'],
    requiredLabSlugs: ['lab-soc-bruteforce', 'lab-dns-beaconing', 'lab-python-log-parser'],
    certificateEligible: true,
  },
  {
    slug: 'ethical-hacker',
    title: 'Ethical Hacker Foundations',
    titleHi: 'एथिकल हैकर फाउंडेशन',
    level: 'Intermediate',
    estimatedHours: 30,
    overview: 'Learn authorized security assessment methodology, scope governance, web application security concepts, cryptography, and professional reporting.',
    overviewHi: 'अधिकृत सुरक्षा परीक्षण पद्धति, स्कोप परिभाषा, वेब सुरक्षा और पेशेवर रिपोर्ट लेखन सीखें।',
    prerequisites: ['Linux Fundamentals', 'Computer Networking'],
    objectives: [
      'Understand authorization, scope boundaries, and responsible disclosure laws',
      'Identify OWASP Top 10 flaws in controlled educational sandboxes',
      'Assess cryptographic encodings vs. real encryption and hashing',
      'Document reproducible findings and remediation advice',
    ],
    courseSlugs: ['linux-fundamentals', 'computer-networking', 'ethical-hacking-fundamentals', 'web-application-security'],
    requiredLabSlugs: ['lab-web-headers', 'lab-idor-concept', 'lab-jwt-inspection'],
    certificateEligible: true,
  },
  {
    slug: 'penetration-testing-fundamentals',
    title: 'Penetration Testing Fundamentals',
    titleHi: 'पेनेट्रेशन टेस्टिंग फंडामेंटल्स',
    level: 'Intermediate',
    estimatedHours: 28,
    overview: 'Master structured assessment phases — reconnaissance concepts, vulnerability analysis, safe scripting, and defensive remediation.',
    overviewHi: 'संरचित सुरक्षा मूल्यांकन चरणों, वेब सुरक्षा और सुरक्षित स्क्रिप्टिंग में दक्षता हासिल करें।',
    prerequisites: ['Linux CLI', 'HTTP/HTTPS fundamentals', 'Basic Python'],
    objectives: [
      'Plan authorized scope and evidence collection procedures',
      'Evaluate authentication, session cookies, and access control flaws',
      'Write defensive Python validation scripts',
    ],
    courseSlugs: ['linux-fundamentals', 'python-for-cybersecurity', 'web-application-security', 'ethical-hacking-fundamentals'],
    requiredLabSlugs: ['lab-web-xss-defense', 'lab-cookie-flags', 'lab-firewall-acl'],
    certificateEligible: true,
  },
  {
    slug: 'digital-forensics-analyst',
    title: 'Digital Forensics Analyst',
    titleHi: 'डिजिटल फॉरेंसिक्स एनालिस्ट',
    level: 'Intermediate',
    estimatedHours: 22,
    overview: 'Preserve chain of custody, validate cryptographic hashes, inspect file magic bytes, reconstruct timelines, and document findings.',
    overviewHi: 'चेन ऑफ कस्टडी बनाए रखें, फाइल हैश सत्यापित करें, मैजिक बाइट्स जांचें और टाइमलाइन विश्लेषण करें।',
    prerequisites: ['Cybersecurity Fundamentals', 'Linux CLI'],
    objectives: [
      'Verify artifact integrity using SHA-256 and SHA-512 digests',
      'Identify mismatched file extensions via hex magic signatures',
      'Build chronological incident timelines from fictional evidence artifacts',
    ],
    courseSlugs: ['cybersecurity-fundamentals', 'linux-fundamentals', 'cryptography-fundamentals', 'digital-forensics'],
    requiredLabSlugs: ['lab-forensics-hash', 'lab-magic-bytes', 'lab-timeline-recon'],
    certificateEligible: true,
  },
  {
    slug: 'osint-digital-investigation',
    title: 'OSINT & Digital Investigation',
    titleHi: 'OSINT और डिजिटल जांच',
    level: 'Beginner',
    estimatedHours: 18,
    overview: 'Practice ethical open-source verification, metadata awareness, domain DNS concepts, and privacy hygiene using strictly fictional cases.',
    overviewHi: 'पूरी तरह काल्पनिक मामलों के माध्यम से नैतिक ओपन-सोर्स सत्यापन, मेटाडेटा और प्राइवेसी सुरक्षा सीखें।',
    prerequisites: ['Cybersecurity Fundamentals'],
    objectives: [
      'Apply ethical boundaries and privacy laws during public research',
      'Verify sources, metadata fields, and domain DNS records',
      'Audit and minimize your own digital footprint safely',
    ],
    courseSlugs: ['cybersecurity-fundamentals', 'osint-fundamentals', 'cyber-awareness-india'],
    requiredLabSlugs: ['lab-osint-metadata', 'lab-dns-records', 'lab-phishing-upi'],
    certificateEligible: true,
  },
];
