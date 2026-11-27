import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getPublishedCourses } from '../content/courses';
import {
  asciiCodesToText,
  analyzePhishingEmail,
  analyzeUrlRiskIndicators,
  binaryToText,
  caesarCipher,
  decodeBase64,
  decodeJwtUnverified,
  encodeBase64,
  evaluatePasswordStrength,
  generateSecurePassword,
  hexToText,
  morseToText,
  rot13,
  sha512HexAsync,
  textToAsciiCodes,
  textToBinary,
  textToHex,
  textToMorse,
} from '../utils/cyberTools';
import { md5Hex, sha256Hex, SUPPORTED_LINUX_COMMANDS } from '../engines/linux/engine';
import { calculateSubnet, isValidIPv4, isValidIPv6 } from '../engines/networking/networkEngine';
import {
  GLOSSARY_TERMS,
  HTTP_STATUS_DICTIONARY,
  PORT_DICTIONARY,
} from '../content/resourcesAndInterviews';

// ==================== 1. QUIZZES & ASSESSMENTS PAGE ====================
interface PublicQuizQuestion {
  id: string;
  topic: string;
  difficulty: string;
  question: string;
  questionHi?: string;
  options: string[];
  multiSelect?: boolean;
}

interface GradedResponse {
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  xpAwarded: number;
  savedToDb: boolean;
  details: Array<{
    questionId: string;
    question: string;
    isCorrect: boolean;
    correctAnswers: string[];
    submittedAnswers: string[];
    explanation: string;
  }>;
}

const QUIZ_TOPICS = [
  { key: 'cybersecurity-fundamentals', label: 'Cybersecurity Fundamentals' },
  { key: 'linux-fundamentals', label: 'Linux Fundamentals' },
  { key: 'computer-networking', label: 'Computer Networking' },
  { key: 'python-for-cybersecurity', label: 'Python for Cybersecurity' },
  { key: 'web-application-security', label: 'Web Application Security' },
  { key: 'ethical-hacking-basics', label: 'Ethical Hacking Basics' },
  { key: 'soc-analyst-training', label: 'SOC Analyst Training' },
  { key: 'digital-forensics', label: 'Digital Forensics' },
  { key: 'cyber-awareness-india', label: 'Cyber Awareness India' },
  { key: 'practice-exam', label: 'Full Practice Exam (20 Qs · Timed)' },
];

export const QuizzesPage: React.FC = () => {
  const { language, apiFetch, refreshMe, addToast, me } = useApp();
  const [searchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic') || 'daily';

  const [mode, setMode] = useState<string>(initialTopic);
  const [quizKey, setQuizKey] = useState('');
  const [quizType, setQuizType] = useState<'daily' | 'topic' | 'course' | 'exam'>('daily');
  const [dateIndia, setDateIndia] = useState('');
  const [questions, setQuestions] = useState<PublicQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<GradedResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const loadQuiz = async (target: string) => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    setSecondsLeft(null);
    try {
      if (target === 'daily') {
        const res = await apiFetch<{
          dateIndia: string;
          quizKey: string;
          quizType: 'daily';
          questions: PublicQuizQuestion[];
        }>('/api/quizzes/daily');
        setDateIndia(res.dateIndia);
        setQuizKey(res.quizKey);
        setQuizType('daily');
        setQuestions(res.questions);
      } else {
        const limit = target === 'practice-exam' ? 20 : 10;
        const res = await apiFetch<{
          quizKey: string;
          quizType: 'topic' | 'exam';
          questions: PublicQuizQuestion[];
        }>(`/api/quizzes/topic/${encodeURIComponent(target)}?limit=${limit}`);
        setQuizKey(res.quizKey);
        setQuizType(res.quizType);
        setQuestions(res.questions);
        if (target === 'practice-exam') {
          setSecondsLeft(15 * 60);
        }
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to load quiz.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz(mode);
  }, [mode]);

  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0 || result) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [secondsLeft, result]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (questions.length === 0) return;
    setSubmitting(true);
    try {
      const graded = await apiFetch<GradedResponse>('/api/quizzes/submit', {
        method: 'POST',
        body: JSON.stringify({
          quizType,
          quizKey,
          answers,
          questionIds: questions.map((q) => q.id),
        }),
      });
      setResult(graded);
      addToast(
        graded.passed
          ? `Passed with ${graded.percentage}%! ${graded.xpAwarded > 0 ? `+${graded.xpAwarded} XP` : ''}`
          : `Scored ${graded.percentage}% — review explanations below and retry.`,
        graded.passed ? 'success' : 'info'
      );
      if (me) await refreshMe();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to grade quiz.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (secs: number) =>
    `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
            Server-Graded Assessments · 200+ Question Bank
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Daily Quiz &amp; Topic Assessments
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
            Answer keys never leave the backend. Pass course topic assessments with 70%+ to unlock course completion certificates.
          </p>
        </div>

        {secondsLeft !== null && !result && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 font-mono text-sm font-bold text-[#F59E0B]">
            <Clock className="w-4 h-4" /> {formatTimer(secondsLeft)}
          </div>
        )}
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('daily')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
            mode === 'daily'
              ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/10 dark:bg-[#00E69C]/10 text-[#059669] dark:text-[#00E69C]'
              : 'border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#475569] dark:text-[#94A3B8]'
          }`}
        >
          Daily Quiz {dateIndia ? `(${dateIndia})` : ''}
        </button>
        {QUIZ_TOPICS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setMode(item.key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              mode === item.key
                ? 'border-[#0284C7] dark:border-[#38BDF8] bg-[#0284C7]/10 dark:bg-[#38BDF8]/10 text-[#0284C7] dark:text-[#38BDF8]'
                : 'border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-[#64748B]">Loading server-verified quiz questions...</div>
      ) : result ? (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase text-[#64748B] dark:text-[#94A3B8]">{quizKey}</p>
              <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white font-mono tabular-nums">
                Score: {result.score} / {result.totalQuestions} ({result.percentage}%) —{' '}
                <span className={result.passed ? 'text-[#16A34A] dark:text-[#22C55E]' : 'text-[#DC2626] dark:text-[#F87171]'}>
                  {result.passed ? 'PASSED' : 'REVIEW & RETRY'}
                </span>
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                {result.xpAwarded > 0
                  ? `+${result.xpAwarded} verified XP awarded to your account.`
                  : me
                    ? 'Attempt saved to your assessment history.'
                    : 'Sign in with Google to save quiz scores, XP, and certificate eligibility.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadQuiz(mode)}
              className="px-4 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
            >
              Take Again
            </button>
          </div>

          <div className="space-y-3">
            {result.details.map((d, idx) => (
              <div
                key={d.questionId}
                className={`p-5 rounded-xl border space-y-2 ${
                  d.isCorrect
                    ? 'border-[#16A34A]/35 bg-[#16A34A]/5'
                    : 'border-[#DC2626]/35 bg-[#DC2626]/5'
                }`}
              >
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  {idx + 1}. {d.question}
                </p>
                <p className="text-xs font-mono">
                  <span className="text-[#64748B] dark:text-[#94A3B8]">Your answer: </span>
                  <span className={d.isCorrect ? 'text-[#16A34A] dark:text-[#22C55E]' : 'text-[#DC2626] dark:text-[#F87171]'}>
                    {d.submittedAnswers.join(', ') || 'Unanswered'}
                  </span>
                  {!d.isCorrect && (
                    <>
                      <span className="text-[#64748B] dark:text-[#94A3B8]"> · Correct: </span>
                      <span className="text-[#16A34A] dark:text-[#22C55E]">{d.correctAnswers.join(', ')}</span>
                    </>
                  )}
                </p>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{d.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                <span className="font-mono">Question {idx + 1} of {questions.length}</span>
                <span>{q.difficulty}</span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white">
                {language === 'hi' && q.questionHi ? q.questionHi : q.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                      className={`text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                        selected
                          ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/10 dark:bg-[#00E69C]/10 text-[#0F172A] dark:text-white font-semibold'
                          : 'border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-[#E2E8F0]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {questions.length > 0 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
                Answered: {Object.keys(answers).length} / {questions.length}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold hover:opacity-95 disabled:opacity-50"
              >
                {submitting ? 'Grading on server...' : 'Submit Quiz for Grading'}
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
};

// ==================== 2. ALL 32 BROWSER-LOCAL CYBERSECURITY TOOLS ====================
export interface ToolMetadata {
  slug: string;
  name: string;
  category:
    | 'Passwords & Crypto'
    | 'Encoding & Ciphers'
    | 'Hashing & Files'
    | 'Networking & Web'
    | 'SOC & Analysis'
    | 'Dictionaries & Checklists';
  description: string;
  disclaimer?: string;
}

export const CYBER_TOOLS_CATALOG: ToolMetadata[] = [
  { slug: 'password-generator', name: 'Password Generator', category: 'Passwords & Crypto', description: 'Generate cryptographically random passwords via browser Web Crypto API.' },
  { slug: 'password-strength', name: 'Password Strength Checker', category: 'Passwords & Crypto', description: 'Estimate Shannon entropy, character diversity, and common pattern warnings locally.' },
  { slug: 'file-integrity', name: 'File Integrity Checker', category: 'Hashing & Files', description: 'Compute SHA-256 and SHA-512 digests of any local file without uploading it.' },
  { slug: 'file-hash-compare', name: 'File Hash Comparison', category: 'Hashing & Files', description: 'Compare two SHA-256/SHA-512 hashes cleanly to detect tampering.' },
  { slug: 'base64', name: 'Base64 Encoder / Decoder', category: 'Encoding & Ciphers', description: 'Encode UTF-8 text to Base64 or decode Base64 strings instantly.' },
  { slug: 'hex', name: 'Hexadecimal Converter', category: 'Encoding & Ciphers', description: 'Convert between ASCII/UTF-8 text and hexadecimal bytes.' },
  { slug: 'binary', name: 'Binary Converter', category: 'Encoding & Ciphers', description: 'Convert between text and 8-bit binary strings.' },
  { slug: 'ascii', name: 'ASCII Code Converter', category: 'Encoding & Ciphers', description: 'Translate characters to decimal ASCII codes and back.' },
  { slug: 'url-encoder', name: 'URL Encoder / Decoder', category: 'Encoding & Ciphers', description: 'Percent-encode and decode URI query parameters cleanly.' },
  { slug: 'morse', name: 'Morse Code Converter', category: 'Encoding & Ciphers', description: 'Encode plain text to International Morse code or decode Morse signals.' },
  { slug: 'rot13', name: 'ROT13 Converter', category: 'Encoding & Ciphers', description: 'Apply symmetric ROT13 letter substitution for CTF & training.' },
  { slug: 'caesar', name: 'Caesar Cipher Tool', category: 'Encoding & Ciphers', description: 'Shift alphabetic text forward or backward by any offset (1–25).' },
  { slug: 'md5', name: 'MD5 Hash Generator', category: 'Hashing & Files', description: 'Compute MD5 checksums for legacy lab exercises.', disclaimer: 'Security Warning: MD5 is cryptographically broken due to collisions. Never use MD5 for passwords or digital signatures.' },
  { slug: 'sha256-hash', name: 'SHA-256 Hash Generator', category: 'Hashing & Files', description: 'Compute standards-compliant 256-bit SHA-2 digests locally.' },
  { slug: 'sha512-hash', name: 'SHA-512 Hash Generator', category: 'Hashing & Files', description: 'Compute 512-bit SHA-2 digests via browser Web Crypto API.' },
  { slug: 'json-formatter', name: 'JSON Formatter', category: 'SOC & Analysis', description: 'Pretty-print or minify JSON telemetry logs and API payloads.' },
  { slug: 'json-validator', name: 'JSON Validator', category: 'SOC & Analysis', description: 'Validate JSON syntax with clear parse diagnostics.' },
  { slug: 'regex-tester', name: 'Regex Tester', category: 'SOC & Analysis', description: 'Test regular expressions against sample logs and highlight matches.' },
  { slug: 'jwt-decoder', name: 'JWT Decoder', category: 'Networking & Web', description: 'Inspect JWT header and payload claims locally.', disclaimer: 'Security Warning: Decoding a JWT does NOT verify its cryptographic signature or authenticity. Always verify signatures server-side.' },
  { slug: 'unix-timestamp', name: 'Unix Timestamp Converter', category: 'SOC & Analysis', description: 'Convert Unix epoch seconds to UTC and IST (Asia/Kolkata) timestamps.' },
  { slug: 'ip-validator', name: 'IPv4 / IPv6 Validator', category: 'Networking & Web', description: 'Validate IPv4 and IPv6 syntax and classify RFC 1918 private vs. RFC 5737 lab ranges.' },
  { slug: 'subnet-calculator', name: 'CIDR Subnet Calculator', category: 'Networking & Web', description: 'Calculate network, broadcast, usable host range, subnet mask, and wildcard mask.' },
  { slug: 'port-dictionary', name: 'Port Dictionary', category: 'Dictionaries & Checklists', description: 'Searchable reference of common TCP/UDP ports, protocols, and security notes.' },
  { slug: 'http-status-dictionary', name: 'HTTP Status Code Dictionary', category: 'Dictionaries & Checklists', description: 'Lookup 2xx, 3xx, 4xx, and 5xx HTTP status meanings for web security analysis.' },
  { slug: 'file-metadata', name: 'File Metadata Viewer', category: 'Hashing & Files', description: 'Inspect filename, MIME type, size, modified date, and leading magic bytes locally.' },
  { slug: 'log-analyzer', name: 'Log Analyzer', category: 'SOC & Analysis', description: 'Parse pasted log lines to count failed attempts, severity tags, and top source IPs.' },
  { slug: 'phishing-analyzer', name: 'Phishing Email Indicator Analyzer', category: 'SOC & Analysis', description: 'Inspect raw email headers/body for SPF/DKIM failures, Reply-To mismatches, and urgency keywords.', disclaimer: 'Heuristic Notice: This tool applies deterministic educational rules — not a substitute for enterprise email gateways.' },
  { slug: 'url-risk-analyzer', name: 'URL Risk Indicator Analyzer', category: 'SOC & Analysis', description: 'Inspect URLs locally for HTTP lack of TLS, IP literals, Punycode, and suspicious keywords.', disclaimer: 'Heuristic Notice: Performs purely local string & structure checks without fetching external sites.' },
  { slug: 'incident-report-generator', name: 'Incident Report Generator', category: 'SOC & Analysis', description: 'Draft a clean Markdown SOC incident report ready to copy or download.' },
  { slug: 'linux-command-dictionary', name: 'Linux Command Dictionary', category: 'Dictionaries & Checklists', description: 'Browse all 58 Linux security commands supported by the Cybersmart India Terminal.' },
  { slug: 'cyber-dictionary', name: 'Cybersecurity Dictionary', category: 'Dictionaries & Checklists', description: 'Plain-language glossary of core defensive, network, and cloud security terms.' },
  { slug: 'security-checklist', name: 'Security Checklist Generator', category: 'Dictionaries & Checklists', description: 'Interactive hardening checklists for Indian students, home Wi-Fi, Linux servers, and Web Apps.' },
];

export const ToolsHubPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(CYBER_TOOLS_CATALOG.map((t) => t.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CYBER_TOOLS_CATALOG.filter((tool) => {
      if (category !== 'All' && tool.category !== category) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          32 Client-Side Utilities · 100% Browser-Local Privacy
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Cybersecurity Toolkit</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
          Every utility below executes strictly inside your browser. Passwords, JWTs, logs, and files are never transmitted to any backend server.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all 32 tools (Subnet, Base64, JWT, Phishing, SHA-256, Regex...)"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter tool category"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Categories (32)' : c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((tool) => (
          <Link
            key={tool.slug}
            to={`/tools/${tool.slug}`}
            className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">{tool.category}</p>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">{tool.name}</h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">{tool.description}</p>
            </div>
            <span className="text-xs font-semibold text-[#059669] dark:text-[#00E69C]">Open Tool →</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const ToolRunnerPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToast } = useApp();

  const tool = CYBER_TOOLS_CATALOG.find((t) => t.slug === slug);

  // Shared flexible inputs for the 32 local tools
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [modeToggle, setModeToggle] = useState<'encode' | 'decode'>('encode');
  const [numVal, setNumVal] = useState(16);
  const [output, setOutput] = useState('');
  const [boolOpts, setBoolOpts] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: true });
  const [checklistTrack, setChecklistTrack] = useState<'student' | 'linux' | 'webapp'>('student');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setInputA('');
    setInputB('');
    setOutput('');
    setModeToggle('encode');
    setNumVal(slug === 'caesar' ? 3 : slug === 'subnet-calculator' ? 24 : 16);
  }, [slug]);

  if (!tool) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Tool Not Found</h1>
        <Link to="/tools" className="text-sm font-semibold text-[#059669] dark:text-[#00E69C]">
          ← Browse All 32 Tools
        </Link>
      </div>
    );
  }

  const copyText = (txt: string) => {
    navigator.clipboard?.writeText(txt).then(() => addToast('Copied to clipboard.', 'success'));
  };

  const loadExample = () => {
    const examples: Record<string, () => void> = {
      'password-generator': () => setOutput(generateSecurePassword({ length: numVal, ...boolOpts })),
      'password-strength': () => setInputA('CyberSmart#India2026!'),
      'file-hash-compare': () => {
        const h = sha256Hex('cybersmart-india-verified');
        setInputA(h);
        setInputB(h);
      },
      base64: () => setInputA(modeToggle === 'encode' ? 'CSI{learn_practice_secure}' : 'Q1NJe2xlYXJuX3ByYWN0aWNlX3NlY3VyZX0='),
      hex: () => setInputA(modeToggle === 'encode' ? 'Cybersmart' : '43 79 62 65 72 73 6d 61 72 74'),
      binary: () => setInputA(modeToggle === 'encode' ? 'CSI' : '01000011 01010011 01001001'),
      ascii: () => setInputA(modeToggle === 'encode' ? 'INDIA' : '73 78 68 73 65'),
      'url-encoder': () => setInputA(modeToggle === 'encode' ? 'CSI{hello world & india}' : 'CSI%7Bhello%20world%20%26%20india%7D'),
      morse: () => setInputA(modeToggle === 'encode' ? 'SOS INDIA' : '... --- ... / .. -. -.. .. .-'),
      rot13: () => setInputA('PFV{ebg13_pynffvp_fhofgvghgvba}'),
      caesar: () => setInputA('FBEHUVPDUW'),
      md5: () => setInputA('cybersmart'),
      'sha256-hash': () => setInputA('cybersmart'),
      'sha512-hash': () => setInputA('cybersmart'),
      'json-formatter': () => setInputA('{"alert":"ALT-1001","severity":"HIGH","srcIp":"203.0.113.45","tags":["ssh","bruteforce"]}'),
      'json-validator': () => setInputA('{"status":"ok","verified":true,"port":443}'),
      'regex-tester': () => {
        setInputA('\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b');
        setInputB('Failed password for root from 203.0.113.45 port 51202\nAccepted publickey from 198.51.100.12');
      },
      'jwt-decoder': () =>
        setInputA('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdHVkZW50Iiwicm9sZSI6ImxlYXJuZXIiLCJpc3MiOiJjeWJlcnNtYXJ0LWluZGlhIn0.demo_signature'),
      'unix-timestamp': () => setInputA(String(Math.floor(Date.now() / 1000))),
      'ip-validator': () => setInputA('203.0.113.45'),
      'subnet-calculator': () => {
        setInputA('192.168.42.10');
        setNumVal(25);
      },
      'log-analyzer': () =>
        setInputA(
          '2026-11-20T09:10:01Z ERROR Failed password from 203.0.113.45\n2026-11-20T09:10:02Z ERROR Failed password from 203.0.113.45\n2026-11-20T09:10:04Z WARN Blocked port 4444 from 198.51.100.9\n2026-11-20T09:10:09Z INFO Accepted login from 192.168.10.14'
        ),
      'phishing-analyzer': () =>
        setInputA(
          'From: support@bank-india.example\nReply-To: verify-kyc@scammer-portal.invalid\nAuthentication-Results: spf=fail dkim=fail\nSubject: URGENT: Your KYC expires today! Share OTP immediately or account suspended: http://198.51.100.55/kyc'
        ),
      'url-risk-analyzer': () => setInputA('http://203.0.113.45/login-verify-upi-kyc?redirect=1'),
      'incident-report-generator': () => {
        setInputA('SSH Brute-Force Attempt on Lab Bastion');
        setInputB('Observed 5 failed root logins from 203.0.113.45 within 15 seconds. Blocked source IP and disabled password auth.');
      },
    };
    examples[tool.slug]?.();
  };

  const handleFileInput = async (file: File | null) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      addToast('Keep local browser file checks under 15 MB.', 'error');
      return;
    }
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const sha256Buf = await crypto.subtle.digest('SHA-256', buf);
    const sha512Buf = await crypto.subtle.digest('SHA-512', buf);
    const toHex = (b: ArrayBuffer) =>
      Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
    const magic = Array.from(bytes.slice(0, 16))
      .map((x) => x.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');
    setOutput(
      `File Name: ${file.name}\nSize: ${file.size} bytes\nMIME Type: ${file.type || 'unknown'}\nLast Modified: ${new Date(file.lastModified).toISOString()}\nLeading 16 Bytes (Hex): ${magic}\nSHA-256: ${toHex(sha256Buf)}\nSHA-512: ${toHex(sha512Buf)}`
    );
  };

  // Compute reactive output for pure deterministic tools
  const computed = useMemo(() => {
    try {
      switch (tool.slug) {
        case 'password-strength': {
          if (!inputA) return null;
          const ev = evaluatePasswordStrength(inputA);
          return `Score: ${ev.score}/100 (${ev.label})\nEstimated Entropy: ${ev.entropyBits} bits\nCharacter Length: ${inputA.length}\nFeedback:\n- ${ev.feedback.join('\n- ') || 'Strong character diversity and length.'}`;
        }
        case 'file-hash-compare': {
          if (!inputA.trim() || !inputB.trim()) return null;
          const match = inputA.trim().toLowerCase() === inputB.trim().toLowerCase();
          return match
            ? 'MATCH: Both digests are identical (file integrity verified).'
            : 'MISMATCH: Digests differ! File may be modified or corrupted.';
        }
        case 'base64':
          if (!inputA) return null;
          return modeToggle === 'encode' ? encodeBase64(inputA) : decodeBase64(inputA);
        case 'hex':
          if (!inputA) return null;
          return modeToggle === 'encode' ? textToHex(inputA) : hexToText(inputA);
        case 'binary':
          if (!inputA) return null;
          return modeToggle === 'encode' ? textToBinary(inputA) : binaryToText(inputA);
        case 'ascii':
          if (!inputA) return null;
          return modeToggle === 'encode' ? textToAsciiCodes(inputA) : asciiCodesToText(inputA);
        case 'url-encoder':
          if (!inputA) return null;
          return modeToggle === 'encode' ? encodeURIComponent(inputA) : decodeURIComponent(inputA);
        case 'morse':
          if (!inputA) return null;
          return modeToggle === 'encode' ? textToMorse(inputA) : morseToText(inputA);
        case 'rot13':
          return inputA ? rot13(inputA) : null;
        case 'caesar':
          return inputA ? caesarCipher(inputA, modeToggle === 'encode' ? numVal : -numVal) : null;
        case 'md5':
          return inputA ? md5Hex(inputA) : null;
        case 'sha256-hash':
          return inputA ? sha256Hex(inputA) : null;
        case 'json-formatter':
          return inputA ? JSON.stringify(JSON.parse(inputA), null, 2) : null;
        case 'json-validator': {
          if (!inputA) return null;
          const parsed = JSON.parse(inputA);
          const keys = typeof parsed === 'object' && parsed !== null ? Object.keys(parsed).length : 0;
          return `VALID JSON (${Array.isArray(parsed) ? `Array of ${parsed.length} items` : `Object with ${keys} top-level keys`})`;
        }
        case 'regex-tester': {
          if (!inputA || !inputB) return null;
          const re = new RegExp(inputA, 'g');
          const matches = Array.from(inputB.matchAll(re)).map((m) => m[0]);
          return matches.length > 0
            ? `Matched ${matches.length} occurrence(s):\n${matches.map((m, i) => `${i + 1}. ${m}`).join('\n')}`
            : 'No matches found.';
        }
        case 'jwt-decoder': {
          if (!inputA.trim()) return null;
          const dec = decodeJwtUnverified(inputA.trim());
          return `WARNING: Decoding a JWT does NOT verify its cryptographic signature.\n\nHEADER:\n${JSON.stringify(dec.header, null, 2)}\n\nPAYLOAD:\n${JSON.stringify(dec.payload, null, 2)}\n\nSIGNATURE (Unverified): ${dec.signaturePresent ? 'Present' : 'Missing'}${dec.expired !== null ? `\nEXPIRED: ${dec.expired ? 'Yes' : 'No'}` : ''}`;
        }
        case 'unix-timestamp': {
          if (!inputA.trim()) return null;
          const num = Number(inputA.trim());
          const d = Number.isFinite(num) ? new Date(num > 1e12 ? num : num * 1000) : new Date(inputA.trim());
          if (Number.isNaN(d.getTime())) return 'Invalid timestamp or date string.';
          const ist = new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'full',
            timeStyle: 'long',
          }).format(d);
          return `Unix Seconds: ${Math.floor(d.getTime() / 1000)}\nUTC ISO-8601: ${d.toISOString()}\nIndia Standard Time (IST): ${ist}`;
        }
        case 'ip-validator': {
          if (!inputA.trim()) return null;
          const val = inputA.trim();
          const v4 = isValidIPv4(val);
          const v6 = isValidIPv6(val);
          if (v4) {
            const sub = calculateSubnet(val, 24);
            const isDoc = val.startsWith('192.0.2.') || val.startsWith('198.51.100.') || val.startsWith('203.0.113.');
            return `Valid IPv4 Address\nClass: ${sub.ipClass}\nRFC 1918 Private: ${sub.isPrivate ? 'Yes' : 'No'}\nRFC 5737 Documentation/Lab IP: ${isDoc ? 'Yes' : 'No'}`;
          }
          if (v6) return 'Valid IPv6 Address';
          return 'Invalid IPv4 / IPv6 address.';
        }
        case 'subnet-calculator': {
          if (!inputA.trim()) return null;
          const sub = calculateSubnet(inputA.trim(), numVal);
          return `CIDR: ${sub.ip}/${sub.cidr}\nNetwork Address: ${sub.networkAddress}\nBroadcast Address: ${sub.broadcastAddress}\nSubnet Mask: ${sub.subnetMask}\nWildcard Mask: ${sub.wildcardMask}\nFirst Usable: ${sub.firstUsable}\nLast Usable: ${sub.lastUsable}\nUsable Hosts: ${sub.usableHosts}\nScope: Class ${sub.ipClass} (${sub.isPrivate ? 'Private' : 'Public/Lab'})`;
        }
        case 'log-analyzer': {
          if (!inputA.trim()) return null;
          const lines = inputA.split('\n').filter(Boolean);
          const ipCounts: Record<string, number> = {};
          let errors = 0;
          let warns = 0;
          lines.forEach((l) => {
            if (/error|failed|denied/i.test(l)) errors++;
            if (/warn|blocked/i.test(l)) warns++;
            const ips = l.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [];
            ips.forEach((ip) => (ipCounts[ip] = (ipCounts[ip] || 0) + 1));
          });
          const topIps = Object.entries(ipCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([ip, c]) => `  ${ip} -> ${c} event(s)`)
            .join('\n');
          return `Total Lines: ${lines.length}\nError / Failure Events: ${errors}\nWarning / Blocked Events: ${warns}\nTop IPv4 Indicators:\n${topIps || '  None detected'}`;
        }
        case 'phishing-analyzer': {
          if (!inputA.trim()) return null;
          const res = analyzePhishingEmail(inputA);
          return `Risk Level: ${res.level} (Heuristic Score: ${res.riskScore}/100)\nFindings:\n- ${res.findings.join('\n- ') || 'No obvious heuristic red flags matched.'}\n\n${res.disclaimer}`;
        }
        case 'url-risk-analyzer': {
          if (!inputA.trim()) return null;
          const res = analyzeUrlRiskIndicators(inputA.trim());
          return `Risk Level: ${res.level} (Heuristic Score: ${res.riskScore}/100)\nIndicators:\n- ${res.indicators.join('\n- ') || 'No local structural risk flags triggered.'}\n\n${res.disclaimer}`;
        }
        case 'incident-report-generator': {
          if (!inputA.trim() && !inputB.trim()) return null;
          return `# Security Incident Report\n\n- **Date (UTC):** ${new Date().toISOString()}\n- **Incident Title:** ${inputA || 'Untitled Incident'}\n- **Prepared By:** Cybersmart India Student Analyst\n\n## Summary & Evidence\n${inputB || 'Provide correlated log evidence.'}\n\n## Recommended Containment\n1. Isolate or block confirmed malicious indicators.\n2. Rotate affected credentials and active sessions.\n3. Verify logging retention and document lessons learned.`;
        }
        default:
          return null;
      }
    } catch (err) {
      return `Error: ${err instanceof Error ? err.message : 'Invalid input'}`;
    }
  }, [tool.slug, inputA, inputB, modeToggle, numVal]);

  useEffect(() => {
    if (tool.slug === 'sha512-hash' && inputA) {
      sha512HexAsync(inputA).then(setOutput).catch(() => setOutput('Web Crypto unavailable.'));
    }
  }, [tool.slug, inputA]);

  const finalOutput = output || computed || '';

  const checklists: Record<'student' | 'linux' | 'webapp', string[]> = {
    student: [
      'Enable Phishing-Resistant MFA (Authenticator App or Passkey) on email & banking',
      'Use unique 14+ character passwords stored in a reputable password manager',
      'Verify UPI Collect requests — remember PIN is only required to SEND money',
      'Save National Cybercrime Helpline 1930 and cybercrime.gov.in',
      'Keep OS, browser, and mobile security patches updated automatically',
    ],
    linux: [
      'Disable SSH root login (PermitRootLogin no) and enforce SSH key auth',
      'Verify private SSH keys have chmod 600 permissions',
      'Configure default-deny inbound firewall policy (ufw/nftables)',
      'Audit /var/log/auth.log and enable unattended security updates',
      'Remove unused SUID binaries and unmaintained system accounts',
    ],
    webapp: [
      'Use parameterized SQL queries / ORM bindings everywhere (zero SQL string concat)',
      'Enforce server-side authentication & resource ownership checks (prevent IDOR)',
      'Set HttpOnly, Secure, and SameSite flags on session cookies',
      'Sanitize rendered Markdown/HTML with DOMPurify and enforce CSP headers',
      'Rate-limit authentication, flag submission, and public form endpoints',
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#059669] dark:hover:text-[#00E69C]"
        >
          <ArrowLeft className="w-4 h-4" /> All 32 Tools
        </Link>
        <select
          value={tool.slug}
          onChange={(e) => navigate(`/tools/${e.target.value}`)}
          aria-label="Quick switch cybersecurity tool"
          className="px-3 py-1.5 text-xs rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
        >
          {CYBER_TOOLS_CATALOG.map((t) => (
            <option key={t.slug} value={t.slug}>{t.name}</option>
          ))}
        </select>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">
              {tool.category} · 100% Browser-Local Processing
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadExample}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#CBD5E1] dark:border-[#243244] text-xs font-medium text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#059669]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" /> Example
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputA('');
                  setInputB('');
                  setOutput('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#CBD5E1] dark:border-[#243244] text-xs font-medium text-[#0F172A] dark:text-[#E2E8F0]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">{tool.name}</h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{tool.description}</p>
        </div>

        {tool.disclaimer && (
          <div className="p-3.5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 flex items-start gap-2.5 text-xs text-[#92400E] dark:text-[#FCD34D]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{tool.disclaimer}</span>
          </div>
        )}

        {/* Specialized Interactive Bodies */}
        {tool.slug === 'password-generator' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2">
                <span>Length: <strong className="font-mono">{numVal}</strong></span>
                <input type="range" min={8} max={64} value={numVal} onChange={(e) => setNumVal(Number(e.target.value))} />
              </label>
              {(['uppercase', 'lowercase', 'numbers', 'symbols'] as const).map((k) => (
                <label key={k} className="inline-flex items-center gap-1.5 capitalize">
                  <input
                    type="checkbox"
                    checked={boolOpts[k]}
                    onChange={(e) => setBoolOpts((p) => ({ ...p, [k]: e.target.checked }))}
                  />
                  {k}
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOutput(generateSecurePassword({ length: numVal, ...boolOpts }))}
              className="px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
            >
              Generate Cryptographic Password
            </button>
          </div>
        )}

        {(tool.slug === 'file-integrity' || tool.slug === 'file-metadata') && (
          <div className="space-y-3">
            <input
              type="file"
              onChange={(e) => handleFileInput(e.target.files?.[0] || null)}
              className="block w-full text-sm text-[#475569] dark:text-[#94A3B8] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#059669] file:text-white file:text-xs file:font-semibold"
            />
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Processed 100% locally via browser FileReader &amp; SubtleCrypto — zero bytes uploaded.
            </p>
          </div>
        )}

        {tool.slug === 'port-dictionary' && (
          <div className="space-y-3">
            <input
              type="search"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="Filter port number or service (e.g., 443, SSH, DNS)..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
            <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] dark:border-[#243244]">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] text-[#64748B]">
                  <tr>
                    <th className="py-2.5 px-3">Port</th>
                    <th className="py-2.5 px-3">Proto</th>
                    <th className="py-2.5 px-3">Service</th>
                    <th className="py-2.5 px-3 font-sans">Security Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243244] text-[#0F172A] dark:text-[#E2E8F0]">
                  {PORT_DICTIONARY.filter((p) => {
                    const q = inputA.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      String(p.port).includes(q) ||
                      p.service.toLowerCase().includes(q) ||
                      p.risk.toLowerCase().includes(q)
                    );
                  }).map((p) => (
                    <tr key={`${p.port}-${p.proto}`}>
                      <td className="py-2 px-3 font-bold text-[#059669] dark:text-[#00E69C]">{p.port}</td>
                      <td className="py-2 px-3">{p.proto}</td>
                      <td className="py-2 px-3 font-semibold">{p.service}</td>
                      <td className="py-2 px-3 font-sans text-[#475569] dark:text-[#94A3B8]">{p.risk}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tool.slug === 'http-status-dictionary' && (
          <div className="space-y-3">
            <input
              type="search"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="Search HTTP code (e.g., 401, 403, 429)..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] rounded-xl border border-[#E2E8F0] dark:border-[#243244]">
              {HTTP_STATUS_DICTIONARY.filter((h) => {
                const q = inputA.trim().toLowerCase();
                if (!q) return true;
                return String(h.code).includes(q) || h.name.toLowerCase().includes(q) || h.meaning.toLowerCase().includes(q);
              }).map((h) => (
                <div key={h.code} className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#0284C7] dark:text-[#38BDF8]">{h.code} {h.name}</span>
                  <span className="text-[#475569] dark:text-[#94A3B8]">{h.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tool.slug === 'linux-command-dictionary' && (
          <div className="space-y-3">
            <input
              type="search"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="Search 58 supported Linux simulator commands..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 font-mono text-xs">
              {SUPPORTED_LINUX_COMMANDS.filter((c) => c.includes(inputA.trim().toLowerCase())).map((cmd) => (
                <Link
                  key={cmd}
                  to="/labs/terminal"
                  className="p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#059669] dark:text-[#00E69C] hover:border-[#059669] text-center"
                >
                  {cmd}
                </Link>
              ))}
            </div>
          </div>
        )}

        {tool.slug === 'cyber-dictionary' && (
          <div className="space-y-3">
            <input
              type="search"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="Search cybersecurity glossary..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] rounded-xl border border-[#E2E8F0] dark:border-[#243244]">
              {GLOSSARY_TERMS.filter((g) => {
                const q = inputA.trim().toLowerCase();
                if (!q) return true;
                return g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q);
              }).map((g) => (
                <div key={g.term} className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0F172A] dark:text-white">{g.term}</span>
                    <span className="font-mono text-[#0284C7] dark:text-[#38BDF8]">{g.category}</span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{g.definition}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tool.slug === 'security-checklist' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {(['student', 'linux', 'webapp'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setChecklistTrack(k)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border capitalize ${
                    checklistTrack === k
                      ? 'border-[#059669] dark:border-[#00E69C] text-[#059669] dark:text-[#00E69C]'
                      : 'border-[#CBD5E1] dark:border-[#243244] text-[#64748B]'
                  }`}
                >
                  {k === 'webapp' ? 'Web Application' : k === 'linux' ? 'Linux Server' : 'Student & Personal'}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {checklists[checklistTrack].map((item) => {
                const key = `${checklistTrack}:${item}`;
                return (
                  <label
                    key={key}
                    className="flex items-start gap-3 p-3 rounded-lg border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedItems[key])}
                      onChange={(e) => setCheckedItems((p) => ({ ...p, [key]: e.target.checked }))}
                      className="mt-1"
                    />
                    <span className={checkedItems[key] ? 'line-through opacity-60' : 'text-[#0F172A] dark:text-[#E2E8F0]'}>
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {/* Generic Text / Dual-Input Tools */}
        {![
          'password-generator',
          'file-integrity',
          'file-metadata',
          'port-dictionary',
          'http-status-dictionary',
          'linux-command-dictionary',
          'cyber-dictionary',
          'security-checklist',
        ].includes(tool.slug) && (
          <div className="space-y-4">
            {['base64', 'hex', 'binary', 'ascii', 'url-encoder', 'morse', 'caesar'].includes(tool.slug) && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModeToggle('encode')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    modeToggle === 'encode'
                      ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/10 text-[#059669] dark:text-[#00E69C]'
                      : 'border-[#CBD5E1] dark:border-[#243244] text-[#64748B]'
                  }`}
                >
                  Encode / Forward
                </button>
                <button
                  type="button"
                  onClick={() => setModeToggle('decode')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                    modeToggle === 'decode'
                      ? 'border-[#0284C7] dark:border-[#38BDF8] bg-[#0284C7]/10 text-[#0284C7] dark:text-[#38BDF8]'
                      : 'border-[#CBD5E1] dark:border-[#243244] text-[#64748B]'
                  }`}
                >
                  Decode / Reverse
                </button>
                {tool.slug === 'caesar' && (
                  <label className="flex items-center gap-2 text-xs">
                    <span>Shift:</span>
                    <input
                      type="number"
                      min={1}
                      max={25}
                      value={numVal}
                      onChange={(e) => setNumVal(Number(e.target.value))}
                      className="w-16 px-2 py-1 font-mono rounded border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A]"
                    />
                  </label>
                )}
              </div>
            )}

            {tool.slug === 'subnet-calculator' && (
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={inputA}
                  onChange={(e) => setInputA(e.target.value)}
                  placeholder="IPv4 address (e.g., 192.168.42.10)"
                  className="flex-1 min-w-[200px] px-3 py-2 font-mono text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
                />
                <span className="font-mono">/</span>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={numVal}
                  onChange={(e) => setNumVal(Number(e.target.value))}
                  aria-label="CIDR prefix"
                  className="w-20 px-3 py-2 font-mono text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
                />
              </div>
            )}

            {tool.slug !== 'subnet-calculator' && (
              <textarea
                rows={4}
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                placeholder={
                  tool.slug === 'regex-tester'
                    ? 'Enter regex pattern (e.g., \\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b)'
                    : tool.slug === 'incident-report-generator'
                      ? 'Incident title...'
                      : 'Enter input or click Example above...'
                }
                className="w-full p-3.5 font-mono text-xs sm:text-sm rounded-xl border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#059669] dark:focus:border-[#00E69C]"
              />
            )}

            {['file-hash-compare', 'regex-tester', 'incident-report-generator'].includes(tool.slug) && (
              <textarea
                rows={4}
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
                placeholder={
                  tool.slug === 'file-hash-compare'
                    ? 'Paste second hash to compare...'
                    : tool.slug === 'regex-tester'
                      ? 'Paste sample log lines to test regex against...'
                      : 'Paste technical evidence & remediation notes...'
                }
                className="w-full p-3.5 font-mono text-xs sm:text-sm rounded-xl border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              />
            )}
          </div>
        )}

        {/* Output Panel */}
        {finalOutput && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-[#059669] dark:text-[#00E69C]">Local Output</span>
              <button
                type="button"
                onClick={() => copyText(finalOutput)}
                className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] hover:underline"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Output
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-[#080D15] text-[#E2E8F0] border border-[#243244] font-mono text-xs overflow-x-auto whitespace-pre-wrap break-all">
              {finalOutput}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
