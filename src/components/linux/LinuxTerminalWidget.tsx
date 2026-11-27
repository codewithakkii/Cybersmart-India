import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Maximize2,
  Minimize2,
  RotateCcw,
  Terminal as TerminalIcon,
  Trash2,
} from 'lucide-react';
import {
  createInitialLinuxState,
  LinuxEnvironmentState,
  loadLinuxStateFromIndexedDB,
  saveLinuxStateToIndexedDB,
} from '../../engines/linux/vfs';
import {
  executeLinuxCommand,
  getAutocompleteSuggestions,
  SUPPORTED_LINUX_COMMANDS,
} from '../../engines/linux/engine';
import { LINUX_MISSIONS, LinuxMission } from '../../engines/linux/missions';
import { useApp } from '../../contexts/AppContext';

interface HistoryEntry {
  id: number;
  prompt: string;
  command: string;
  output: string;
  error?: string;
}

interface LinuxTerminalWidgetProps {
  compactPreview?: boolean;
  onMissionComplete?: (mission: LinuxMission) => void;
  completedMissionIds?: string[];
}

const EMPTY_MISSION_IDS: string[] = [];

export const LinuxTerminalWidget: React.FC<LinuxTerminalWidgetProps> = ({
  compactPreview = false,
  onMissionComplete,
  completedMissionIds = EMPTY_MISSION_IDS,
}) => {
  const { language, addToast } = useApp();
  const [envState, setEnvState] = useState<LinuxEnvironmentState>(() => createInitialLinuxState());
  const [entries, setEntries] = useState<HistoryEntry[]>([
    {
      id: 0,
      prompt: '',
      command: '',
      output:
        'Cybersmart India Browser Linux Simulator v1.0 (Virtual File System — Not a real server shell)\nType "help" to view 58 supported commands, or try "ls -la", "cat readme.txt", "grep Failed /var/log/auth.log".',
    },
  ]);
  const [input, setInput] = useState('');
  const [histIdx, setHistIdx] = useState(-1);
  const [fontSize, setFontSize] = useState<'sm' | 'base'>('sm');
  const [termTheme, setTermTheme] = useState<'matrix' | 'slate'>('slate');
  const [fullscreen, setFullscreen] = useState(false);
  const [localCompleted, setLocalCompleted] = useState<string[]>(completedMissionIds);
  const [activeMissionIdx, setActiveMissionIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const outputContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (completedMissionIds.length === 0) return;
    setLocalCompleted((prev) => {
      const missing = completedMissionIds.filter((id) => !prev.includes(id));
      return missing.length > 0 ? [...prev, ...missing] : prev;
    });
  }, [completedMissionIds]);

  useEffect(() => {
    if (compactPreview) return;
    loadLinuxStateFromIndexedDB().then((saved) => {
      if (saved && saved.root && saved.cwd) {
        setEnvState(saved);
      }
    });
  }, [compactPreview]);

  useEffect(() => {
    if (entries.length <= 1) return;
    const container = outputContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [entries]);

  const formatPrompt = (st: LinuxEnvironmentState) => {
    const shortCwd = st.cwd.startsWith('/home/student')
      ? '~' + st.cwd.slice('/home/student'.length)
      : st.cwd;
    return `${st.user}@${st.hostname}:${shortCwd || '~'}$`;
  };

  const runCommand = (rawCmd: string) => {
    const promptStr = formatPrompt(envState);
    const result = executeLinuxCommand(rawCmd, envState);
    setEnvState(result.state);
    if (!compactPreview) {
      saveLinuxStateToIndexedDB(result.state).catch(() => {});
    }

    if (result.clear) {
      setEntries([]);
    } else {
      setEntries((prev) => [
        ...prev.slice(-120),
        {
          id: Date.now() + Math.random(),
          prompt: promptStr,
          command: rawCmd,
          output: result.output,
          error: result.error,
        },
      ]);
    }

    // Evaluate guided missions against real VFS state
    if (!compactPreview) {
      LINUX_MISSIONS.forEach((mission) => {
        if (!localCompleted.includes(mission.id) && mission.check(result.state, rawCmd, result.output)) {
          setLocalCompleted((prev) => Array.from(new Set([...prev, mission.id])));
          addToast(`Mission #${mission.number} complete: ${mission.title}`, 'success');
          onMissionComplete?.(mission);
        }
      });
    }

    setInput('');
    setHistIdx(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (envState.history.length === 0) return;
      const nextIdx = histIdx === -1 ? envState.history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setInput(envState.history[nextIdx] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx === -1) return;
      const nextIdx = histIdx + 1;
      if (nextIdx >= envState.history.length) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(nextIdx);
        setInput(envState.history[nextIdx] || '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const suggestions = getAutocompleteSuggestions(input, envState);
      if (suggestions.length === 1) {
        const parts = input.split(/\s+/);
        parts[parts.length - 1] = suggestions[0];
        setInput(parts.join(' '));
      } else if (suggestions.length > 1) {
        setEntries((prev) => [
          ...prev,
          {
            id: Date.now(),
            prompt: formatPrompt(envState),
            command: input,
            output: suggestions.join('  '),
          },
        ]);
      }
    }
  };

  const handleReset = () => {
    const fresh = createInitialLinuxState();
    setEnvState(fresh);
    if (!compactPreview) saveLinuxStateToIndexedDB(fresh).catch(() => {});
    setEntries([
      {
        id: Date.now(),
        prompt: '',
        command: '',
        output: 'Virtual File System reset to initial training snapshot.',
      },
    ]);
    addToast('Linux simulator environment reset.', 'info');
  };

  const copyLastOutput = () => {
    const text = entries.map((e) => `${e.prompt ? e.prompt + ' ' + e.command + '\n' : ''}${e.output || e.error || ''}`).join('\n');
    navigator.clipboard?.writeText(text).then(() => addToast('Terminal output copied.', 'success'));
  };

  const activeMission = LINUX_MISSIONS[activeMissionIdx];
  const completedCount = localCompleted.length;

  return (
    <div
      className={`${
        fullscreen ? 'fixed inset-0 z-50 bg-[#080D15] p-4 flex flex-col' : 'w-full'
      }`}
    >
      <div className={`grid gap-6 ${compactPreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'} ${fullscreen ? 'flex-1 min-h-0' : ''}`}>
        {/* Terminal Canvas */}
        <div
          className={`${compactPreview ? '' : 'lg:col-span-8'} flex flex-col rounded-xl border border-[#243244] bg-[#080D15] text-[#E2E8F0] overflow-hidden`}
        >
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0F172A] border-b border-[#243244]">
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <TerminalIcon className="w-4 h-4 text-[#00E69C]" />
              <span className="font-mono font-medium text-[#E2E8F0]">student@cybersmart-sim</span>
              <span aria-hidden="true">·</span>
              <span>Browser VFS Simulator ({SUPPORTED_LINUX_COMMANDS.length} cmds)</span>
            </div>
            <div className="flex items-center gap-1.5">
              {!compactPreview && (
                <>
                  <button
                    type="button"
                    onClick={() => setFontSize((s) => (s === 'sm' ? 'base' : 'sm'))}
                    className="px-2 py-1 text-xs rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                    aria-label="Toggle terminal font size"
                  >
                    {fontSize === 'sm' ? 'A+' : 'A-'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTermTheme((t) => (t === 'slate' ? 'matrix' : 'slate'))}
                    className="px-2 py-1 text-xs rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                    aria-label="Toggle terminal color scheme"
                  >
                    {termTheme === 'slate' ? 'Classic Green' : 'Slate'}
                  </button>
                  <button
                    type="button"
                    onClick={copyLastOutput}
                    className="p-1.5 rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                    aria-label="Copy terminal output"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntries([])}
                    className="p-1.5 rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                    aria-label="Clear terminal screen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="p-1.5 rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                    aria-label="Reset virtual filesystem"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullscreen((f) => !f)}
                    className="p-1.5 rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                    aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                  >
                    {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </>
              )}
              {compactPreview && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1 text-xs rounded border border-[#243244] text-[#94A3B8] hover:text-white transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Output scroll area */}
          <div
            ref={outputContainerRef}
            onClick={() => inputRef.current?.focus()}
            className={`p-4 font-mono overflow-y-auto space-y-2.5 ${
              fontSize === 'sm' ? 'text-xs sm:text-[13px]' : 'text-sm sm:text-base'
            } ${compactPreview ? 'h-64' : fullscreen ? 'flex-1' : 'h-[440px]'} ${
              termTheme === 'matrix' ? 'text-[#00E69C]' : 'text-[#E2E8F0]'
            }`}
          >
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.prompt && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-[#00E69C] font-medium select-none">{entry.prompt}</span>
                    <span className="text-white">{entry.command}</span>
                  </div>
                )}
                {entry.output && (
                  <pre className="whitespace-pre-wrap break-words leading-relaxed opacity-95">
                    {entry.output}
                  </pre>
                )}
                {entry.error && (
                  <pre className="whitespace-pre-wrap break-words text-[#F87171] leading-relaxed">
                    {entry.error}
                  </pre>
                )}
              </div>
            ))}
          </div>

          {/* Command prompt input */}
          <div className="flex items-center gap-2 px-4 py-3 bg-[#0B1220] border-t border-[#243244] font-mono text-xs sm:text-sm">
            <label htmlFor={compactPreview ? 'preview-linux-input' : 'main-linux-input'} className="text-[#00E69C] font-medium whitespace-nowrap shrink-0">
              {formatPrompt(envState)}
            </label>
            <input
              id={compactPreview ? 'preview-linux-input' : 'main-linux-input'}
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a Linux command (e.g., ls -la, pwd, help)..."
              autoComplete="off"
              spellCheck={false}
              className="flex-1 bg-transparent text-white placeholder-[#64748B] focus:outline-none min-w-0"
            />
            <button
              type="button"
              onClick={() => runCommand(input)}
              className="px-3 py-1.5 text-xs font-sans font-semibold rounded-md bg-[#00E69C] text-[#041510] hover:bg-[#00cf8c] transition-colors whitespace-nowrap shrink-0"
            >
              Run
            </button>
          </div>

          {/* Quick starter command bar */}
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-[#0F172A]/80 border-t border-[#243244] text-xs text-[#94A3B8]">
            <span>Try:</span>
            {['whoami', 'ls -la', 'cat .secret_note', 'grep 203.0.113.45 /var/log/auth.log', 'tree /home/student'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runCommand(cmd)}
                className="font-mono px-2 py-0.5 rounded bg-[#111C2D] border border-[#243244] text-[#38BDF8] hover:border-[#00E69C] transition-colors"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>

        {/* Guided Missions Sidebar (Full Terminal Mode) */}
        {!compactPreview && (
          <div className="lg:col-span-4 flex flex-col rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                Guided Linux Missions
              </h2>
              <span className="font-mono tabular-nums text-xs text-[#059669] dark:text-[#00E69C] font-semibold">
                {completedCount} / {LINUX_MISSIONS.length} Complete
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#243244] overflow-hidden">
              <div
                className="h-full bg-[#059669] dark:bg-[#00E69C] transition-all"
                style={{ width: `${Math.round((completedCount / LINUX_MISSIONS.length) * 100)}%` }}
              />
            </div>

            {/* Active Mission Card */}
            <div className="p-4 rounded-lg border border-[#E2E8F0] dark:border-[#243244] bg-[#F8FAFC] dark:bg-[#0F172A] space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8]">
                <span>Mission {activeMission.number} · {activeMission.difficulty}</span>
                <span className="font-mono tabular-nums">+{activeMission.xp} XP</span>
              </div>
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
                {language === 'hi' ? activeMission.titleHi : activeMission.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                {language === 'hi' ? activeMission.objectiveHi : activeMission.objective}
              </p>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                >
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </button>
                {localCompleted.includes(activeMission.id) && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] dark:text-[#22C55E]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              {showHint && (
                <p className="text-xs font-mono p-2 rounded bg-[#080D15] text-[#00E69C] border border-[#243244]">
                  {activeMission.hint}
                </p>
              )}
            </div>

            {/* Scrollable mission list */}
            <div className="flex-1 overflow-y-auto max-h-64 divide-y divide-[#E2E8F0] dark:divide-[#243244]">
              {LINUX_MISSIONS.map((m, idx) => {
                const done = localCompleted.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveMissionIdx(idx);
                      setShowHint(false);
                    }}
                    className={`w-full text-left py-2.5 px-2 flex items-center justify-between gap-2 text-xs transition-colors ${
                      idx === activeMissionIdx
                        ? 'bg-[#059669]/10 dark:bg-[#00E69C]/10 text-[#0F172A] dark:text-white font-semibold'
                        : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">
                      {String(m.number).padStart(2, '0')}. {m.title}
                    </span>
                    <span className={`font-mono shrink-0 ${done ? 'text-[#16A34A] dark:text-[#22C55E]' : 'opacity-60'}`}>
                      {done ? 'DONE' : `${m.xp} XP`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
