import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Download,
  FileSearch,
  HardDrive,
  Network,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import {
  FORENSICS_CASES,
  PRACTICAL_LABS,
  PracticalLab,
  PYTHON_EXERCISES,
} from '../content/labsAndArena';
import { LinuxTerminalWidget } from '../components/linux/LinuxTerminalWidget';
import {
  calculateSubnet,
  DEFAULT_FIREWALL_RULES,
  DEFAULT_VIRTUAL_DEVICES,
  FirewallRule,
  PacketSimulationResult,
  simulatePacketFlow,
  VirtualDevice,
} from '../engines/networking/networkEngine';
import { md5Hex } from '../engines/linux/engine';
import { useApp } from '../contexts/AppContext';

// ==================== 1. PRACTICAL LABS HUB ====================
export const LabsHubPage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast, language } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [activeLab, setActiveLab] = useState<PracticalLab | null>(() => {
    const openSlug = searchParams.get('open');
    return openSlug ? PRACTICAL_LABS.find((l) => l.slug === openSlug) || null : null;
  });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [verifiedTasks, setVerifiedTasks] = useState<Record<string, boolean>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [submittingLab, setSubmittingLab] = useState(false);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PRACTICAL_LABS.map((l) => l.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRACTICAL_LABS.filter((lab) => {
      if (category !== 'All' && lab.category !== category) return false;
      if (difficulty !== 'All' && lab.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        lab.title.toLowerCase().includes(q) ||
        lab.scenario.toLowerCase().includes(q) ||
        lab.category.toLowerCase().includes(q)
      );
    });
  }, [search, category, difficulty]);

  const openLab = (lab: PracticalLab) => {
    setActiveLab(lab);
    setAnswers({});
    setVerifiedTasks({});
    setShownHints({});
    setSearchParams({ open: lab.slug });
  };

  const closeLab = () => {
    setActiveLab(null);
    setSearchParams({});
  };

  const checkTask = (taskId: string, expected: string) => {
    const val = (answers[taskId] || '').trim().toLowerCase();
    const ok = val === expected.trim().toLowerCase();
    setVerifiedTasks((prev) => ({ ...prev, [taskId]: ok }));
    if (ok) addToast('Task verified cleanly!', 'success');
    else addToast('Not quite right — check the evidence artifact or reveal a hint.', 'error');
  };

  const completeActiveLab = async () => {
    if (!activeLab) return;
    const allOk = activeLab.tasks.every((t) => verifiedTasks[t.id]);
    if (!allOk) {
      addToast('Verify all lab tasks first.', 'error');
      return;
    }
    if (!me) {
      addToast('Lab verified locally! Sign in with Google to save completion and earn +100 XP.', 'info');
      return;
    }
    setSubmittingLab(true);
    try {
      const res = await apiFetch<{ xpAwarded: number }>('/api/labs/complete', {
        method: 'POST',
        body: JSON.stringify({
          labSlug: activeLab.slug,
          category: activeLab.category,
          title: activeLab.title,
        }),
      });
      await refreshMe();
      addToast(
        res.xpAwarded > 0
          ? `Lab completed! +${res.xpAwarded} XP awarded.`
          : 'Lab already completed previously.',
        'success'
      );
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to save lab completion.', 'error');
    } finally {
      setSubmittingLab(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Safe Educational Practice Arena
        </p>
        <h1 className="text-3xl font-bold text-[#0F172A] dark:text-white">
          Practical Cybersecurity Labs
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-2xl">
          All interactive simulators and 21 hands-on labs operate entirely inside safe local browser sandboxes using RFC 5737 training IPs and fictional logs.
        </p>
      </div>

      {/* Dedicated Workbench Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { to: '/labs/terminal', icon: Terminal, title: 'Linux Terminal', meta: '58 cmds · 15 missions' },
          { to: '/labs/python', icon: Code2, title: 'Python Playground', meta: 'Web Worker · 15 tasks' },
          { to: '/labs/networking', icon: Network, title: 'Network & ACL Lab', meta: 'Virtual topology' },
          { to: '/labs/soc', icon: ShieldAlert, title: 'SOC Simulator', meta: '10 SIEM alerts' },
          { to: '/labs/forensics', icon: HardDrive, title: 'Digital Forensics', meta: '3 cases + Hex tool' },
        ].map((wb) => {
          const Icon = wb.icon;
          return (
            <Link
              key={wb.to}
              to={wb.to}
              className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors space-y-2"
            >
              <Icon className="w-5 h-5 text-[#059669] dark:text-[#00E69C]" />
              <div>
                <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">{wb.title}</h2>
                <p className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8]">{wb.meta}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 21 practical labs..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter labs by category"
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
            aria-label="Filter labs by difficulty"
            className="w-full px-3 py-2 text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          >
            <option value="All">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {/* Lab Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((lab) => {
          const done = Boolean(me?.completedLabSlugs.includes(lab.slug));
          return (
            <div
              key={lab.slug}
              className="p-5 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#0284C7] dark:text-[#38BDF8] font-semibold">
                    {lab.category} · {lab.difficulty}
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[#16A34A] dark:text-[#22C55E] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                  {language === 'hi' ? lab.titleHi : lab.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] line-clamp-3 leading-relaxed">
                  {lab.scenario}
                </p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between">
                <span className="font-mono tabular-nums text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {lab.durationMinutes}m · +{lab.xp} XP
                </span>
                <button
                  type="button"
                  onClick={() => openLab(lab)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] dark:text-[#00E69C] hover:underline"
                >
                  Open Lab <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Lab Modal */}
      {activeLab && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">
                  {activeLab.category} · {activeLab.difficulty} · +{activeLab.xp} XP
                </p>
                <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{activeLab.title}</h2>
              </div>
              <button
                type="button"
                onClick={closeLab}
                className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-white"
                aria-label="Close lab"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">{activeLab.scenario}</p>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                  Evidence Artifact: {activeLab.evidenceTitle}
                </p>
                <pre className="p-4 rounded-xl bg-[#080D15] text-[#E2E8F0] border border-[#243244] font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                  {activeLab.evidenceContent}
                </pre>
              </div>

              {activeLab.workspaceRoute && (
                <Link
                  to={activeLab.workspaceRoute}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                >
                  Open Companion Workbench ({activeLab.workspaceRoute}) →
                </Link>
              )}

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">Verification Tasks</h3>
                {activeLab.tasks.map((task, idx) => {
                  const ok = Boolean(verifiedTasks[task.id]);
                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] space-y-2.5"
                    >
                      <p className="text-sm font-medium text-[#0F172A] dark:text-[#E2E8F0]">
                        {idx + 1}. {task.prompt}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={answers[task.id] || ''}
                          onChange={(e) => setAnswers((p) => ({ ...p, [task.id]: e.target.value }))}
                          placeholder={task.placeholder}
                          className="flex-1 min-w-[200px] px-3 py-2 text-xs font-mono rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => checkTask(task.id, task.expectedAnswer)}
                          className="px-3.5 py-2 rounded-lg bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#041510] text-xs font-semibold"
                        >
                          Verify
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => setShownHints((p) => ({ ...p, [task.id]: !p[task.id] }))}
                          className="text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                        >
                          {shownHints[task.id] ? 'Hide Hint' : 'Show Hint'}
                        </button>
                        {ok && (
                          <span className="text-[#16A34A] dark:text-[#22C55E] font-semibold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                      </div>
                      {shownHints[task.id] && (
                        <p className="text-xs font-mono text-[#059669] dark:text-[#00E69C]">{task.hint}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#243244] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeLab}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] text-sm font-medium text-[#0F172A] dark:text-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={completeActiveLab}
                  disabled={submittingLab}
                  className="px-5 py-2 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
                >
                  {submittingLab ? 'Recording...' : `Complete Lab (+${activeLab.xp} XP)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== 2. FULL LINUX TERMINAL WORKSPACE ====================
export const LinuxTerminalPage: React.FC = () => {
  const { me, apiFetch, refreshMe } = useApp();

  const completedMissionIds = useMemo(
    () => (me?.completedLabSlugs || []).filter((s) => s.startsWith('linux-m')),
    [me]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Browser Virtual File System · Not a Live Server Shell
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Interactive Linux Terminal Simulator
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Practice 58 essential Linux security commands with pipes (<code className="font-mono text-xs">|</code>), redirection (<code className="font-mono text-xs">&gt;</code>, <code className="font-mono text-xs">&gt;&gt;</code>), Tab autocomplete, IndexedDB state persistence, and 15 guided missions.
        </p>
      </div>

      <LinuxTerminalWidget
        completedMissionIds={completedMissionIds}
        onMissionComplete={(mission) => {
          if (!me) return;
          apiFetch('/api/labs/complete', {
            method: 'POST',
            body: JSON.stringify({
              labSlug: mission.id,
              category: 'linux-mission',
              title: `Linux Mission #${mission.number}: ${mission.title}`,
            }),
          })
            .then(() => refreshMe())
            .catch(() => {});
        }}
      />
    </div>
  );
};

// ==================== 3. PYTHON PLAYGROUND (WEB WORKER) ====================
export const PythonPlaygroundPage: React.FC = () => {
  const { me, apiFetch, refreshMe, addToast } = useApp();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeExercise = PYTHON_EXERCISES[selectedIdx];

  const [code, setCode] = useState<string>(() => {
    const saved = window.localStorage.getItem(`csi_py_${PYTHON_EXERCISES[0].id}`);
    return saved || PYTHON_EXERCISES[0].starterCode;
  });
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [engineLabel, setEngineLabel] = useState('Web Worker ready (Pyodide lazy-load + local offline fallback)');
  const [running, setRunning] = useState(false);
  const [passedLocal, setPassedLocal] = useState<string[]>([]);
  const workerRef = useRef<Worker | null>(null);

  const createWorker = () => {
    const w = new Worker(new URL('../workers/python.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = w;
    return w;
  };

  useEffect(() => {
    createWorker();
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const selectExercise = (idx: number) => {
    setSelectedIdx(idx);
    const ex = PYTHON_EXERCISES[idx];
    const saved = window.localStorage.getItem(`csi_py_${ex.id}`);
    setCode(saved || ex.starterCode);
    setStdout('');
    setStderr('');
  };

  const runCode = () => {
    window.localStorage.setItem(`csi_py_${activeExercise.id}`, code);
    setRunning(true);
    setStdout('');
    setStderr('');

    const w = workerRef.current || createWorker();
    const runId = `${Date.now()}`;
    let finished = false;

    const timer = window.setTimeout(() => {
      if (!finished) {
        finished = true;
        w.terminate();
        createWorker();
        setRunning(false);
        setStderr('Execution timed out (4s limit) — worker safely terminated and restarted.');
      }
    }, 4500);

    w.onmessage = (ev: MessageEvent<{ id: string; stdout: string; stderr: string; engine: string }>) => {
      if (ev.data.id !== runId || finished) return;
      finished = true;
      window.clearTimeout(timer);
      setRunning(false);
      setStdout(ev.data.stdout || '');
      setStderr(ev.data.stderr || '');
      setEngineLabel(ev.data.engine || 'Browser Python Worker');

      if (!ev.data.stderr && ev.data.stdout.includes(activeExercise.expectedOutputContains)) {
        setPassedLocal((prev) => Array.from(new Set([...prev, activeExercise.id])));
        addToast(`Exercise #${activeExercise.number} passed!`, 'success');
        if (me) {
          apiFetch('/api/labs/complete', {
            method: 'POST',
            body: JSON.stringify({
              labSlug: activeExercise.id,
              category: 'python-exercise',
              title: `Python #${activeExercise.number}: ${activeExercise.title}`,
            }),
          })
            .then(() => refreshMe())
            .catch(() => {});
        }
      }
    };

    w.postMessage({ id: runId, code });
  };

  const downloadPy = () => {
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeExercise.id}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const completedIds = new Set([
    ...passedLocal,
    ...(me?.completedLabSlugs || []).filter((s) => s.startsWith('py-')),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#0284C7] dark:text-[#38BDF8]">
          Sandboxed Browser Web Worker · 15 Security Exercises
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Python for Cybersecurity Playground
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Your scripts execute inside an isolated browser Web Worker with a 4-second timeout safeguard — zero server execution.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Exercise List */}
        <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A] dark:text-white">Security Exercises</span>
            <span className="font-mono text-[#059669] dark:text-[#00E69C]">
              {completedIds.size}/{PYTHON_EXERCISES.length} Passed
            </span>
          </div>
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#243244] max-h-[520px] overflow-y-auto">
            {PYTHON_EXERCISES.map((ex, idx) => {
              const done = completedIds.has(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExercise(idx)}
                  className={`w-full text-left py-2.5 px-2.5 flex items-center justify-between gap-2 text-xs transition-colors ${
                    idx === selectedIdx
                      ? 'bg-[#059669]/10 dark:bg-[#00E69C]/10 text-[#0F172A] dark:text-white font-semibold'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  <span className="truncate">
                    {String(ex.number).padStart(2, '0')}. {ex.title}
                  </span>
                  <span className={`font-mono shrink-0 ${done ? 'text-[#16A34A] dark:text-[#22C55E]' : 'opacity-60'}`}>
                    {done ? 'PASS' : ex.difficulty.slice(0, 3)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editor + Output */}
        <div className="lg:col-span-8 space-y-4">
          <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
              <span>
                Exercise #{activeExercise.number} · {activeExercise.difficulty}
              </span>
              <span className="font-mono text-[#059669] dark:text-[#00E69C]">+{activeExercise.xp} XP</span>
            </div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">{activeExercise.title}</h2>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{activeExercise.prompt}</p>
          </div>

          <div className="rounded-xl border border-[#243244] bg-[#080D15] overflow-hidden">
            <div className="px-4 py-2.5 bg-[#0F172A] border-b border-[#243244] flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-[#94A3B8]">{activeExercise.id}.py</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCode(activeExercise.starterCode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#243244] text-xs text-[#94A3B8] hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={downloadPy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#243244] text-xs text-[#94A3B8] hover:text-white"
                >
                  <Download className="w-3.5 h-3.5" /> .py
                </button>
                <button
                  type="button"
                  onClick={runCode}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-[#00E69C] text-[#041510] text-xs font-semibold hover:bg-[#00cf8c] disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" /> {running ? 'Running...' : 'Run & Check'}
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={11}
              aria-label="Python code editor"
              className="w-full p-4 bg-[#080D15] text-[#E2E8F0] font-mono text-xs sm:text-sm focus:outline-none resize-y"
            />
          </div>

          {/* Output Console */}
          <div className="rounded-xl border border-[#243244] bg-[#0B1220] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#94A3B8]">
              <span className="font-mono font-semibold text-[#E2E8F0]">Console Output</span>
              <span className="font-mono text-[11px]">{engineLabel}</span>
            </div>
            <pre className="font-mono text-xs text-[#00E69C] whitespace-pre-wrap min-h-[72px]">
              {stdout || (stderr ? '' : 'Click "Run & Check" to execute your script in the browser worker.')}
            </pre>
            {stderr && <pre className="font-mono text-xs text-[#F87171] whitespace-pre-wrap">{stderr}</pre>}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== 4. VIRTUAL NETWORKING & FIREWALL LAB ====================
export const NetworkingLabPage: React.FC = () => {
  const [devices, setDevices] = useState<VirtualDevice[]>(DEFAULT_VIRTUAL_DEVICES);
  const [rules, setRules] = useState<FirewallRule[]>(DEFAULT_FIREWALL_RULES);
  const [srcId, setSrcId] = useState('pc-1');
  const [dstId, setDstId] = useState('srv-web');
  const [protocol, setProtocol] = useState<'TCP' | 'UDP' | 'ICMP'>('TCP');
  const [port, setPort] = useState(443);
  const [result, setResult] = useState<PacketSimulationResult | null>(null);

  const [subnetIp, setSubnetIp] = useState('192.168.10.14');
  const [subnetCidr, setSubnetCidr] = useState(26);

  const subnetInfo = useMemo(() => {
    try {
      return { data: calculateSubnet(subnetIp, subnetCidr), error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Invalid CIDR' };
    }
  }, [subnetIp, subnetCidr]);

  const runSimulation = () => {
    const source = devices.find((d) => d.id === srcId) || devices[0];
    const destination = devices.find((d) => d.id === dstId) || devices[devices.length - 2];
    const router = devices.find((d) => d.role === 'router');
    const res = simulatePacketFlow({
      source,
      destination,
      protocol,
      port,
      routerIp: router?.ip || '192.168.10.1',
      firewallRules: rules,
    });
    setResult(res);
  };

  const toggleRuleAction = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, action: r.action === 'ALLOW' ? 'DENY' : 'ALLOW' } : r))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Virtual Training Topology · Zero External Traffic
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Networking &amp; Firewall ACL Simulator
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Trace simulated packets across an educational LAN/DMZ network, toggle ordered firewall ACL rules, and inspect CIDR subnet boundaries.
        </p>
      </div>

      {/* Topology Diagram + Packet Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Virtual Lab Topology</h2>
            <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
              LAN 192.168.10.0/24 ↔ Firewall ↔ Intranet 192.168.20.0/24
            </span>
          </div>

          {/* Crisp SVG Network Map */}
          <div className="rounded-xl bg-[#080D15] border border-[#243244] p-4 overflow-x-auto">
            <svg viewBox="0 0 760 220" className="w-full min-w-[540px] h-auto" role="img" aria-label="Virtual cybersecurity lab network topology">
              {/* Links */}
              <line x1="152" y1="110" x2="205" y2="110" stroke="#334155" strokeWidth="2" />
              <line x1="327" y1="110" x2="340" y2="110" stroke={result?.delivered ? '#00E69C' : result ? '#F87171' : '#38BDF8'} strokeWidth="2.5" />
              <line x1="462" y1="110" x2="475" y2="110" stroke={result?.delivered ? '#00E69C' : result ? '#F87171' : '#38BDF8'} strokeWidth="2.5" />
              <line x1="597" y1="110" x2="620" y2="60" stroke="#334155" strokeWidth="2" />
              <line x1="597" y1="110" x2="620" y2="160" stroke="#334155" strokeWidth="2" />

              {/* Nodes */}
              {[
                { x: 30, y: 84, label: devices[0].label, sub: devices[0].ip, color: '#38BDF8' },
                { x: 205, y: 84, label: devices[1].label, sub: devices[1].ip, color: '#94A3B8' },
                { x: 340, y: 84, label: devices[2].label, sub: devices[2].ip, color: '#F59E0B' },
                { x: 475, y: 84, label: devices[3].label, sub: devices[3].ip, color: '#00E69C' },
                { x: 620, y: 34, label: devices[4].label, sub: devices[4].ip, color: '#A78BFA' },
                { x: 620, y: 134, label: devices[5].label, sub: devices[5].ip, color: '#A78BFA' },
              ].map((n) => (
                <g key={n.label}>
                  <rect x={n.x} y={n.y} width="122" height="52" rx="8" fill="#111C2D" stroke={n.color} strokeWidth="1.5" />
                  <text x={n.x + 61} y={n.y + 22} textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600">
                    {n.label}
                  </text>
                  <text x={n.x + 61} y={n.y + 39} textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                    {n.sub}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Packet Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
            <label className="space-y-1 text-xs">
              <span className="text-[#64748B] dark:text-[#94A3B8]">Source</span>
              <select
                value={srcId}
                onChange={(e) => setSrcId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              >
                {devices.filter((d) => d.role === 'workstation').map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[#64748B] dark:text-[#94A3B8]">Destination</span>
              <select
                value={dstId}
                onChange={(e) => setDstId(e.target.value)}
                className="w-full px-2.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              >
                {devices.filter((d) => d.role === 'server' || d.role === 'dns').map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[#64748B] dark:text-[#94A3B8]">Protocol</span>
              <select
                value={protocol}
                onChange={(e) => setProtocol(e.target.value as 'TCP' | 'UDP' | 'ICMP')}
                className="w-full px-2.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              >
                <option value="TCP">TCP</option>
                <option value="UDP">UDP</option>
                <option value="ICMP">ICMP</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="text-[#64748B] dark:text-[#94A3B8]">Port</span>
              <input
                type="number"
                value={port}
                onChange={(e) => setPort(Number(e.target.value))}
                className="w-full px-2.5 py-2 font-mono rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
              />
            </label>
            <button
              type="button"
              onClick={runSimulation}
              className="py-2 px-4 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-xs font-semibold hover:opacity-95"
            >
              Simulate Packet
            </button>
          </div>

          {/* Packet Trace Result */}
          {result && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                result.delivered
                  ? 'border-[#16A34A]/40 bg-[#16A34A]/10'
                  : 'border-[#DC2626]/40 bg-[#DC2626]/10'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className={result.delivered ? 'text-[#16A34A] dark:text-[#22C55E]' : 'text-[#DC2626] dark:text-[#F87171]'}>
                  {result.verdict}
                </span>
                <span className="font-mono text-[#475569] dark:text-[#94A3B8]">
                  Path: {result.hops.join(' → ')}
                </span>
              </div>
              <p className="text-xs text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed">
                {result.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Ordered Firewall Rules Editor */}
        <div className="lg:col-span-4 p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Firewall ACL Rules</h2>
            <button
              type="button"
              onClick={() => setRules(DEFAULT_FIREWALL_RULES)}
              className="text-xs text-[#0284C7] dark:text-[#38BDF8] hover:underline"
            >
              Reset Rules
            </button>
          </div>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Click ALLOW/DENY on any rule to test top-down evaluation and implicit deny behavior.
          </p>
          <div className="space-y-2.5">
            {rules.map((r, idx) => (
              <div
                key={r.id}
                className="p-3 rounded-lg border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-[#0F172A] dark:text-white">
                    #{idx + 1} {r.protocol} :{r.port}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">{r.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRuleAction(r.id)}
                  className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold shrink-0 ${
                    r.action === 'ALLOW'
                      ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#22C55E]'
                      : 'bg-[#DC2626]/15 text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {r.action}
                </button>
              </div>
            ))}
          </div>

          {/* Editable Workstation IP */}
          <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243244] space-y-2">
            <p className="text-xs font-bold text-[#0F172A] dark:text-white">Edit Student-PC IP</p>
            <input
              type="text"
              value={devices[0].ip}
              onChange={(e) =>
                setDevices((prev) => prev.map((d, i) => (i === 0 ? { ...d, ip: e.target.value } : d)))
              }
              className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Live CIDR Subnet Lab */}
      <div className="p-6 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
        <h2 className="text-base font-bold text-[#0F172A] dark:text-white">Interactive CIDR Subnet Inspector</h2>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={subnetIp}
            onChange={(e) => setSubnetIp(e.target.value)}
            aria-label="IPv4 address"
            className="px-3 py-2 font-mono text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          />
          <span className="font-mono text-sm text-[#64748B]">/</span>
          <input
            type="number"
            min={0}
            max={32}
            value={subnetCidr}
            onChange={(e) => setSubnetCidr(Number(e.target.value))}
            aria-label="CIDR prefix length"
            className="w-20 px-3 py-2 font-mono text-sm rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-white"
          />
        </div>
        {subnetInfo.error ? (
          <p className="text-xs text-[#DC2626] dark:text-[#F87171]">{subnetInfo.error}</p>
        ) : subnetInfo.data ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            {[
              ['Network Address', subnetInfo.data.networkAddress],
              ['Broadcast Address', subnetInfo.data.broadcastAddress],
              ['Subnet Mask', subnetInfo.data.subnetMask],
              ['Wildcard Mask', subnetInfo.data.wildcardMask],
              ['First Usable Host', subnetInfo.data.firstUsable],
              ['Last Usable Host', subnetInfo.data.lastUsable],
              ['Usable Hosts', String(subnetInfo.data.usableHosts)],
              ['Address Scope', `${subnetInfo.data.ipClass} (${subnetInfo.data.isPrivate ? 'Private RFC 1918' : 'Public/Lab'})`],
            ].map(([k, v]) => (
              <div key={k} className="p-3 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#243244]">
                <p className="text-[11px] font-sans text-[#64748B] dark:text-[#94A3B8]">{k}</p>
                <p className="font-semibold text-[#0F172A] dark:text-white mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ==================== 5. DIGITAL FORENSICS LAB ====================
export const ForensicsLabPage: React.FC = () => {
  const { addToast, me, apiFetch, refreshMe } = useApp();
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [caseAnswer, setCaseAnswer] = useState('');
  const [localFileReport, setLocalFileReport] = useState<{
    name: string;
    size: number;
    type: string;
    lastModified: string;
    hexDump: string;
    sha256: string;
    md5: string;
    magicHint: string;
  } | null>(null);

  const activeCase = FORENSICS_CASES[selectedCaseIdx];

  const handleLocalFileUpload = async (file: File | null) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast('Please select a local file under 10 MB for browser inspection.', 'error');
      return;
    }
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const headerBytes = Array.from(bytes.slice(0, 64))
      .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');

    const hashBuf = await crypto.subtle.digest('SHA-256', buf);
    const sha256 = Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const textSample = new TextDecoder('latin1').decode(bytes.slice(0, 4096));
    const md5 = md5Hex(textSample);

    let magicHint = 'Unrecognized / Plain Text';
    if (headerBytes.startsWith('89 50 4E 47')) magicHint = 'PNG Image (89 50 4E 47)';
    else if (headerBytes.startsWith('25 50 44 46')) magicHint = 'PDF Document (25 50 44 46)';
    else if (headerBytes.startsWith('50 4B 03 04')) magicHint = 'ZIP / DOCX / APK Archive (50 4B 03 04)';
    else if (headerBytes.startsWith('FF D8 FF')) magicHint = 'JPEG Image (FF D8 FF)';
    else if (headerBytes.startsWith('7F 45 4C 46')) magicHint = 'Linux ELF Binary (7F 45 4C 46)';

    setLocalFileReport({
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      lastModified: new Date(file.lastModified).toISOString(),
      hexDump: headerBytes,
      sha256,
      md5: file.size <= 4096 ? md5 : `${md5} (first 4 KB preview; use SHA-256 for full digest)`,
      magicHint,
    });
    addToast('File analyzed 100% locally in your browser (never uploaded).', 'success');
  };

  const verifyCaseAnswer = async () => {
    if (caseAnswer.trim().toLowerCase() === activeCase.expectedAnswer.trim().toLowerCase()) {
      addToast('Forensic finding verified!', 'success');
      if (me) {
        await apiFetch('/api/labs/complete', {
          method: 'POST',
          body: JSON.stringify({
            labSlug: activeCase.id,
            category: 'Digital Forensics',
            title: activeCase.title,
          }),
        }).catch(() => {});
        await refreshMe();
      }
    } else {
      addToast('Finding mismatch — re-examine the magic bytes, timeline, and hashes.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#059669] dark:text-[#00E69C]">
          Client-Side Evidence Analysis · Zero File Uploads
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-white">
          Digital Forensics Workspace
        </h1>
        <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
          Investigate 3 fictional training cases or inspect your own local files with SHA-256 hashing and magic-byte hex analysis completely offline inside your browser.
        </p>
      </div>

      {/* Fictional Case Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {FORENSICS_CASES.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setSelectedCaseIdx(idx);
              setCaseAnswer('');
            }}
            className={`text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
              idx === selectedCaseIdx
                ? 'border-[#059669] dark:border-[#00E69C] bg-[#059669]/5 dark:bg-[#00E69C]/5'
                : 'border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D]'
            }`}
          >
            <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">{c.difficulty}</p>
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-white">{c.title}</h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-2">{c.summary}</p>
          </button>
        ))}
      </div>

      {/* Active Case Inspector */}
      <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">{activeCase.title}</h2>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">{activeCase.summary}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded-xl bg-[#080D15] text-[#E2E8F0] border border-[#243244] space-y-2">
            <p><span className="text-[#94A3B8]">Filename:</span> {activeCase.fileName}</p>
            <p><span className="text-[#94A3B8]">Claimed Type:</span> {activeCase.claimedType}</p>
            <p><span className="text-[#94A3B8]">Size:</span> {activeCase.sizeBytes} bytes</p>
            <p><span className="text-[#94A3B8]">Hex Header:</span> <span className="text-[#00E69C]">{activeCase.hexHeader}</span></p>
            <p className="break-all"><span className="text-[#94A3B8]">SHA-256:</span> {activeCase.sha256}</p>
            <p><span className="text-[#94A3B8]">ASCII Strings:</span> {activeCase.textPreview}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#243244] space-y-2">
            <p className="font-sans text-xs font-bold text-[#0F172A] dark:text-white">Forensic Timeline (UTC)</p>
            <ul className="space-y-1.5 text-xs text-[#475569] dark:text-[#94A3B8]">
              {activeCase.timeline.map((ev) => (
                <li key={ev.time}>
                  <span className="text-[#0284C7] dark:text-[#38BDF8]">{ev.time}</span> — {ev.event}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#243244] space-y-3">
          <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{activeCase.question}</p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={caseAnswer}
              onChange={(e) => setCaseAnswer(e.target.value)}
              placeholder="Enter forensic finding..."
              className="flex-1 min-w-[220px] px-3 py-2 text-sm font-mono rounded-lg border border-[#CBD5E1] dark:border-[#243244] bg-white dark:bg-[#111C2D] text-[#0F172A] dark:text-white"
            />
            <button
              type="button"
              onClick={verifyCaseAnswer}
              className="px-4 py-2 rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] text-sm font-semibold"
            >
              Verify Finding
            </button>
          </div>
        </div>
      </div>

      {/* Local Browser File Inspector */}
      <div className="p-6 rounded-2xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <FileSearch className="w-5 h-5 text-[#059669] dark:text-[#00E69C]" /> Local File Hex &amp; Hash Inspector
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Privacy guarantee: Your file is read locally via FileReader &amp; Web Crypto API and never leaves your device.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#041510] text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4" /> Select Local File
            <input
              type="file"
              className="sr-only"
              onChange={(e) => handleLocalFileUpload(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        {localFileReport && (
          <div className="p-4 rounded-xl bg-[#080D15] text-[#E2E8F0] border border-[#243244] font-mono text-xs space-y-2">
            <p><span className="text-[#94A3B8]">File:</span> {localFileReport.name} ({localFileReport.size} bytes)</p>
            <p><span className="text-[#94A3B8]">Detected Signature:</span> <span className="text-[#00E69C]">{localFileReport.magicHint}</span></p>
            <p className="break-all"><span className="text-[#94A3B8]">SHA-256:</span> {localFileReport.sha256}</p>
            <p className="break-all"><span className="text-[#94A3B8]">MD5 (Legacy/Educational only):</span> {localFileReport.md5}</p>
            <p className="break-all"><span className="text-[#94A3B8]">Leading 64 Bytes (Hex):</span> {localFileReport.hexDump}</p>
          </div>
        )}
      </div>
    </div>
  );
};
