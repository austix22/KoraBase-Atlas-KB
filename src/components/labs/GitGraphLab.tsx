import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  GitBranch,
  Lightbulb,
  Maximize2,
  Plus,
  RefreshCw,
  RotateCcw,
  Terminal,
} from '../../lib/icons';
import { LabCommonProps } from './labTypes';
import {
  GIT_MISSIONS,
  GIT_MISSIONS_STORAGE_KEY,
  GitActionResult,
  GitPresetId,
  GitRepoState,
  createInitialGitRepo,
  executeGitCommand,
  getBranchStyle,
  gitAbortMerge,
  gitCreateBranch,
  gitCreateCommit,
  gitMergeBranch,
  gitResolveConflict,
  gitRevertHead,
  gitSwitchBranch,
  resolveGitPresetId,
} from '../../data/gitGraphEngine';

export interface GitGraphLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

function loadCompletedMissions(): string[] {
  try {
    const raw = window.localStorage.getItem(GIT_MISSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveCompletedMissions(ids: string[]): void {
  try {
    window.localStorage.setItem(GIT_MISSIONS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

const PADDING_X = 96;
const COL_GAP = 112;
const PADDING_Y = 76;
const ROW_GAP = 84;
const NODE_RADIUS = 20;

export const GitGraphLab: React.FC<GitGraphLabProps> = ({
  playSound,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const defaultPreset = resolveGitPresetId(initialPreset);
  const [repo, setRepo] = useState<GitRepoState>(() => createInitialGitRepo(defaultPreset));
  const [selectedCommitId, setSelectedCommitId] = useState<string>(() => {
    const init = createInitialGitRepo(defaultPreset);
    return init.branches[init.head] ?? init.commitOrder[init.commitOrder.length - 1];
  });

  // Guided action inputs
  const [commitMessage, setCommitMessage] = useState('');
  const [newBranchName, setNewBranchName] = useState('feature/login');
  const [mergeSourceBranch, setMergeSourceBranch] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<{
    text: string;
    tone: 'ok' | 'info' | 'warn' | 'error';
  } | null>(null);

  // Conflict resolver selection
  const [conflictChoice, setConflictChoice] = useState<'current' | 'incoming' | 'both' | null>(
    null
  );

  // Mini terminal input & history navigation
  const [cliInput, setCliInput] = useState('');
  const [cliHistory, setCliHistory] = useState<string[]>([]);
  const [cliHistoryIdx, setCliHistoryIdx] = useState(-1);
  const terminalEndRef = useRef<HTMLDivElement | null>(null);
  const graphScrollRef = useRef<HTMLDivElement | null>(null);

  // Missions persisted in localStorage
  const [completedMissions, setCompletedMissions] = useState<string[]>(() =>
    loadCompletedMissions()
  );
  const [justCompletedMission, setJustCompletedMission] = useState<string | null>(null);
  const [openHintId, setOpenHintId] = useState<string | null>(null);

  // Reset if embedded lesson changes preset
  useEffect(() => {
    const resolved = resolveGitPresetId(initialPreset);
    const next = createInitialGitRepo(resolved);
    setRepo(next);
    setSelectedCommitId(next.branches[next.head] ?? 'a1b2');
    setConflictChoice(null);
    setStatusFeedback(null);
  }, [initialPreset]);

  // Keep merge dropdown synced with available non-HEAD branches
  const mergeableBranches = useMemo(
    () => Object.keys(repo.branches).filter((b) => b !== repo.head),
    [repo.branches, repo.head]
  );

  useEffect(() => {
    if (mergeableBranches.length === 0) {
      setMergeSourceBranch('');
    } else if (!mergeableBranches.includes(mergeSourceBranch)) {
      setMergeSourceBranch(mergeableBranches[0]);
    }
  }, [mergeableBranches, mergeSourceBranch]);

  // Auto-scroll terminal to newest output
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [repo.terminalHistory.length]);

  // Evaluate missions whenever repo changes
  useEffect(() => {
    const newlyCompleted: string[] = [];
    for (const mission of GIT_MISSIONS) {
      if (!completedMissions.includes(mission.id) && mission.verify(repo)) {
        newlyCompleted.push(mission.id);
      }
    }
    if (newlyCompleted.length > 0) {
      const updated = [...completedMissions, ...newlyCompleted];
      setCompletedMissions(updated);
      saveCompletedMissions(updated);
      const firstHit = GIT_MISSIONS.find((m) => m.id === newlyCompleted[0]);
      if (firstHit) {
        setJustCompletedMission(`Misión ${firstHit.number} completada: ${firstHit.title}`);
        playSound?.('success');
      }
    }
  }, [repo, completedMissions, playSound]);

  const applyActionResult = (result: GitActionResult) => {
    onMarkTried?.('gitgraph');
    setRepo(result.state);
    if (result.newCommitId) {
      setSelectedCommitId(result.newCommitId);
      // Scroll SVG smoothly to the right when new commits are appended
      requestAnimationFrame(() => {
        if (graphScrollRef.current) {
          graphScrollRef.current.scrollTo({
            left: graphScrollRef.current.scrollWidth,
            behavior: 'smooth',
          });
        }
      });
    } else if (result.ok) {
      const tipId = result.state.branches[result.state.head];
      if (tipId) setSelectedCommitId(tipId);
    }

    if (result.openedConflict) {
      setConflictChoice(null);
      setStatusFeedback({ text: result.feedback, tone: 'warn' });
      playSound?.('step');
    } else if (result.ok) {
      setStatusFeedback({ text: result.feedback, tone: 'ok' });
      playSound?.('click');
    } else if (result.feedback) {
      setStatusFeedback({ text: result.feedback, tone: 'error' });
      playSound?.('error');
    }
  };

  const handleLoadPreset = (preset: GitPresetId) => {
    onMarkTried?.('gitgraph');
    playSound?.('step');
    const fresh = createInitialGitRepo(preset);
    setRepo(fresh);
    setSelectedCommitId(fresh.branches[fresh.head] ?? 'a1b2');
    setConflictChoice(null);
    setCommitMessage('');
    setNewBranchName(preset === 'conflict' ? 'hotfix/timeout' : 'feature/login');
    setStatusFeedback({
      text:
        preset === 'conflict'
          ? 'Escenario de conflicto cargado: haz merge de feature/config en main para resolver config.js.'
          : 'Repositorio reiniciado listo para practicar.',
      tone: 'info',
    });
  };

  const handleQuickCommit = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackMsg =
      repo.head === 'feature/login'
        ? repo.commitOrder.filter((id) => repo.commits[id]?.branchOrigin === 'feature/login')
            .length === 0
          ? 'Agrega formulario de login'
          : 'Valida token de sesión'
        : `Avance en ${repo.head}`;
    const res = gitCreateCommit(repo, commitMessage.trim() || fallbackMsg);
    applyActionResult(res);
    if (res.ok) setCommitMessage('');
  };

  const handleCreateBranch = (switchAfter: boolean) => {
    const name = newBranchName.trim();
    const res = gitCreateBranch(repo, name, switchAfter);
    applyActionResult(res);
    if (res.ok) {
      setNewBranchName(name === 'feature/login' ? 'feature/perfil' : `fix/ajuste-${repo.seqCounter}`);
    }
  };

  const handleSwitchBranch = (branch: string) => {
    applyActionResult(gitSwitchBranch(repo, branch));
  };

  const handleMerge = () => {
    if (!mergeSourceBranch) return;
    applyActionResult(gitMergeBranch(repo, mergeSourceBranch));
  };

  const handleRevertHead = () => {
    applyActionResult(gitRevertHead(repo));
  };

  const handleCompleteConflictResolution = () => {
    if (!conflictChoice) return;
    const res = gitResolveConflict(repo, conflictChoice);
    setConflictChoice(null);
    applyActionResult(res);
  };

  const handleAbortConflict = () => {
    setConflictChoice(null);
    applyActionResult(gitAbortMerge(repo));
  };

  const handleRunCli = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = cliInput.trim();
    if (!cmd) return;
    setCliHistory((prev) => [cmd, ...prev.slice(0, 29)]);
    setCliHistoryIdx(-1);
    setCliInput('');
    applyActionResult(executeGitCommand(repo, cmd));
  };

  const handleRunQuickCommand = (cmd: string) => {
    setCliHistory((prev) => [cmd, ...prev.slice(0, 29)]);
    setCliHistoryIdx(-1);
    applyActionResult(executeGitCommand(repo, cmd));
  };

  const handleCliKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cliHistory.length === 0) return;
      const nextIdx = Math.min(cliHistoryIdx + 1, cliHistory.length - 1);
      setCliHistoryIdx(nextIdx);
      setCliInput(cliHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cliHistoryIdx <= 0) {
        setCliHistoryIdx(-1);
        setCliInput('');
      } else {
        const nextIdx = cliHistoryIdx - 1;
        setCliHistoryIdx(nextIdx);
        setCliInput(cliHistory[nextIdx]);
      }
    }
  };

  // =========================================================================
  // SVG DAG GEOMETRY
  // =========================================================================
  const graphLayout = useMemo(() => {
    const laneCount = Math.max(1, ...Object.values(repo.branchLanes)) + 1;
    const positions: Record<string, { x: number; y: number; lane: number }> = {};

    repo.commitOrder.forEach((id, idx) => {
      const commit = repo.commits[id];
      const lane = repo.branchLanes[commit.branchOrigin] ?? 0;
      positions[id] = {
        x: PADDING_X + idx * COL_GAP,
        y: PADDING_Y + lane * ROW_GAP,
        lane,
      };
    });

    const svgWidth = Math.max(660, PADDING_X * 2 + Math.max(1, repo.commitOrder.length - 1) * COL_GAP + 90);
    const svgHeight = Math.max(210, PADDING_Y + laneCount * ROW_GAP + 46);

    // Group branch labels pointing to the same commit so they stack cleanly
    const branchesByCommit: Record<string, string[]> = {};
    for (const [bName, tipId] of Object.entries(repo.branches)) {
      if (!branchesByCommit[tipId]) branchesByCommit[tipId] = [];
      branchesByCommit[tipId].push(bName);
    }

    const headCommitId = repo.branches[repo.head];
    const headPos = positions[headCommitId] ?? { x: PADDING_X, y: PADDING_Y, lane: 0 };

    return {
      positions,
      svgWidth,
      svgHeight,
      laneCount,
      branchesByCommit,
      headCommitId,
      headPos,
    };
  }, [repo]);

  const selectedCommit = repo.commits[selectedCommitId] ?? repo.commits[graphLayout.headCommitId];
  const branchNames = Object.keys(repo.branches);
  const activeHeadStyle = getBranchStyle(repo.head, repo.branchLanes[repo.head] ?? 0);

  const conflictPreviewLines = useMemo(() => {
    if (!repo.pendingConflict || !conflictChoice) return null;
    const middle =
      conflictChoice === 'current'
        ? repo.pendingConflict.currentLines
        : conflictChoice === 'incoming'
          ? repo.pendingConflict.incomingLines
          : [
              'export const API_TIMEOUT = 8000;',
              'export const MAX_RETRIES = 4;',
              'export const ENABLE_CACHE = true;',
            ];
    return [...repo.pendingConflict.beforeLines, ...middle, ...repo.pendingConflict.afterLines];
  }, [repo.pendingConflict, conflictChoice]);

  const quickCommands = useMemo(() => {
    const cmds = ['git status', 'git log'];
    if (!repo.branches['feature/login'] && repo.presetId !== 'conflict') {
      cmds.push('git branch feature/login', 'git switch feature/login');
    } else if (repo.presetId === 'conflict' && !repo.pendingConflict) {
      cmds.push('git merge feature/config');
    } else if (repo.head !== 'main') {
      cmds.push('git commit -m "Avance login"', 'git switch main');
    } else if (mergeableBranches.length > 0) {
      cmds.push(`git merge ${mergeableBranches[0]}`);
    }
    cmds.push('git revert HEAD');
    return cmds;
  }, [repo.branches, repo.head, repo.presetId, repo.pendingConflict, mergeableBranches]);

  return (
    <div
      className={`rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111B30] ${
        embedded ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      } space-y-5`}
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-[#E2ECF8] dark:border-[#1E2B48]">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
            <span className="font-bold text-[#0284C7] dark:text-[#38BDF8]">
              Simulador interactivo 100% offline
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">HEAD → {repo.head}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{repo.commitOrder.length} commits</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{branchNames.length} rama(s)</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
            Grafo Git Interactivo
          </h3>
          <p className="text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1] max-w-3xl">
            {caption ??
              'Visualiza commits, ramas, puntero HEAD, merges y resolución de conflictos en tiempo real usando los botones guiados o la mini terminal de Git.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleLoadPreset('conflict')}
            className={`btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border whitespace-nowrap ${
              repo.presetId === 'conflict'
                ? 'bg-[#FEF3C7] dark:bg-[#D97706]/20 border-[#F59E0B] text-[#92400E] dark:text-[#FCD34D]'
                : 'border-[#D6E4F5] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#16213B] text-[#334155] dark:text-[#E2E8F0]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
            Escenario Conflicto
          </button>

          <button
            type="button"
            onClick={() => handleLoadPreset('basic')}
            className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FAFC] dark:bg-[#16213B] text-[#334155] dark:text-[#E2E8F0] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" />
            Reiniciar
          </button>

          {embedded && onOpenFullSimulator && (
            <button
              type="button"
              onClick={() => {
                playSound?.('click');
                onOpenFullSimulator();
              }}
              className="btn-tactile-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Abrir completo
            </button>
          )}
        </div>
      </div>

      {/* Live Mission Celebration Toast */}
      <AnimatePresence>
        {justCompletedMission && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-xl border border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/35 px-4 py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#065F46] dark:text-[#A7F3D0]">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#059669] dark:text-[#34D399]" />
              <span>{justCompletedMission}</span>
            </div>
            <button
              type="button"
              onClick={() => setJustCompletedMission(null)}
              className="text-xs font-bold text-[#047857] dark:text-[#6EE7B7] hover:underline whitespace-nowrap"
            >
              Cerrar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 1: Interactive Animated SVG DAG + Commit Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* SVG DAG Canvas */}
        <div className="xl:col-span-8 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FBFF] dark:bg-[#0B1222] overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-[#E2ECF8] dark:border-[#1E2B48] flex flex-wrap items-center justify-between gap-2 bg-white/80 dark:bg-[#111B30]/80">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              <GitBranch className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
              <span>Grafo DAG de commits (haz clic en cualquier nodo)</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
              {branchNames.map((bName) => {
                const st = getBranchStyle(bName, repo.branchLanes[bName] ?? 0);
                return (
                  <span key={bName} className="inline-flex items-center gap-1.5 font-mono">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: st.fill }}
                    />
                    <span className={bName === repo.head ? 'font-extrabold text-[#0F172A] dark:text-white' : ''}>
                      {bName}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Horizontal scrollable SVG container */}
          <div
            ref={graphScrollRef}
            className="w-full overflow-x-auto flex-1"
            role="region"
            aria-label="Grafo visual interactivo de commits Git"
          >
            <svg
              width={graphLayout.svgWidth}
              height={graphLayout.svgHeight}
              viewBox={`0 0 ${graphLayout.svgWidth} ${graphLayout.svgHeight}`}
              className="block select-none"
            >
              <defs>
                {/* Arrowheads pointing from child commit back toward parent commit */}
                <marker
                  id="git-arrow-main"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284C7" />
                </marker>
                <marker
                  id="git-arrow-lane1"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
                </marker>
                <marker
                  id="git-arrow-lane2"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#D97706" />
                </marker>
                <marker
                  id="git-arrow-lane3"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#7C3AED" />
                </marker>
                <pattern
                  id="git-dot-grid"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1" fill="currentColor" opacity="0.16" />
                </pattern>
              </defs>

              {/* Subtle architectural dot backdrop */}
              <rect
                x={0}
                y={0}
                width={graphLayout.svgWidth}
                height={graphLayout.svgHeight}
                fill="url(#git-dot-grid)"
                className="text-[#64748B] dark:text-[#94A3B8]"
              />

              {/* Horizontal lane guidelines */}
              {Array.from({ length: graphLayout.laneCount }).map((_, laneIdx) => {
                const y = PADDING_Y + laneIdx * ROW_GAP;
                const laneBranch =
                  Object.entries(repo.branchLanes).find(([, l]) => l === laneIdx)?.[0] ??
                  `rama-${laneIdx}`;
                const st = getBranchStyle(laneBranch, laneIdx);
                return (
                  <g key={`lane-${laneIdx}`}>
                    <line
                      x1={24}
                      y1={y}
                      x2={graphLayout.svgWidth - 20}
                      y2={y}
                      stroke={st.stroke}
                      strokeOpacity={0.18}
                      strokeWidth={1.5}
                      strokeDasharray="4 6"
                    />
                    <text
                      x={16}
                      y={y - 8}
                      fontSize="10"
                      fontWeight={700}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill={st.stroke}
                      opacity={0.78}
                    >
                      {laneBranch.length > 12 ? `${laneBranch.slice(0, 11)}…` : laneBranch}
                    </text>
                  </g>
                );
              })}

              {/* Edges: Commit -> Parent arrows */}
              {repo.commitOrder.map((commitId) => {
                const commit = repo.commits[commitId];
                const childPos = graphLayout.positions[commitId];
                if (!childPos) return null;

                return commit.parents.map((parentId, pIdx) => {
                  const parentPos = graphLayout.positions[parentId];
                  if (!parentPos) return null;
                  const parentCommit = repo.commits[parentId];
                  const edgeLane =
                    pIdx === 1
                      ? repo.branchLanes[parentCommit?.branchOrigin ?? 'main'] ?? 1
                      : childPos.lane;
                  const edgeStyle = getBranchStyle(commit.branchOrigin, edgeLane);
                  const markerId =
                    edgeLane === 0
                      ? 'url(#git-arrow-main)'
                      : edgeLane === 1
                        ? 'url(#git-arrow-lane1)'
                        : edgeLane === 2
                          ? 'url(#git-arrow-lane2)'
                          : 'url(#git-arrow-lane3)';

                  // Compute start/end shortened by NODE_RADIUS so arrowheads land cleanly on parent rim
                  const dx = parentPos.x - childPos.x;
                  const dy = parentPos.y - childPos.y;
                  const dist = Math.hypot(dx, dy) || 1;
                  const startX = childPos.x + (dx / dist) * (NODE_RADIUS + 2);
                  const startY = childPos.y + (dy / dist) * (NODE_RADIUS + 2);
                  const endX = parentPos.x - (dx / dist) * (NODE_RADIUS + 6);
                  const endY = parentPos.y - (dy / dist) * (NODE_RADIUS + 6);

                  const isSameLane = childPos.y === parentPos.y;
                  const midX = (startX + endX) / 2;
                  const pathD = isSameLane
                    ? `M ${startX} ${startY} L ${endX} ${endY}`
                    : `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;

                  return (
                    <path
                      key={`${commitId}->${parentId}`}
                      d={pathD}
                      fill="none"
                      stroke={edgeStyle.stroke}
                      strokeWidth={pIdx === 1 ? 2.5 : 3}
                      strokeDasharray={pIdx === 1 ? '6 4' : undefined}
                      strokeLinecap="round"
                      markerEnd={markerId}
                      opacity={0.9}
                    />
                  );
                });
              })}

              {/* Commit Nodes */}
              {repo.commitOrder.map((commitId) => {
                const commit = repo.commits[commitId];
                const pos = graphLayout.positions[commitId];
                if (!pos) return null;
                const st = getBranchStyle(commit.branchOrigin, pos.lane);
                const isSelected = selectedCommit?.id === commitId;
                const isHeadTip = graphLayout.headCommitId === commitId;
                const branchTags = graphLayout.branchesByCommit[commitId] ?? [];

                return (
                  <g
                    key={commitId}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => {
                      playSound?.('click');
                      setSelectedCommitId(commitId);
                    }}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Commit ${commit.id}: ${commit.message}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playSound?.('click');
                        setSelectedCommitId(commitId);
                      }
                    }}
                  >
                    {/* Selection halo */}
                    {isSelected && (
                      <circle
                        r={NODE_RADIUS + 8}
                        fill="none"
                        stroke={st.stroke}
                        strokeWidth={2.5}
                        strokeDasharray="4 3"
                        opacity={0.9}
                      />
                    )}

                    {/* Merge double ring */}
                    {commit.isMerge && (
                      <circle
                        r={NODE_RADIUS + 4}
                        fill="none"
                        stroke={st.stroke}
                        strokeWidth={1.75}
                        opacity={0.75}
                      />
                    )}

                    {/* Main commit circle */}
                    <motion.circle
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      r={NODE_RADIUS}
                      fill={st.fill}
                      stroke={isHeadTip ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={isHeadTip ? 3 : 2.5}
                    />

                    {/* Short hash inside node */}
                    <text
                      y={4}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={800}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill="#FFFFFF"
                    >
                      {commit.id}
                    </text>

                    {/* Revert badge icon */}
                    {commit.isRevert && (
                      <g transform="translate(15, -15)">
                        <circle r={8} fill="#F59E0B" stroke="#FFFFFF" strokeWidth={1.5} />
                        <text
                          y={3.5}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight={900}
                          fill="#FFFFFF"
                        >
                          ↺
                        </text>
                      </g>
                    )}

                    {/* Short message below node */}
                    <text
                      y={NODE_RADIUS + 16}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={600}
                      className="fill-[#334155] dark:fill-[#CBD5E1]"
                    >
                      {commit.message.length > 15
                        ? `${commit.message.slice(0, 14)}…`
                        : commit.message}
                    </text>

                    {/* Floating branch tags below/stacked cleanly */}
                    {branchTags.map((bTag, tagIdx) => {
                      const tagStyle = getBranchStyle(bTag, repo.branchLanes[bTag] ?? 0);
                      const tagWidth = Math.max(54, bTag.length * 7 + 16);
                      const tagY = NODE_RADIUS + 24 + tagIdx * 22;
                      return (
                        <g key={bTag} transform={`translate(${-tagWidth / 2}, ${tagY})`}>
                          <rect
                            width={tagWidth}
                            height={18}
                            rx={6}
                            fill={tagStyle.softBg}
                            stroke={tagStyle.stroke}
                            strokeWidth={1.25}
                          />
                          <text
                            x={tagWidth / 2}
                            y={12.5}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight={800}
                            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                            fill={tagStyle.text}
                          >
                            {bTag}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Smoothly Animated HEAD Pointer Badge */}
              <motion.g
                initial={false}
                animate={{
                  x: graphLayout.headPos.x,
                  y: graphLayout.headPos.y - NODE_RADIUS - 34,
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              >
                <rect
                  x={-30}
                  y={-12}
                  width={60}
                  height={22}
                  rx={7}
                  fill="#0F172A"
                  stroke={activeHeadStyle.stroke}
                  strokeWidth={2}
                />
                <text
                  x={0}
                  y={3}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={900}
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fill="#F8FAFC"
                >
                  HEAD
                </text>
                {/* Pointer triangle down to commit */}
                <path d="M -5 10 L 5 10 L 0 17 Z" fill={activeHeadStyle.stroke} />
              </motion.g>
            </svg>
          </div>
        </div>

        {/* Commit Inspector Panel */}
        <div className="xl:col-span-4 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 flex flex-col justify-between gap-4">
          {selectedCommit ? (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                  Inspector de commit
                </div>
                <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-md bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 text-[#0369A1] dark:text-[#7DD3FC]">
                  {selectedCommit.id}
                </span>
              </div>

              <div>
                <h4 className="text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                  {selectedCommit.message}
                </h4>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                  <span>Rama origen: {selectedCommit.branchOrigin}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">
                    {selectedCommit.parents.length === 0
                      ? 'Commit raíz'
                      : `Padre${selectedCommit.parents.length > 1 ? 's' : ''}: ${selectedCommit.parents.join(', ')}`}
                  </span>
                </div>
              </div>

              {/* Modified files */}
              <div className="space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                  Archivos en esta instantánea
                </div>
                <ul className="space-y-1.5">
                  {selectedCommit.files.map((file, idx) => (
                    <li
                      key={`${file.path}-${idx}`}
                      className="rounded-xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          <FileText className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                          {file.path}
                        </span>
                        <span
                          className={`font-mono font-extrabold text-[11px] shrink-0 ${
                            file.status === 'A'
                              ? 'text-[#059669] dark:text-[#34D399]'
                              : file.status === 'R'
                                ? 'text-[#D97706] dark:text-[#FBBF24]'
                                : 'text-[#0284C7] dark:text-[#38BDF8]'
                          }`}
                        >
                          {file.status === 'A'
                            ? 'Añadido'
                            : file.status === 'R'
                              ? 'Revertido'
                              : 'Modificado'}
                        </span>
                      </div>
                      <p className="mt-1 text-[#475569] dark:text-[#94A3B8] leading-snug">
                        {file.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Snapshot of config.js when relevant */}
              {(repo.presetId === 'conflict' ||
                selectedCommit.files.some((f) => f.path === 'config.js')) && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                    Contenido de config.js en {selectedCommit.id}
                  </div>
                  <pre className="rounded-xl bg-[#0B1220] text-[#E2E8F0] p-3 font-mono text-[11px] leading-relaxed overflow-x-auto">
                    {selectedCommit.configJs}
                  </pre>
                </div>
              )}
            </div>
          ) : null}

          {statusFeedback && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-semibold border ${
                statusFeedback.tone === 'ok'
                  ? 'border-[#A7F3D0] dark:border-[#10B981]/30 bg-[#ECFDF5] dark:bg-[#064E3B]/25 text-[#065F46] dark:text-[#A7F3D0]'
                  : statusFeedback.tone === 'warn'
                    ? 'border-[#FDE68A] dark:border-[#F59E0B]/35 bg-[#FFFBEB] dark:bg-[#78350F]/25 text-[#92400E] dark:text-[#FDE68A]'
                    : statusFeedback.tone === 'error'
                      ? 'border-[#FECACA] dark:border-[#EF4444]/35 bg-[#FEF2F2] dark:bg-[#7F1D1D]/25 text-[#991B1B] dark:text-[#FCA5A5]'
                      : 'border-[#BAE6FD] dark:border-[#0EA5E9]/30 bg-[#F0F9FF] dark:bg-[#0C4A6E]/25 text-[#075985] dark:text-[#BAE6FD]'
              }`}
            >
              {statusFeedback.text}
            </div>
          )}
        </div>
      </div>

      {/* STAGE 2: Visual Merge Conflict Resolver (only appears when conflict is triggered) */}
      <AnimatePresence>
        {repo.pendingConflict && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border-2 border-[#F59E0B] dark:border-[#D97706] bg-[#FFFBEB] dark:bg-[#1A1610] p-5 space-y-4"
            aria-label="Panel visual de resolución de conflicto de merge"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] dark:bg-[#78350F]/50 border border-[#FCD34D] dark:border-[#D97706]/50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#D97706] dark:text-[#FBBF24]" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-[#0F172A] dark:text-[#FEF3C7]">
                    Conflicto detectado en <code className="font-mono">{repo.pendingConflict.fileName}</code>
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] dark:text-[#E2E8F0] mt-0.5">
                    Tanto <strong className="font-mono">{repo.pendingConflict.targetBranch}</strong> como{' '}
                    <strong className="font-mono">{repo.pendingConflict.sourceBranch}</strong> editaron las mismas líneas. Elige cómo resolverlo y confirma el commit de merge.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAbortConflict}
                className="btn-tactile-soft self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-bold border border-[#D6E4F5] dark:border-[#334155] bg-white dark:bg-[#1E293B] text-[#334155] dark:text-[#E2E8F0] whitespace-nowrap"
              >
                Abortar (`git merge --abort`)
              </button>
            </div>

            {/* Git Conflict Markers Block */}
            <div className="rounded-xl overflow-hidden border border-[#CBD5E1] dark:border-[#334155] bg-[#0B1220] font-mono text-xs overflow-x-auto">
              <div className="px-3.5 py-2 bg-[#111B30] border-b border-[#1E293B] text-[#94A3B8] text-[11px] font-bold">
                {repo.pendingConflict.fileName} — Marcadores reales de Git
              </div>
              <div className="p-3.5 space-y-0.5 leading-relaxed min-w-[440px]">
                {repo.pendingConflict.beforeLines.map((line, idx) => (
                  <div key={`b-${idx}`} className="text-[#94A3B8]">
                    {line}
                  </div>
                ))}

                {/* Current branch block */}
                <div className="mt-1 px-2.5 py-1 rounded-t bg-[#0284C7]/25 text-[#7DD3FC] font-bold">
                  {`<<<<<<< ${repo.pendingConflict.targetBranch} (Actual / HEAD)`}
                </div>
                {repo.pendingConflict.currentLines.map((line, idx) => (
                  <div
                    key={`cur-${idx}`}
                    className="px-2.5 py-0.5 bg-[#0284C7]/15 text-[#E0F2FE]"
                  >
                    {line}
                  </div>
                ))}

                {/* Separator */}
                <div className="px-2.5 py-0.5 bg-[#334155]/70 text-[#F8FAFC] font-bold">
                  =======
                </div>

                {/* Incoming branch block */}
                {repo.pendingConflict.incomingLines.map((line, idx) => (
                  <div
                    key={`inc-${idx}`}
                    className="px-2.5 py-0.5 bg-[#059669]/15 text-[#D1FAE5]"
                  >
                    {line}
                  </div>
                ))}
                <div className="px-2.5 py-1 rounded-b bg-[#059669]/25 text-[#6EE7B7] font-bold">
                  {`>>>>>>> ${repo.pendingConflict.sourceBranch} (Entrante)`}
                </div>
              </div>
            </div>

            {/* 3 Resolution Choice Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: 'current' as const,
                    title: `Aceptar actual (${repo.pendingConflict.targetBranch})`,
                    detail: 'Conserva TIMEOUT = 5000 y MAX_RETRIES = 4 (descarta ENABLE_CACHE).',
                  },
                  {
                    id: 'incoming' as const,
                    title: `Aceptar entrante (${repo.pendingConflict.sourceBranch})`,
                    detail: 'Conserva TIMEOUT = 8000 y ENABLE_CACHE = true (descarta MAX_RETRIES = 4).',
                  },
                  {
                    id: 'both' as const,
                    title: 'Combinar ambas',
                    detail:
                      'Conserva TIMEOUT = 8000, MAX_RETRIES = 4 y ENABLE_CACHE = true sin perder cambios clave.',
                  },
                ] as const
              ).map((opt) => {
                const selected = conflictChoice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playSound?.('click');
                      setConflictChoice(opt.id);
                    }}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      selected
                        ? 'border-[#0284C7] bg-[#E0F2FE]/80 dark:bg-[#0284C7]/20 ring-2 ring-[#0284C7]/35'
                        : 'border-[#D6E4F5] dark:border-[#334155] bg-white dark:bg-[#111B30] hover:border-[#0284C7]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                        {opt.title}
                      </span>
                      {selected && (
                        <Check className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                      {opt.detail}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Live Resolved Preview + Complete Resolution Button */}
            {conflictPreviewLines && (
              <div className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/35 bg-white dark:bg-[#0F172A] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                    Vista previa limpia de {repo.pendingConflict.fileName} (sin marcadores de conflicto)
                  </span>
                  <button
                    type="button"
                    onClick={handleCompleteConflictResolution}
                    className="btn-tactile-primary inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Completar commit de resolución
                  </button>
                </div>
                <pre className="rounded-lg bg-[#0B1220] text-[#D1FAE5] p-3 font-mono text-xs leading-relaxed overflow-x-auto">
                  {conflictPreviewLines.join('\n')}
                </pre>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* STAGE 3: Synchronized Guided Controls + Mini Interactive Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Guided Quick Buttons */}
        <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Controles guiados rápidos
            </h4>
            <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
              Sincronizados con la terminal
            </span>
          </div>

          {/* 1. Nuevo Commit */}
          <form onSubmit={handleQuickCommit} className="space-y-1.5">
            <label
              htmlFor="git-commit-msg"
              className="block text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
            >
              Nuevo Commit en <code className="font-mono text-[#0284C7] dark:text-[#38BDF8]">{repo.head}</code>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="git-commit-msg"
                type="text"
                value={commitMessage}
                onChange={(e) => setCommitMessage(e.target.value)}
                disabled={Boolean(repo.pendingConflict)}
                placeholder={
                  repo.head === 'feature/login'
                    ? 'Ej. Agrega validación de login'
                    : 'Ej. Crea barra de navegación'
                }
                className="flex-1 min-w-0 rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] px-3 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0284C7] disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={Boolean(repo.pendingConflict)}
                className="btn-tactile-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                Nuevo Commit
              </button>
            </div>
          </form>

          {/* 2. Crear Rama */}
          <div className="space-y-1.5 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
            <label
              htmlFor="git-branch-name"
              className="block text-xs font-bold text-[#334155] dark:text-[#CBD5E1]"
            >
              Crear Rama desde <code className="font-mono">{graphLayout.headCommitId}</code>
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="git-branch-name"
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                disabled={Boolean(repo.pendingConflict)}
                placeholder="feature/login"
                className="flex-1 min-w-0 rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0284C7] disabled:opacity-50"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={Boolean(repo.pendingConflict)}
                  onClick={() => handleCreateBranch(false)}
                  className="btn-tactile-soft px-3 py-2 rounded-xl text-xs font-bold border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap disabled:opacity-50"
                >
                  Crear Rama
                </button>
                <button
                  type="button"
                  disabled={Boolean(repo.pendingConflict)}
                  onClick={() => handleCreateBranch(true)}
                  className="btn-tactile-soft px-3 py-2 rounded-xl text-xs font-bold border border-[#7DD3FC] dark:border-[#0284C7]/50 bg-[#E0F2FE] dark:bg-[#0284C7]/20 text-[#0369A1] dark:text-[#7DD3FC] whitespace-nowrap disabled:opacity-50"
                >
                  Crear y cambiar
                </button>
              </div>
            </div>
          </div>

          {/* 3. Cambiar de Rama */}
          <div className="space-y-1.5 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
            <div className="text-xs font-bold text-[#334155] dark:text-[#CBD5E1]">
              Cambiar de Rama (mover HEAD)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {branchNames.map((bName) => {
                const active = bName === repo.head;
                const st = getBranchStyle(bName, repo.branchLanes[bName] ?? 0);
                return (
                  <button
                    key={bName}
                    type="button"
                    disabled={Boolean(repo.pendingConflict)}
                    onClick={() => handleSwitchBranch(bName)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all whitespace-nowrap disabled:opacity-50 ${
                      active
                        ? 'bg-[#0F172A] dark:bg-[#38BDF8] text-white dark:text-[#0F172A] border-[#0F172A] dark:border-[#38BDF8]'
                        : 'bg-white dark:bg-[#152038] text-[#334155] dark:text-[#E2E8F0] border-[#CBD5E1] dark:border-[#263659] hover:border-[#0284C7]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: active ? '#FFFFFF' : st.fill }}
                    />
                    {bName}
                    {active && <span className="text-[10px] opacity-80">(HEAD)</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Hacer Merge + Revertir último cambio */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
            <div className="sm:col-span-8 flex items-center gap-2">
              <select
                aria-label="Rama a fusionar hacia la rama actual"
                value={mergeSourceBranch}
                onChange={(e) => setMergeSourceBranch(e.target.value)}
                disabled={mergeableBranches.length === 0 || Boolean(repo.pendingConflict)}
                className="flex-1 min-w-0 rounded-xl border border-[#CBD5E1] dark:border-[#263659] bg-white dark:bg-[#152038] px-3 py-2 font-mono text-xs text-[#0F172A] dark:text-[#F8FAFC] disabled:opacity-50"
              >
                {mergeableBranches.length === 0 ? (
                  <option value="">Crea otra rama para merge</option>
                ) : (
                  mergeableBranches.map((b) => (
                    <option key={b} value={b}>
                      {b} → {repo.head}
                    </option>
                  ))
                )}
              </select>
              <button
                type="button"
                disabled={!mergeSourceBranch || Boolean(repo.pendingConflict)}
                onClick={handleMerge}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/30 text-[#047857] dark:text-[#6EE7B7] whitespace-nowrap disabled:opacity-45"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                Hacer Merge
              </button>
            </div>

            <button
              type="button"
              disabled={Boolean(repo.pendingConflict)}
              onClick={handleRevertHead}
              className="sm:col-span-4 btn-tactile-soft inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#152038] text-[#334155] dark:text-[#E2E8F0] whitespace-nowrap disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
              Revertir último
            </button>
          </div>
        </div>

        {/* Right: Mini Interactive Git Terminal */}
        <div className="lg:col-span-6 rounded-2xl border border-[#1E293B] bg-[#0B1220] text-[#E2E8F0] overflow-hidden flex flex-col min-h-[310px]">
          <div className="px-4 py-2.5 bg-[#111B30] border-b border-[#1E293B] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F8FAFC]">
              <Terminal className="w-4 h-4 text-[#38BDF8]" />
              <span>Mini Terminal Git</span>
            </div>
            <span className="font-mono text-[11px] text-[#94A3B8]">
              Escribe <code className="text-[#7DD3FC]">help</code> para ver comandos
            </span>
          </div>

          {/* Terminal output log */}
          <div className="flex-1 p-3.5 font-mono text-xs space-y-2.5 overflow-y-auto max-h-[220px]">
            {repo.terminalHistory.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <div className="text-[#7DD3FC] font-bold">
                  <span className="text-[#34D399]">$</span> {entry.command}
                </div>
                {entry.output.map((line, i) => (
                  <div
                    key={i}
                    className={`pl-3 leading-relaxed whitespace-pre-wrap ${
                      entry.tone === 'error'
                        ? 'text-[#FCA5A5]'
                        : entry.tone === 'warn'
                          ? 'text-[#FDE68A]'
                          : entry.tone === 'ok'
                            ? 'text-[#A7F3D0]'
                            : 'text-[#CBD5E1]'
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          {/* Quick clickable commands */}
          <div className="px-3.5 py-2 border-t border-[#1E293B] bg-[#0F172A] flex flex-wrap gap-1.5">
            {quickCommands.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => handleRunQuickCommand(cmd)}
                className="px-2 py-1 rounded-md bg-[#1E293B] hover:bg-[#334155] text-[#BAE6FD] font-mono text-[11px] transition-colors whitespace-nowrap"
              >
                {cmd}
              </button>
            ))}
          </div>

          {/* Interactive CLI Prompt */}
          <form
            onSubmit={handleRunCli}
            className="px-3.5 py-2.5 bg-[#090F1B] border-t border-[#1E293B] flex items-center gap-2"
          >
            <span className="font-mono text-xs font-bold text-[#38BDF8] shrink-0">
              ({repo.head})$
            </span>
            <input
              type="text"
              value={cliInput}
              onChange={(e) => setCliInput(e.target.value)}
              onKeyDown={handleCliKeyDown}
              aria-label="Comando de Git en la mini terminal"
              placeholder='git commit -m "Agrega login"'
              className="flex-1 min-w-0 bg-transparent font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold whitespace-nowrap transition-colors"
            >
              Ejecutar
            </button>
          </form>
        </div>
      </div>

      {/* STAGE 4: 5 Auto-Verifiable Guided Missions */}
      <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm sm:text-base font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Misiones prácticas guiadas
            </h4>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Se verifican automáticamente al operar el grafo o la terminal y se guardan localmente en tu navegador.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
              {completedMissions.length}/{GIT_MISSIONS.length} completadas
            </span>
            {completedMissions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCompletedMissions([]);
                  saveCompletedMissions([]);
                  setJustCompletedMission(null);
                }}
                className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] hover:underline"
              >
                Reiniciar progreso
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {GIT_MISSIONS.map((mission) => {
            const done = completedMissions.includes(mission.id);
            const showHint = openHintId === mission.id;

            return (
              <div
                key={mission.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                  done
                    ? 'border-[#6EE7B7] dark:border-[#10B981]/40 bg-[#ECFDF5]/80 dark:bg-[#064E3B]/25'
                    : 'border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#152038]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span
                      className={
                        done
                          ? 'text-[#047857] dark:text-[#6EE7B7]'
                          : 'text-[#0284C7] dark:text-[#38BDF8]'
                      }
                    >
                      Misión {mission.number}
                    </span>
                    {done && (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-[#34D399] shrink-0" />
                    )}
                  </div>
                  <h5 className="text-xs sm:text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                    {mission.title}
                  </h5>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
                    {mission.description}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#E2ECF8] dark:border-[#1E2B48]">
                  {mission.requiresConflictPreset && !done && (
                    <button
                      type="button"
                      onClick={() => handleLoadPreset('conflict')}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#FEF3C7] dark:bg-[#78350F]/40 border border-[#FCD34D] dark:border-[#D97706]/50 text-[#92400E] dark:text-[#FDE68A] text-[11px] font-extrabold hover:opacity-90 transition-opacity"
                    >
                      Cargar escenario de conflicto
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setOpenHintId(showHint ? null : mission.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {showHint ? 'Ocultar pista' : 'Ver pista'}
                  </button>

                  {showHint && (
                    <p className="text-[11px] leading-relaxed text-[#334155] dark:text-[#CBD5E1] bg-[#F1F5F9] dark:bg-[#0F172A] rounded-lg p-2">
                      {mission.hint}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
