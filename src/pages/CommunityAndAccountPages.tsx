import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Award,
  Bookmark,
  CheckCircle2,
  Download,
  ExternalLink,
  Flame,
  LogIn,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Trophy,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  BLOG_POSTS,
  CHEAT_SHEETS,
  FAQ_ITEMS,
  GLOSSARY_TERMS,
  INTERVIEW_QUESTIONS,
} from '../content/resourcesAndInterviews';
import { getPublishedCourses, getCourseLessons } from '../content/courses';
import { SafeMarkdown } from '../components/common/SafeMarkdown';
import { ACHIEVEMENT_BADGES } from '../utils/gamification';

// ==================== 1. LEADERBOARD PAGE ====================
interface LeaderboardItem {
  position: number;
  username: string;
  displayName: string;
  totalXp: number;
  periodXp: number;
  rank: string;
  currentStreak: number;
}

export const LeaderboardPage: React.FC = () => {
  const [period, setPeriod] = useState<'all' | 'weekly' | 'monthly'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [entries, setEntries] = useState<LeaderboardItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const pageSize = 20;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      period,
      search: search.trim(),
      limit: String(pageSize),
      offset: String(page * pageSize),
    });
    fetch(`/api/leaderboard?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { entries: [], total: 0 }))
      .then((d) => {
        setEntries(d.entries || []);
        setTotal(d.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [period, search, page]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#F59E0B]">
          Verified XP Standings · Privacy-Respecting Public Profiles
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2.5">
          <Trophy className="w-7 h-7 text-[#F59E0B]" /> Cybersmart India Leaderboard
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Only verified server-side XP from completed lessons, labs, CTF solves, quizzes, and SOC triage counts toward rankings.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['all', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPeriod(p);
                setPage(0);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold border capitalize ${
                period === p
                  ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/10 dark:bg-[#00E69C]/10 text-[#059669] dark:text-[#00E69C]'
                  : 'border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#475569] dark:text-[#94A3B8]'
              }`}
            >
              {p === 'all' ? 'All-Time' : p}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            placeholder="Search by username..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] text-xs text-[#64748B] dark:text-[#94A3B8]">
            <tr>
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Learner</th>
              <th className="py-3 px-4">Rank Tier</th>
              <th className="py-3 px-4">Streak</th>
              <th className="py-3 px-4 text-right">{period === 'all' ? 'Total XP' : 'Period XP'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243244]">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-[#64748B]">
                  Loading standings...
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-[#64748B]">
                  No public learners ranked in this period yet. Sign in and complete a lesson or lab to claim #1!
                </td>
              </tr>
            ) : (
              entries.map((row) => (
                <tr key={row.username} className="hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50">
                  <td className="py-3 px-4 font-mono tabular-nums font-bold text-[#64748B] dark:text-[#94A3B8]">
                    #{row.position}
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to={`/u/${row.username}`}
                      className="font-semibold text-[#0F172A] dark:text-white hover:text-[#059669] dark:hover:text-[#00E69C]"
                    >
                      {row.displayName}{' '}
                      <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">@{row.username}</span>
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#0284C7] dark:text-[#38BDF8] font-medium">
                    {row.rank}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#F59E0B]">
                    {row.currentStreak}d
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-bold text-[#059669] dark:text-[#00E69C]">
                    {period === 'all' ? row.totalXp : row.periodXp} XP
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {total > pageSize && (
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="px-3 py-1.5 rounded border border-[#CBD5E1] dark:border-[#243244] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-[#64748B]">Page {page + 1}</span>
          <button
            type="button"
            disabled={(page + 1) * pageSize >= total}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded border border-[#CBD5E1] dark:border-[#243244] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

// ==================== 2. CERTIFICATES + REAL PDF/QR GENERATION & VERIFICATION ====================
export const CertificatesPage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast, signInWithGoogle } = useApp();
  const [issuingSlug, setIssuingSlug] = useState<string | null>(null);
  const publishedCourses = getPublishedCourses().filter((c) => c.certificateEligible);

  const downloadPdfCertificate = async (cert: {
    certificateId: string;
    studentName: string;
    courseTitle: string;
    issuedAt: string;
  }) => {
    try {
      const verifyUrl = `${window.location.origin}/verify-certificate/${cert.certificateId}`;
      const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 140, margin: 1 });

      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const w = doc.internal.pageSize.getWidth();
      const h = doc.internal.pageSize.getHeight();

      doc.setFillColor(8, 13, 21);
      doc.rect(0, 0, w, h, 'F');
      doc.setDrawColor(0, 230, 156);
      doc.setLineWidth(3);
      doc.rect(28, 28, w - 56, h - 56);

      doc.setTextColor(0, 230, 156);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('CYBERSMART INDIA · LEARN. PRACTICE. SECURE.', w / 2, 95, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(34);
      doc.text('Certificate of Course Completion', w / 2, 150, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(14);
      doc.text('This certifies that', w / 2, 200, { align: 'center' });

      doc.setTextColor(0, 230, 156);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(28);
      doc.text(cert.studentName, w / 2, 248, { align: 'center' });

      doc.setTextColor(226, 232, 240);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(14);
      doc.text('has successfully completed all required lessons and passed the final assessment for', w / 2, 290, {
        align: 'center',
      });

      doc.setTextColor(56, 189, 248);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(cert.courseTitle, w / 2, 334, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFont('courier', 'normal');
      doc.setFontSize(11);
      doc.text(`Certificate ID: ${cert.certificateId}`, 60, h - 105);
      doc.text(`Issued On: ${new Date(cert.issuedAt).toLocaleDateString('en-IN')}`, 60, h - 85);
      doc.text(`Verify Online: ${verifyUrl}`, 60, h - 65);

      doc.addImage(qrDataUrl, 'PNG', w - 165, h - 165, 105, 105);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(
        'Educational platform completion certificate issued by Cybersmart India (non-governmental, free online learning credential).',
        w / 2,
        h - 40,
        { align: 'center' }
      );

      doc.save(`${cert.certificateId}-${cert.courseTitle.replace(/\s+/g, '_')}.pdf`);
      addToast('PDF certificate downloaded with embedded verification QR code.', 'success');
    } catch {
      addToast('Failed to render PDF certificate.', 'error');
    }
  };

  const handleIssue = async (courseSlug: string) => {
    if (!me) {
      await signInWithGoogle();
      return;
    }
    setIssuingSlug(courseSlug);
    try {
      const res = await apiFetch<{ certificate: { certificateId: string } }>('/api/certificates/issue', {
        method: 'POST',
        body: JSON.stringify({ courseSlug, showNamePublicly: true }),
      });
      await refreshMe();
      addToast(`Certificate ${res.certificate.certificateId} issued!`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Not eligible yet.', 'error');
    } finally {
      setIssuingSlug(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
            Free Completion Credentials · Public QR Verification
          </p>
          <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">My Certificates</h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
            Complete 100% of a published course&apos;s lessons and pass its topic assessment with 70%+ to unlock a verifiable Cybersmart India PDF certificate.
          </p>
        </div>
        <Link
          to="/verify-certificate"
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-xs font-semibold text-[#0F172A] dark:text-white hover:border-[#059669]"
        >
          Public Verification Lookup →
        </Link>
      </div>

      {!me ? (
        <div className="p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-center space-y-4">
          <Award className="w-8 h-8 mx-auto text-[#059669] dark:text-[#00E69C]" />
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
            Sign in with Google to view your earned certificates and course eligibility status.
          </p>
          <button
            type="button"
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
          >
            <LogIn className="w-4 h-4" /> Continue with Google
          </button>
        </div>
      ) : (
        <>
          {/* Issued Certificates */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">
              Issued Certificates ({me.certificates.length})
            </h2>
            {me.certificates.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                No certificates issued yet — track your course eligibility below.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {me.certificates.map((cert) => (
                  <div
                    key={cert.certificateId}
                    className="p-6 rounded-xl border border-[#059669]/35 dark:border-[#00E69C]/35 bg-white dark:bg-[#111C2D] space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-[#059669] dark:text-[#00E69C]">{cert.certificateId}</p>
                        <h3 className="text-lg font-bold text-[#0F172A] dark:text-white">{cert.courseTitle}</h3>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                          Issued to {cert.studentName} on {new Date(cert.issuedAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                      <Award className="w-6 h-6 text-[#059669] dark:text-[#00E69C] shrink-0" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadPdfCertificate(cert)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" /> Download PDF + QR
                      </button>
                      <Link
                        to={`/verify-certificate/${cert.certificateId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-xs font-semibold text-[#0F172A] dark:text-white"
                      >
                        Verify Link <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Eligibility Tracker */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-white">Course Certificate Eligibility</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedCourses.map((course) => {
                const lessons = getCourseLessons(course);
                const done = lessons.filter((l) =>
                  me.completedLessonKeys.includes(`${course.slug}:${l.slug}`)
                ).length;
                const passedQuiz = me.quizAttempts.some(
                  (q) => q.passed && (q.quizKey === `topic-${course.slug}` || q.quizKey === course.slug)
                );
                const alreadyIssued = me.certificates.some((c) => c.courseSlug === course.slug);
                const eligible = done >= lessons.length && passedQuiz;

                return (
                  <div
                    key={course.slug}
                    className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{course.title}</h3>
                    <div className="text-xs font-mono space-y-1 text-[#64748B] dark:text-[#94A3B8]">
                      <p>Lessons: {done}/{lessons.length}</p>
                      <p>Assessment (70%+): {passedQuiz ? 'Passed' : 'Pending'}</p>
                    </div>
                    {alreadyIssued ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] dark:text-[#22C55E]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Certificate Issued
                      </span>
                    ) : eligible ? (
                      <button
                        type="button"
                        onClick={() => handleIssue(course.slug)}
                        disabled={issuingSlug === course.slug}
                        className="px-3.5 py-2 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-xs font-semibold"
                      >
                        {issuingSlug === course.slug ? 'Issuing...' : 'Issue Certificate'}
                      </button>
                    ) : (
                      <Link
                        to={`/courses/${course.slug}`}
                        className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                      >
                        Continue Course →
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const VerifyCertificatePage: React.FC = () => {
  const { id } = useParams();
  const [certInput, setCertInput] = useState(id || '');
  const [loading, setLoading] = useState(false);
  const [record, setRecord] = useState<{
    valid: boolean;
    certificateId?: string;
    courseTitle?: string;
    studentName?: string;
    issuedAt?: string;
    isRevoked?: boolean;
    revokedReason?: string | null;
    issuer?: string;
    disclaimer?: string;
    error?: string;
  } | null>(null);

  const lookup = async (targetId: string) => {
    const clean = targetId.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(clean)}`);
      const data = await res.json();
      setRecord(data);
    } catch {
      setRecord({ valid: false, error: 'Unable to reach verification service.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) lookup(id);
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Public Credential Verification
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Verify Certificate</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Enter a Cybersmart India certificate ID (e.g., CSI-2026-XXXXXXXX) to verify authenticity directly against our PostgreSQL ledger.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(certInput);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={certInput}
          onChange={(e) => setCertInput(e.target.value)}
          placeholder="CSI-2026-XXXXXXXX"
          className="flex-1 px-4 py-3 font-mono text-sm rounded-xl border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-xl bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
        >
          {loading ? 'Checking...' : 'Verify'}
        </button>
      </form>

      {record && (
        <div
          className={`p-6 rounded-2xl border space-y-3 ${
            record.valid
              ? 'border-[#16A34A]/40 bg-[#16A34A]/5'
              : 'border-[#DC2626]/40 bg-[#DC2626]/5'
          }`}
        >
          <div className="flex items-center gap-2">
            {record.valid ? (
              <CheckCircle2 className="w-6 h-6 text-[#16A34A] dark:text-[#22C55E]" />
            ) : (
              <XCircle className="w-6 h-6 text-[#DC2626] dark:text-[#F87171]" />
            )}
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
              {record.valid
                ? 'Valid Cybersmart India Certificate'
                : record.isRevoked
                  ? 'Certificate Revoked'
                  : 'Certificate Not Found'}
            </h2>
          </div>

          {record.certificateId ? (
            <div className="text-sm space-y-1.5 text-[#0F172A] dark:text-[#E2E8F0]">
              <p><span className="text-[#64748B]">Certificate ID:</span> <span className="font-mono">{record.certificateId}</span></p>
              <p><span className="text-[#64748B]">Learner Name:</span> {record.studentName}</p>
              <p><span className="text-[#64748B]">Course Completed:</span> {record.courseTitle}</p>
              <p><span className="text-[#64748B]">Issued Date:</span> {record.issuedAt ? new Date(record.issuedAt).toLocaleDateString('en-IN') : '—'}</p>
              {record.revokedReason && <p className="text-[#DC2626]">Reason: {record.revokedReason}</p>}
              {record.disclaimer && (
                <p className="pt-2 text-xs text-[#64748B] dark:text-[#94A3B8] border-t border-[#E2E8F0] dark:border-[#243244]">
                  {record.disclaimer}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{record.error}</p>
          )}
        </div>
      )}
    </div>
  );
};

// ==================== 3. RESOURCES, INTERVIEW PREP, BLOG ====================
export const ResourcesPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const filteredSheets = CHEAT_SHEETS.filter(
    (c) =>
      !search.trim() ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Reference Library · Zero Paywalls
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Cheat Sheets &amp; Glossary</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
          Quick defensive command references, port tables, incident response checklists, and key cybersecurity definitions.
        </p>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search cheat sheets..."
        className="w-full max-w-md px-4 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSheets.map((sheet) => (
          <div
            key={sheet.slug}
            className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4"
          >
            <div>
              <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">{sheet.category}</p>
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{sheet.title}</h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{sheet.summary}</p>
            </div>
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] text-xs">
              {sheet.items.map((it) => (
                <div key={it.label} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <code className="font-mono text-[#059669] dark:text-[#00E69C] font-semibold">{it.label}</code>
                  <span className="text-[#475569] dark:text-[#94A3B8]">{it.detail}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[#0F172A] dark:text-white">Cybersecurity Glossary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GLOSSARY_TERMS.map((g) => (
            <div
              key={g.term}
              className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-1"
            >
              <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">{g.category}</p>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">{g.term}</h3>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">{g.definition}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const InterviewPrepPage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(INTERVIEW_QUESTIONS[0].id);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
    });
  }, [search, category]);

  const toggleBookmark = async (id: string, title: string) => {
    if (!me) {
      addToast('Sign in with Google to bookmark interview questions.', 'info');
      return;
    }
    try {
      const res = await apiFetch<{ bookmarked: boolean }>('/api/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify({ itemType: 'interview', itemKey: id, title }),
      });
      await refreshMe();
      addToast(res.bookmarked ? 'Question bookmarked.' : 'Bookmark removed.', 'info');
    } catch {
      addToast('Bookmark update failed.', 'error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] dark:text-[#38BDF8]">
          50 Verified Technical Q&amp;A · Fresher &amp; SOC L1 Prep
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">
          Cybersecurity Interview Preparation
        </h1>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search 50 interview questions..."
          className="flex-1 min-w-[220px] px-4 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter interview topic"
          className="px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All Topics (50)' : c}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((q) => {
          const isOpen = openId === q.id;
          const bookmarked = Boolean(me?.bookmarks.some((b) => b.itemType === 'interview' && b.itemKey === q.id));
          return (
            <div
              key={q.id}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden"
            >
              <div className="px-5 py-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : q.id)}
                  className="text-left flex-1 space-y-1"
                >
                  <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">
                    {q.category} · {q.difficulty}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white">
                    {q.question}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(q.id, q.question)}
                  className={`p-2 rounded-lg border ${
                    bookmarked
                      ? 'border-[#059669] text-[#059669] dark:text-[#00E69C]'
                      : 'border-[#E2E8F0] dark:border-[#243244] text-[#64748B]'
                  }`}
                  aria-label="Bookmark interview question"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
              {isOpen && (
                <div className="px-5 pb-4 pt-2 border-t border-[#E2E8F0] dark:border-[#243244] text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                  {q.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BlogListPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <div className="space-y-1.5">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
        Articles &amp; Indian Cyber Guides
      </p>
      <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Cybersmart India Blog</h1>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {BLOG_POSTS.map((post) => (
        <Link
          key={post.slug}
          to={`/blog/${post.slug}`}
          className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#059669] dark:hover:border-[#00E69C] space-y-3"
        >
          <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">
            {post.category} · {post.readMinutes} min read · {post.publishedDate}
          </p>
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{post.title}</h2>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{post.excerpt}</p>
        </Link>
      ))}
    </div>
  </div>
);

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Article Not Found</h1>
        <Link to="/blog" className="text-sm font-semibold text-[#059669]">← Back to Blog</Link>
      </div>
    );
  }
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-[#64748B] hover:text-[#059669]">
        <ArrowLeft className="w-4 h-4" /> All Articles
      </Link>
      <div className="space-y-2">
        <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">
          {post.category} · {post.publishedDate} · {post.readMinutes} min read
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">{post.title}</h1>
      </div>
      <div className="p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
        <SafeMarkdown markdown={post.content} />
      </div>
    </article>
  );
};

// ==================== 4. PROFILE, PUBLIC PROFILE & AUTH PAGES ====================
export const ProfilePage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast, signInWithGoogle, signOut } = useApp();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(me?.user.displayName || '');
  const [username, setUsername] = useState(me?.user.username || '');
  const [bio, setBio] = useState(me?.user.bio || '');
  const [githubUrl, setGithubUrl] = useState(me?.user.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(me?.user.linkedinUrl || '');
  const [isPublic, setIsPublic] = useState(me?.user.isPublic ?? true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (me) {
      setDisplayName(me.user.displayName);
      setUsername(me.user.username);
      setBio(me.user.bio);
      setGithubUrl(me.user.githubUrl);
      setLinkedinUrl(me.user.linkedinUrl);
      setIsPublic(me.user.isPublic);
    }
  }, [me]);

  if (!me) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Sign In Required</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Sign in with Google to manage your Cybersmart India learner profile and privacy settings.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
        >
          <LogIn className="w-4 h-4" /> Continue with Google
        </button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({ displayName, username, bio, githubUrl, linkedinUrl, isPublic }),
      });
      await refreshMe();
      addToast('Profile updated cleanly.', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const data = await apiFetch('/api/me/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cybersmart-india-${me.user.username}-export.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('Account data exported as JSON.', 'success');
    } catch {
      addToast('Failed to export account data.', 'error');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await apiFetch('/api/me', { method: 'DELETE' });
      await signOut();
      navigate('/');
      addToast('Your account and records were permanently deleted.', 'info');
    } catch {
      addToast('Failed to delete account.', 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">Profile &amp; Privacy</h1>
          <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
            {me.user.email} · Role: {me.user.role}
          </p>
        </div>
        {isPublic && (
          <Link
            to={`/u/${me.user.username}`}
            className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
          >
            View Public Profile (/u/{me.user.username}) →
          </Link>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">Display Name</span>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">Username</span>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[#0F172A] dark:text-white">Bio</span>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your cybersecurity learning goals..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">GitHub URL (Optional)</span>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">LinkedIn URL (Optional)</span>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[#0F172A] dark:text-[#E2E8F0]">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          <span>Show my profile and XP on the public leaderboard (email is never displayed)</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
        >
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>

      {/* Data Export & Account Deletion */}
      <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Your Data Rights</h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Download a full JSON export of your learning progress or permanently delete your account.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-xs font-semibold text-[#0F172A] dark:text-white"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DC2626]/40 text-xs font-semibold text-[#DC2626] dark:text-[#F87171] hover:bg-[#DC2626]/10"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export const PublicProfilePage: React.FC = () => {
  const { username } = useParams();
  const [profile, setProfile] = useState<{
    username: string;
    displayName: string;
    bio: string;
    rank: string;
    totalXp: number;
    currentStreak: number;
    completedCoursesCount: number;
    solvedCtfsCount: number;
    badges: string[];
    certificates: Array<{ certificateId: string; courseTitle: string; issuedAt: string }>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    fetch(`/api/profile/public/${encodeURIComponent(username)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Public profile not found or set to private.'))))
      .then(setProfile)
      .catch((e) => setError(e.message));
  }, [username]);

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Profile Unavailable</h1>
        <p className="text-sm text-[#64748B]">{error}</p>
        <Link to="/leaderboard" className="text-sm font-semibold text-[#059669]">← Back to Leaderboard</Link>
      </div>
    );
  }

  if (!profile) {
    return <div className="max-w-xl mx-auto px-4 py-16 text-center text-sm text-[#64748B]">Loading learner profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-[#059669] dark:text-[#00E69C]">@{profile.username} · {profile.rank}</p>
            <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">{profile.displayName}</h1>
          </div>
          <div className="flex items-center gap-6 font-mono">
            <div>
              <p className="text-xs font-sans text-[#64748B]">Verified XP</p>
              <p className="text-xl font-bold text-[#059669] dark:text-[#00E69C]">{profile.totalXp}</p>
            </div>
            <div>
              <p className="text-xs font-sans text-[#64748B]">Streak</p>
              <p className="text-xl font-bold text-[#F59E0B] flex items-center gap-1">
                <Flame className="w-4 h-4" /> {profile.currentStreak}d
              </p>
            </div>
          </div>
        </div>
        {profile.bio && <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{profile.bio}</p>}
        <div className="flex flex-wrap gap-6 text-xs font-mono text-[#64748B] dark:text-[#94A3B8] pt-2 border-t border-[#E2E8F0] dark:border-[#243244]">
          <span>Courses Completed: {profile.completedCoursesCount}</span>
          <span>CTF Challenges Solved: {profile.solvedCtfsCount}</span>
          <span>Badges: {profile.badges.length}</span>
        </div>
      </div>

      {profile.badges.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">Unlocked Badges</h2>
          <div className="flex flex-wrap gap-3">
            {profile.badges.map((bk) => {
              const def = ACHIEVEMENT_BADGES.find((b) => b.key === bk);
              return (
                <div key={bk} className="px-4 py-2 rounded-lg border border-[#059669]/40 bg-[#059669]/10 text-xs font-semibold text-[#059669] dark:text-[#00E69C]">
                  {def?.title || bk}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {profile.certificates.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">Verified Certificates</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.certificates.map((c) => (
              <Link
                key={c.certificateId}
                to={`/verify-certificate/${c.certificateId}`}
                className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#059669] space-y-1"
              >
                <p className="font-mono text-xs text-[#059669] dark:text-[#00E69C]">{c.certificateId}</p>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">{c.courseTitle}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AuthPage: React.FC<{ mode: 'login' | 'register' | 'forgot' | 'reset' }> = ({ mode }) => {
  const { me, signInWithGoogle } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (me) navigate('/dashboard');
  }, [me, navigate]);

  const title =
    mode === 'register'
      ? 'Create Your Free Cybersmart India Account'
      : mode === 'forgot' || mode === 'reset'
        ? 'Account Recovery via Google Auth'
        : 'Sign In to Cybersmart India';

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-6 text-center">
        <div className="w-12 h-12 mx-auto rounded-xl bg-[#059669]/10 dark:bg-[#00E69C]/10 flex items-center justify-center text-[#059669] dark:text-[#00E69C]">
          <UserCheck className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">{title}</h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            Cybersmart India uses zero-cost, phishing-resistant Google OAuth via Firebase Authentication so students never have to manage extra passwords or pay for SMS/email verification services.
          </p>
        </div>

        <button
          type="button"
          onClick={signInWithGoogle}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] font-semibold text-sm hover:opacity-95"
        >
          <LogIn className="w-4 h-4" /> Continue with Google
        </button>

        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
          By continuing, you agree to our{' '}
          <Link to="/terms" className="text-[#0284C7] dark:text-[#38BDF8] hover:underline">Terms</Link>,{' '}
          <Link to="/privacy-policy" className="text-[#0284C7] dark:text-[#38BDF8] hover:underline">Privacy Policy</Link>, and{' '}
          <Link to="/responsible-use" className="text-[#0284C7] dark:text-[#38BDF8] hover:underline">Ethical Use Policy</Link>.
        </p>
      </div>
    </div>
  );
};

// ==================== 5. STATIC, LEGAL, CONTACT & 404 PAGES ====================
export const ContactPage: React.FC = () => {
  const { me, apiFetch, addToast } = useApp();
  const [name, setName] = useState(me?.user.displayName || '');
  const [email, setEmail] = useState(me?.user.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/support', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      setSent(true);
      addToast('Message submitted to the Cybersmart India team.', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to submit message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Contact &amp; Support</h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Report curriculum typos, suggest free cybersecurity courses, or reach out for responsible vulnerability disclosure. For financial cyber fraud emergencies in India, call <strong>1930</strong> or visit <strong>cybercrime.gov.in</strong> immediately.
        </p>
      </div>

      {sent ? (
        <div className="p-6 rounded-2xl border border-[#16A34A]/40 bg-[#16A34A]/10 space-y-2">
          <h2 className="text-lg font-bold text-[#16A34A] dark:text-[#22C55E]">Thank you — Message Received</h2>
          <p className="text-sm text-[#0F172A] dark:text-[#E2E8F0]">
            Your request has been saved cleanly in our support queue for administrator review.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-white">Your Name</span>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-white">Email Address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              />
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">Subject</span>
            <input
              type="text"
              required
              minLength={3}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[#0F172A] dark:text-white">Message</span>
            <textarea
              rows={5}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
          >
            <Send className="w-4 h-4" /> {submitting ? 'Submitting...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
};

export const StaticInfoPage: React.FC<{
  kind: 'about' | 'faq' | 'privacy' | 'terms' | 'responsible';
}> = ({ kind }) => {
  if (kind === 'faq') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Frequently Asked Questions</h1>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.q}
              className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-2"
            >
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">{item.q}</h2>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const contentMap: Record<Exclude<typeof kind, 'faq'>, { title: string; markdown: string }> = {
    about: {
      title: 'About Cybersmart India',
      markdown: `## Learn. Practice. Secure.\n\n**Cybersmart India** is a free, ethical, browser-first cybersecurity academy designed for Indian students, college learners, and aspiring blue-team defenders.\n\n### Our Principles\n- **100% Free Education:** No paywalls, no upsells, and no fabricated testimonials.\n- **Bilingual Accessibility:** Learn in English and Hindi across courses, labs, and cyber hygiene guides.\n- **Safe Browser Simulations:** Our Linux Terminal, Python Worker Playground, Networking Topology Lab, SOC Simulator, Digital Forensics Workspace, and 32 Security Tools run inside controlled, ethical environments using RFC 5737 documentation IPs.\n- **India Cyber Safety Focus:** Practical awareness for UPI/QR safety, SIM-swap defense, and official reporting via **1930** and **cybercrime.gov.in**.`,
    },
    privacy: {
      title: 'Privacy Policy',
      markdown: `## Minimal Data Collection\n\nCybersmart India respects student privacy:\n\n- **Client-Side Tools:** All 32 cybersecurity tools and the local Digital Forensics file inspector run 100% inside your browser. Files, hashes, passwords, and JWTs you inspect are never uploaded to our server.\n- **Account Records:** When you sign in with Google, we store your UID, email, username, display name, and verified learning progress (completed lessons, labs, quizzes, CTF solves, and certificates) in PostgreSQL.\n- **Public Visibility:** Your email address is never exposed on public profiles or leaderboards. You can toggle public visibility, export all your data as JSON, or permanently delete your account anytime from \`/profile\`.`,
    },
    terms: {
      title: 'Terms of Use',
      markdown: `## Educational & Ethical Terms\n\n- All Cybersmart India courses, labs, and certificates are provided free of charge for lawful defensive education.\n- Certificates issued by Cybersmart India verify course completion on this platform and are not government-accredited or commercial vendor certifications.\n- Attempting to abuse rate limits, manipulate XP, attack external third-party networks, or scrape restricted endpoints violates these terms and may result in account suspension.`,
    },
    responsible: {
      title: 'Responsible & Ethical Use Policy',
      markdown: `## Strictly Defensive & Authorized Practice\n\nCybersecurity skills carry ethical and legal responsibilities under India's Information Technology Act, 2000 (as amended) and CERT-In guidelines.\n\n1. **Never target systems without explicit written authorization.**\n2. **Practice inside our safe browser simulators** using RFC 5737 documentation IPs (\`192.0.2.0/24\`, \`198.51.100.0/24\`, \`203.0.113.0/24\`).\n3. **Report vulnerabilities responsibly** via our Contact page or to CERT-In (\`incident@cert-in.org.in\`).\n4. **Report financial cyber fraud immediately** in India by calling **1930** or submitting a complaint at \`https://cybercrime.gov.in\`.`,
    },
  };

  const doc = contentMap[kind];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">{doc.title}</h1>
      <div className="p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
        <SafeMarkdown markdown={doc.markdown} />
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
    <ShieldCheck className="w-10 h-10 mx-auto text-[#059669] dark:text-[#00E69C]" />
    <p className="font-mono text-sm text-[#059669] dark:text-[#00E69C]">HTTP 404</p>
    <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">Page Not Found</h1>
    <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
      The route you requested does not exist on Cybersmart India.
    </p>
    <Link
      to="/"
      className="inline-block px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
    >
      Return Home
    </Link>
  </div>
);
