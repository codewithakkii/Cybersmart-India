import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  HelpCircle,
  Search,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CTF_CHALLENGES,
  CtfChallengePublic,
  SOC_SCENARIOS,
} from '../content/labsAndArena';
import { useApp } from '../contexts/AppContext';

// ==================== 1. CTF ARENA (SERVER-SIDE FLAG VERIFICATION) ====================
export const CtfArenaPage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [selected, setSelected] = useState<CtfChallengePublic | null>(CTF_CHALLENGES[0]);
  const [flagInput, setFlagInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localSolved, setLocalSolved] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(CTF_CHALLENGES.map((c) => c.category)))],
    []
  );

  const solvedSet = useMemo(
    () => new Set([...localSolved, ...(me?.solvedCtfSlugs || [])]),
    [localSolved, me]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CTF_CHALLENGES.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (difficulty !== 'All' && c.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    });
  }, [search, category, difficulty]);

  const handleSubmitFlag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !flagInput.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch<{
        correct: boolean;
        message: string;
        xpAwarded: number;
      }>('/api/ctf/submit', {
        method: 'POST',
        body: JSON.stringify({
          challengeSlug: selected.slug,
          flag: flagInput.trim(),
        }),
      });
      setFeedback({ ok: res.correct, msg: res.message });
      if (res.correct) {
        setLocalSolved((prev) => Array.from(new Set([...prev, selected.slug])));
        setFlagInput('');
        addToast(res.message, 'success');
        if (me) await refreshMe();
      } else {
        addToast('Incorrect flag — check CSI{...} format.', 'error');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Flag verification failed.';
      setFeedback({ ok: false, msg });
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
            Server-Verified Flags · Flag Format CSI&#123;...&#125;
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            Capture The Flag (CTF) Arena
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
            Solve 25 hands-on defensive &amp; analytical challenges. All flags are strictly verified server-side with rate-limiting and timing-safe comparison.
          </p>
        </div>
        <div className="font-mono tabular-nums text-sm font-semibold text-[#059669] dark:text-[#00E69C]">
          Solved: {solvedSet.size} / {CTF_CHALLENGES.length}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search CTF challenges..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter CTF category"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter CTF difficulty"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy (50 XP)</option>
            <option value="Medium">Medium (100 XP)</option>
            <option value="Hard">Hard (200 XP)</option>
          </select>
        </div>
      </div>

      {/* Split View: Challenge List + Active Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((ch) => {
            const solved = solvedSet.has(ch.slug);
            const active = selected?.slug === ch.slug;
            return (
              <button
                key={ch.slug}
                type="button"
                onClick={() => {
                  setSelected(ch);
                  setShowHint(false);
                  setFeedback(null);
                  setFlagInput('');
                }}
                className={`text-left p-4 rounded-xl border transition-colors space-y-2 ${
                  active
                    ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/5 dark:bg-[#00E69C]/5'
                    : 'border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#0284C7] dark:hover:border-[#38BDF8]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#0284C7] dark:text-[#38BDF8] font-semibold">
                    {ch.category} · {ch.difficulty}
                  </span>
                  {solved ? (
                    <span className="inline-flex items-center gap-1 text-[#16A34A] dark:text-[#22C55E] font-mono font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> SOLVED
                    </span>
                  ) : (
                    <span className="font-mono text-[#64748B] dark:text-[#94A3B8]">+{ch.points} XP</span>
                  )}
                </div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">{ch.title}</h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-2">
                  {ch.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Challenge Inspector */}
        {selected && (
          <div className="lg:col-span-5 p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-5 lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">
                  {selected.category} · {selected.difficulty} · +{selected.points} XP
                </p>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{selected.title}</h2>
              </div>
              <Flag className="w-5 h-5 text-[#059669] dark:text-[#00E69C] shrink-0" />
            </div>

            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              {selected.description}
            </p>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                Challenge Artifact: {selected.artifactTitle}
              </p>
              <pre className="p-3.5 rounded-xl bg-[#080D15] text-[#E2E8F0] border border-[#243244] font-mono text-xs overflow-x-auto whitespace-pre-wrap break-all">
                {selected.artifactContent}
              </pre>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
              >
                <HelpCircle className="w-3.5 h-3.5" /> {showHint ? 'Hide Hint' : 'Reveal Hint'}
              </button>
              {showHint && (
                <p className="mt-2 p-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#243244] text-xs font-mono text-[#059669] dark:text-[#00E69C]">
                  {selected.hint}
                </p>
              )}
            </div>

            <form onSubmit={handleSubmitFlag} className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#243244]">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-white">
                  Submit Flag
                </span>
                <input
                  type="text"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  placeholder="CSI{your_flag_here}"
                  className="w-full px-3.5 py-2.5 font-mono text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white focus:outline-none focus:border-[#059669] dark:focus:border-[#00E69C]"
                />
              </label>
              <button
                type="submit"
                disabled={submitting || !flagInput.trim()}
                className="w-full py-2.5 px-4 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold hover:opacity-95 disabled:opacity-50"
              >
                {submitting ? 'Verifying on server...' : 'Verify Flag'}
              </button>
            </form>

            {feedback && (
              <div
                className={`p-3 rounded-lg text-xs font-medium flex items-start justify-between gap-2 ${
                  feedback.ok
                    ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#22C55E] border border-[#16A34A]/30'
                    : 'bg-[#DC2626]/15 text-[#DC2626] dark:text-[#F87171] border border-[#DC2626]/30'
                }`}
              >
                <span>{feedback.msg}</span>
                <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss feedback">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== 2. SOC ANALYST SIMULATOR ====================
export const SocSimulatorPage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast } = useApp();
  const [selectedSlug, setSelectedSlug] = useState(SOC_SCENARIOS[0].slug);
  const [logSearch, setLogSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');

  // Incident report fields
  const [title, setTitle] = useState('');
  const [classification, setClassification] = useState<'True Positive' | 'False Positive'>('True Positive');
  const [severity, setSeverity] = useState<'Informational' | 'Low' | 'Medium' | 'High' | 'Critical'>('High');
  const [summary, setSummary] = useState('');
  const [remediation, setRemediation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportResult, setReportResult] = useState<{
    score: number;
    passed: boolean;
    feedback: string[];
    xpAwarded: number;
  } | null>(null);

  const scenario = SOC_SCENARIOS.find((s) => s.slug === selectedSlug) || SOC_SCENARIOS[0];

  const severityCounts = useMemo(() => {
    const counts: Record<string, number> = { Critical: 0, High: 0, Medium: 0, Low: 0, Informational: 0 };
    SOC_SCENARIOS.forEach((s) => {
      counts[s.severity] = (counts[s.severity] || 0) + 1;
    });
    return Object.entries(counts).map(([name, alerts]) => ({ name, alerts }));
  }, []);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return scenario.logs.filter((l) => {
      if (sourceFilter !== 'All' && l.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.message.toLowerCase().includes(q) ||
        l.srcIp.toLowerCase().includes(q) ||
        l.dstIp.toLowerCase().includes(q) ||
        l.user.toLowerCase().includes(q)
      );
    });
  }, [scenario, logSearch, sourceFilter]);

  const handleSelectScenario = (slug: string) => {
    setSelectedSlug(slug);
    setReportResult(null);
    const sc = SOC_SCENARIOS.find((s) => s.slug === slug);
    if (sc) {
      setTitle(`Incident Triage: ${sc.title}`);
      setSeverity(sc.severity);
      setSummary('');
      setRemediation('');
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setReportResult(null);
    try {
      const res = await apiFetch<{
        score: number;
        passed: boolean;
        feedback: string[];
        xpAwarded: number;
      }>('/api/soc/submit', {
        method: 'POST',
        body: JSON.stringify({
          scenarioSlug: scenario.slug,
          title: title.trim() || `Incident Triage: ${scenario.title}`,
          classification,
          severity,
          summary: summary.trim(),
          remediation: remediation.trim(),
        }),
      });
      setReportResult(res);
      addToast(
        res.passed
          ? `SOC Report passed (${res.score}/100)! ${res.xpAwarded > 0 ? `+${res.xpAwarded} XP` : ''}`
          : `Report scored ${res.score}/100 — review the rubric feedback and refine.`,
        res.passed ? 'success' : 'info'
      );
      if (me) await refreshMe();
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Report submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] dark:text-[#38BDF8]">
            SIEM Alert Triage · Deterministic Rule-Based Grading
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
            SOC Analyst Level-1 Simulator
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
            Inspect 10 realistic SIEM alerts across AUTH, DNS, FIREWALL, and ENDPOINT logs. Classify True vs. False Positives and submit structured incident reports for instant rubric scoring.
          </p>
        </div>

        {/* Compact Severity Distribution Bar Chart */}
        <div className="w-full lg:w-80 h-28 p-2 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={severityCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#94A3B8' }} width={24} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#243244',
                  fontSize: '12px',
                  color: '#E2E8F0',
                }}
              />
              <Bar dataKey="alerts" fill="#38BDF8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Alert Queue */}
        <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] p-4 space-y-3">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#F59E0B]" /> Active SIEM Alert Queue ({SOC_SCENARIOS.length})
          </h2>
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] max-h-[600px] overflow-y-auto">
            {SOC_SCENARIOS.map((sc) => {
              const active = sc.slug === scenario.slug;
              const passedBefore = Boolean(me?.socReports.some((r) => r.scenarioSlug === sc.slug && r.score >= 70));
              return (
                <button
                  key={sc.slug}
                  type="button"
                  onClick={() => handleSelectScenario(sc.slug)}
                  className={`w-full text-left py-3 px-2.5 space-y-1 transition-colors ${
                    active
                      ? 'bg-[#059669]/10 dark:bg-[#00E69C]/10'
                      : 'hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#64748B] dark:text-[#94A3B8]">{sc.id}</span>
                    <span
                      className={
                        sc.severity === 'Critical'
                          ? 'text-[#DC2626] dark:text-[#F87171] font-bold'
                          : sc.severity === 'High'
                            ? 'text-[#F59E0B] font-bold'
                            : 'text-[#0284C7] dark:text-[#38BDF8]'
                      }
                    >
                      {sc.severity}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-white">{sc.title}</p>
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    <span>{sc.category}</span>
                    {passedBefore && <span className="text-[#16A34A] dark:text-[#22C55E] font-semibold">PASSED</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Log Telemetry + Incident Report Form */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">
              <span>{scenario.id} · Asset: {scenario.affectedAsset}</span>
              <span>Source IP: {scenario.sourceIp}</span>
            </div>
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{scenario.title}</h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{scenario.summary}</p>
          </div>

          {/* Searchable Correlated Log Table */}
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden">
            <div className="p-3 bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#243244] flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Filter logs by IP, user, message..."
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
                />
              </div>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                aria-label="Filter telemetry source"
                className="px-2.5 py-1.5 text-xs rounded border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
              >
                <option value="All">All Sources</option>
                <option value="AUTH">AUTH</option>
                <option value="DNS">DNS</option>
                <option value="FIREWALL">FIREWALL</option>
                <option value="ENDPOINT">ENDPOINT</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0F172A] text-[#94A3B8]">
                  <tr>
                    <th className="py-2 px-3">Timestamp</th>
                    <th className="py-2 px-3">Source</th>
                    <th className="py-2 px-3">Src → Dst</th>
                    <th className="py-2 px-3">User</th>
                    <th className="py-2 px-3">Event Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243244] text-[#0F172A] dark:text-[#E2E8F0]">
                  {filteredLogs.map((log, i) => (
                    <tr key={i} className="hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/60">
                      <td className="py-2 px-3 whitespace-nowrap text-[#64748B] dark:text-[#94A3B8]">{log.timestamp}</td>
                      <td className="py-2 px-3 font-semibold text-[#0284C7] dark:text-[#38BDF8]">{log.source}</td>
                      <td className="py-2 px-3 whitespace-nowrap">{log.srcIp} → {log.dstIp}</td>
                      <td className="py-2 px-3">{log.user}</td>
                      <td className="py-2 px-3 font-sans">{log.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Incident Report Submission */}
          <form
            onSubmit={handleSubmitReport}
            className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4"
          >
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              Submit Analyst Incident Report (+120 XP on 70%+ score)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1 text-xs sm:col-span-1">
                <span className="font-semibold text-[#0F172A] dark:text-white">Classification</span>
                <select
                  value={classification}
                  onChange={(e) => setClassification(e.target.value as 'True Positive' | 'False Positive')}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
                >
                  <option value="True Positive">True Positive</option>
                  <option value="False Positive">False Positive</option>
                </select>
              </label>
              <label className="space-y-1 text-xs sm:col-span-1">
                <span className="font-semibold text-[#0F172A] dark:text-white">Assessed Severity</span>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical')}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </label>
              <label className="space-y-1 text-xs sm:col-span-1">
                <span className="font-semibold text-[#0F172A] dark:text-white">Report Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`Triage: ${scenario.title}`}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-white">
                Investigation Summary &amp; Technical Evidence (min 15 chars)
              </span>
              <textarea
                rows={3}
                required
                minLength={15}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Cite source IPs, user accounts, log behavior, and why this alert is a True or False Positive..."
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white text-sm"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-semibold text-[#0F172A] dark:text-white">
                Recommended Containment &amp; Remediation (min 15 chars)
              </span>
              <textarea
                rows={3}
                required
                minLength={15}
                value={remediation}
                onChange={(e) => setRemediation(e.target.value)}
                placeholder="List concrete defensive actions (e.g., block IP, reset credentials, isolate host, tune SIEM allowlist)..."
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white text-sm"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold hover:opacity-95 disabled:opacity-50"
            >
              <Send className="w-4 h-4" /> {submitting ? 'Grading report...' : 'Submit Incident Report'}
            </button>

            {reportResult && (
              <div
                className={`p-4 rounded-xl border space-y-2 ${
                  reportResult.passed
                    ? 'border-[#16A34A]/40 bg-[#16A34A]/10'
                    : 'border-[#F59E0B]/40 bg-[#F59E0B]/10'
                }`}
              >
                <p className="text-sm font-bold text-[#0F172A] dark:text-white font-mono">
                  Rubric Score: {reportResult.score}/100 · {reportResult.passed ? 'PASSED' : 'NEEDS REVISION'}
                </p>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[#0F172A] dark:text-[#E2E8F0]">
                  {reportResult.feedback.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
