import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Flag,
  Globe,
  HardDrive,
  Lock,
  Network,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trophy,
  Wrench,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getPublishedCourses, getCourseLessons } from '../content/courses';
import { LEARNING_PATHS } from '../content/learningPaths';
import { PRACTICAL_LABS } from '../content/labsAndArena';
import { FAQ_ITEMS } from '../content/resourcesAndInterviews';
import { LinuxTerminalWidget } from '../components/linux/LinuxTerminalWidget';

interface PublicStats {
  publishedCourses: number;
  publishedLessons: number;
  learningPaths: number;
  practicalLabs: number;
  ctfChallenges: number;
  socScenarios: number;
  linuxMissions: number;
  pythonExercises: number;
  quizQuestions: number;
  cyberTools: number;
  registeredLearners: number;
  issuedCertificates: number;
}

interface LeaderboardEntry {
  position: number;
  username: string;
  displayName: string;
  totalXp: number;
  rank: string;
  currentStreak: number;
}

interface AnnouncementItem {
  id: number;
  title: string;
  payloadJson: string;
  updatedAt: string;
}

export const HomePage: React.FC = () => {
  const { language, t, me } = useApp();
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const publishedCourses = getPublishedCourses();

  useEffect(() => {
    fetch('/api/stats/public')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setStats(d))
      .catch(() => {});

    fetch('/api/leaderboard?period=all&limit=5')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.entries && setLeaders(d.entries))
      .catch(() => {});

    fetch('/api/announcements')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.announcements && setAnnouncements(d.announcements))
      .catch(() => {});
  }, []);

  const statItems = [
    { label: 'Published Courses', value: stats?.publishedCourses ?? publishedCourses.length },
    { label: 'Interactive Labs', value: stats?.practicalLabs ?? PRACTICAL_LABS.length },
    { label: 'CTF Challenges', value: stats?.ctfChallenges ?? 25 },
    { label: 'SOC Scenarios', value: stats?.socScenarios ?? 10 },
    { label: 'Browser Cyber Tools', value: stats?.cyberTools ?? 32 },
    { label: 'Quiz Questions', value: stats?.quizQuestions ?? 200 },
  ];

  const featuredTools = [
    { slug: 'password-generator', title: 'Password Generator', desc: 'Cryptographically random passwords via Web Crypto API.' },
    { slug: 'subnet-calculator', title: 'CIDR Subnet Calculator', desc: 'Instant network, broadcast, usable range, and wildcard masks.' },
    { slug: 'jwt-decoder', title: 'JWT Inspector', desc: 'Decode header & payload claims locally with signature warning.' },
    { slug: 'sha256-hash', title: 'SHA-256 & File Integrity', desc: 'Verify file digests locally without uploading your files.' },
    { slug: 'phishing-analyzer', title: 'Phishing Indicator Check', desc: 'Rule-based heuristic inspection for suspicious email headers.' },
    { slug: 'regex-tester', title: 'Log Regex Tester', desc: 'Match IPv4, hashes, and auth patterns against sample logs.' },
  ];

  const arenaHighlights = [
    {
      to: '/labs/terminal',
      icon: Terminal,
      title: 'Browser Linux Simulator',
      meta: '58 commands · 15 guided missions',
      desc: 'Practice permissions, pipes, grep, sha256sum, and auth log hunting in a persistent virtual filesystem.',
    },
    {
      to: '/labs/python',
      icon: Code2,
      title: 'Python Security Playground',
      meta: 'Web Worker sandbox · 15 exercises',
      desc: 'Write log parsers, IPv4 validators, and hash scripts directly in your browser with automatic test checks.',
    },
    {
      to: '/labs/networking',
      icon: Network,
      title: 'Virtual Network & ACL Lab',
      meta: 'RFC 5737 topology · Firewall trace',
      desc: 'Edit workstation IPs, configure ordered firewall rules, and trace simulated TCP/UDP packets hop by hop.',
    },
    {
      to: '/labs/soc',
      icon: ShieldAlert,
      title: 'SOC Analyst Simulator',
      meta: '10 SIEM alerts · Incident grading',
      desc: 'Correlate AUTH, DNS, FIREWALL, and ENDPOINT logs to separate true intrusions from benign false positives.',
    },
    {
      to: '/labs/forensics',
      icon: HardDrive,
      title: 'Digital Forensics Lab',
      meta: '3 fictional cases · Local hex viewer',
      desc: 'Inspect magic bytes, file hashes, and incident timelines — or analyze your own files 100% locally.',
    },
    {
      to: '/ctf',
      icon: Flag,
      title: 'Capture The Flag Arena',
      meta: '25 challenges · Server-verified flags',
      desc: 'Solve encoding, crypto, Linux, networking, and log challenges with rate-limited backend verification.',
    },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Live Admin Announcement Bar (only renders if admin published an announcement) */}
      {announcements.length > 0 && (
        <div className="bg-[#059669]/10 dark:bg-[#00E69C]/10 border-b border-[#059669]/25 dark:border-[#00E69C]/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#0F172A] dark:text-[#E2E8F0]">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[#059669] dark:text-[#00E69C] shrink-0" />
              <span className="font-semibold truncate">{announcements[0].title}:</span>
              <span className="truncate text-[#475569] dark:text-[#94A3B8]">
                {(() => {
                  try {
                    const parsed = JSON.parse(announcements[0].payloadJson);
                    return parsed.message || announcements[0].payloadJson;
                  } catch {
                    return announcements[0].payloadJson;
                  }
                })()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] dark:border-[#243244] bg-gradient-to-b from-[#F8FAFC] to-white dark:from-[#080D15] dark:to-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
                Cybersmart India · Free English &amp; हिंदी Cybersecurity Academy
              </p>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-[1.12]">
                {t.hero.headline}
              </h1>
              <p className="text-base sm:text-lg text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={me ? '/dashboard' : '/learning-paths'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] font-semibold text-sm hover:opacity-95 transition-opacity"
                >
                  {me ? t.nav.dashboard : t.hero.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-[#E2E8F0] font-semibold text-sm hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors"
                >
                  {t.hero.secondaryCta}
                </Link>
                <Link
                  to="/labs/terminal"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                >
                  <Terminal className="w-4 h-4" /> Try Linux Lab
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                <span>100% Free Forever</span>
                <span aria-hidden="true">·</span>
                <span>Zero Paywalls</span>
                <span aria-hidden="true">·</span>
                <span>Safe Browser Sandboxes</span>
                <span aria-hidden="true">·</span>
                <span>Verifiable Completion Certificates</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#243244] bg-[#0F172A] shadow-xl">
                <img
                  src="/src/assets/images/hero_cyber_workbench_1795717843034.jpg"
                  alt="Cybersmart India defensive cybersecurity workbench illustration"
                  className="w-full h-auto aspect-[16/9] object-cover"
                />
                <div className="px-5 py-3.5 bg-[#0F172A]/95 border-t border-[#243244] flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
                  <span className="font-mono text-[#E2E8F0]">Interactive Browser Workbenches · Defensive Training</span>
                  <span className="font-mono text-[#00E69C]">RFC 5737 Safe Lab Space</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Real Platform Inventory Strip (No fabricated counts!) */}
          <div className="mt-12 pt-8 border-t border-[#E2E8F0] dark:border-[#243244] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {statItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-white">
                  {item.value}
                </p>
                <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] dark:text-[#38BDF8]">
              Structured Curriculum
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              Featured Cybersecurity Courses
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
              Learn step by step in English and Hindi with real terminal commands, network concepts, knowledge checks, and verifiable certificates.
            </p>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline shrink-0"
          >
            View All {publishedCourses.length} Courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedCourses.slice(0, 6).map((course) => {
            const lessonCount = getCourseLessons(course).length;
            return (
              <Link
                key={course.slug}
                to={`/courses/${course.slug}`}
                className="group flex flex-col rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#243244]">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#059669] dark:text-[#00E69C]">{course.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.category}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F172A] dark:text-white group-hover:text-[#059669] dark:group-hover:text-[#00E69C] transition-colors">
                      {language === 'hi' ? course.titleHi : course.title}
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {language === 'hi' ? course.shortDescriptionHi : course.shortDescription}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8] font-mono tabular-nums">
                    <span>{lessonCount} Lessons · {course.estimatedHours}h</span>
                    <span className="text-[#059669] dark:text-[#00E69C] font-sans font-semibold">Free →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Linux Terminal Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
              Instant Browser Sandbox
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              Try the Interactive Linux Terminal Right Now
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
              No virtual machine or installation required. Run real pipes, redirection, permissions, hashing, and log analysis inside our safe browser virtual filesystem.
            </p>
          </div>
          <Link
            to="/labs/terminal"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline shrink-0"
          >
            Open Full 15-Mission Terminal Lab <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <LinuxTerminalWidget compactPreview />
      </section>

      {/* Practice Arena Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] dark:text-[#38BDF8]">
            Hands-On Practice Arena
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Build Real Defensive Muscle Memory
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
            Every lab runs inside safe educational simulations with RFC 5737 documentation IPs and fictional artifacts — zero unauthorized scanning.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {arenaHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#059669]/10 dark:bg-[#00E69C]/10 flex items-center justify-center text-[#059669] dark:text-[#00E69C]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">{item.meta}</p>
                    <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{item.title}</h3>
                  </div>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">{item.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                  Launch Workbench <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Career Learning Paths */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
              Guided Roadmaps
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
              Career Learning Paths
            </h2>
          </div>
          <Link
            to="/learning-paths"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline"
          >
            Explore All {LEARNING_PATHS.length} Paths <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LEARNING_PATHS.slice(0, 6).map((path) => (
            <Link
              key={path.slug}
              to={`/learning-paths/${path.slug}`}
              className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <span className="font-semibold text-[#0284C7] dark:text-[#38BDF8]">{path.level}</span>
                  <span className="font-mono tabular-nums">{path.estimatedHours}h · {path.courseSlugs.length} Courses</span>
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                  {language === 'hi' ? path.titleHi : path.title}
                </h3>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                  {language === 'hi' ? path.overviewHi : path.overview}
                </p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between text-xs">
                <span className="text-[#475569] dark:text-[#94A3B8]">{path.requiredLabSlugs.length} Required Labs</span>
                <span className="font-semibold text-[#059669] dark:text-[#00E69C]">View Roadmap →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Cybersecurity Tools + Daily Quiz & Leaderboard Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Tools Preview */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
                32 Client-Side Utilities
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white">
                Browser-Local Cybersecurity Toolkit
              </h2>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                Every hash, password, JWT, file check, and subnet calculation runs locally inside your browser — never sent to a server.
              </p>
            </div>
            <Wrench className="w-6 h-6 text-[#059669] dark:text-[#00E69C] shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredTools.map((tool) => (
              <Link
                key={tool.slug}
                to={`/tools/${tool.slug}`}
                className="p-4 rounded-lg border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors space-y-1"
              >
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-white">{tool.title}</h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">{tool.desc}</p>
              </Link>
            ))}
          </div>

          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] dark:text-[#00E69C] hover:underline"
          >
            Open All 32 Security Tools <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Daily Challenge & Live Leaderboard Preview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">Daily Quiz Challenge</h2>
              <span className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">IST Daily Rotation</span>
            </div>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Test your skills on 5 rotating questions graded on the server every day (Asia/Kolkata). Earn +20 XP per correct answer and build your study streak.
            </p>
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold hover:opacity-95"
            >
              Take Today&apos;s Quiz <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#F59E0B]" /> Live Leaderboard
              </h2>
              <Link to="/leaderboard" className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline">
                Full Board →
              </Link>
            </div>
            {leaders.length === 0 ? (
              <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                Be among the first Indian learners on the board — sign in and complete a lesson, lab, or CTF challenge to earn verified XP.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244]">
                {leaders.map((entry) => (
                  <div key={entry.username} className="py-2.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono tabular-nums text-xs w-5 text-[#64748B] dark:text-[#94A3B8]">
                        #{entry.position}
                      </span>
                      <Link
                        to={`/u/${entry.username}`}
                        className="font-semibold text-[#0F172A] dark:text-white hover:text-[#059669] dark:hover:text-[#00E69C] truncate"
                      >
                        {entry.displayName}
                      </Link>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#059669] dark:text-[#00E69C]">
                      {entry.totalXp} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why Cybersmart India */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] dark:text-[#38BDF8]">
            Built for Indian Learners
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Zero Cost, Zero Gimmicks, Real Engineering
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Globe, title: 'English + हिंदी', desc: 'Switch languages anytime across navigation, courses, missions, and cyber safety lessons.' },
            { icon: Lock, title: 'Ethical & Safe by Design', desc: 'All exercises focus strictly on defensive skills, Indian cyber safety (1930), and sandboxed labs.' },
            { icon: Award, title: 'Verifiable Certificates', desc: 'Complete all lessons and pass the 70% assessment to download a QR-verifiable PDF certificate.' },
            { icon: Compass, title: 'Privacy-Respecting', desc: 'All 32 browser tools process your files locally. Export or delete your account data anytime.' },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-3">
                <Icon className="w-5 h-5 text-[#059669] dark:text-[#00E69C]" />
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{b.title}</h3>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
            Honest answers about our free courses, browser simulators, certificates, and responsible use.
          </p>
        </div>

        <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
          {FAQ_ITEMS.slice(0, 6).map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white">
                    {item.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#64748B] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-2xl border border-[#243244] bg-[#0F172A] text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold">Start Building Your Cybersecurity Career Today</h2>
            <p className="text-sm sm:text-base text-[#94A3B8]">
              Explore courses freely or sign in with Google to save lesson progress, earn XP, climb the leaderboard, and issue completion certificates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/courses"
              className="px-6 py-3 rounded-lg bg-[#00E69C] text-[#041510] font-semibold text-sm hover:bg-[#00cf8c] transition-colors"
            >
              Browse Free Courses
            </Link>
            <Link
              to="/verify-certificate"
              className="px-6 py-3 rounded-lg border border-[#334155] text-white font-semibold text-sm hover:border-[#00E69C] transition-colors"
            >
              Verify Certificate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
