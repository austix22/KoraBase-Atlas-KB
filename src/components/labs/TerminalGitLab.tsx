import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  FolderOpen,
  GitBranch,
  RotateCcw,
  Terminal as TerminalIcon,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

type ShellMode = 'bash' | 'powershell' | 'git';

interface VirtualNode {
  type: 'dir' | 'file';
  content?: string;
  children?: Record<string, VirtualNode>;
}

interface GitCommitNode {
  id: string;
  hash: string;
  message: string;
  branch: string;
  lane: number;
  parentIds: string[];
  col: number;
}

interface TerminalLine {
  id: string;
  prompt?: string;
  text: string;
  tone: 'cmd' | 'out' | 'ok' | 'err' | 'info';
}

function createInitialFs(): VirtualNode {
  return {
    type: 'dir',
    children: {
      'README.md': {
        type: 'file',
        content: '# Proyecto KoraBase\nGuía práctica de terminal y Git.',
      },
      'package.json': {
        type: 'file',
        content: '{\n  "name": "korabase-demo",\n  "version": "1.0.0"\n}',
      },
      src: {
        type: 'dir',
        children: {
          'app.ts': {
            type: 'file',
            content: 'export function saludar(nombre: string) {\n  return `Hola ${nombre}`;\n}',
          },
          'estilos.css': {
            type: 'file',
            content: 'body { font-family: system-ui; }',
          },
        },
      },
    },
  };
}

function createInitialCommits(): GitCommitNode[] {
  return [
    {
      id: 'c1',
      hash: 'a1b2c3',
      message: 'Commit inicial',
      branch: 'main',
      lane: 0,
      parentIds: [],
      col: 0,
    },
    {
      id: 'c2',
      hash: 'd4e5f6',
      message: 'Agrega estructura base',
      branch: 'main',
      lane: 0,
      parentIds: ['c1'],
      col: 1,
    },
  ];
}

function cloneFs(node: VirtualNode): VirtualNode {
  return JSON.parse(JSON.stringify(node)) as VirtualNode;
}

function getDirAt(root: VirtualNode, pathParts: string[]): VirtualNode | null {
  let curr: VirtualNode = root;
  for (const part of pathParts) {
    if (curr.type !== 'dir' || !curr.children || !curr.children[part]) return null;
    curr = curr.children[part];
  }
  return curr.type === 'dir' ? curr : null;
}

const QUICK_COMMANDS: Record<ShellMode, string[]> = {
  bash: ['pwd', 'ls -la', 'cd src', 'cat app.ts', 'cd ..', 'mkdir docs', 'touch notas.txt', 'clear'],
  powershell: ['pwd', 'Get-ChildItem', 'dir', 'cd src', 'type app.ts', 'cd ..', 'mkdir pruebas', 'clear'],
  git: [
    'git status',
    'git switch -c feat-login',
    'git add .',
    'git commit -m "Agrega login"',
    'git switch main',
    'git merge feat-login',
    'git log',
    'clear',
  ],
};

export const TerminalGitLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.terminal;
  const [shellMode, setShellMode] = useState<ShellMode>('git');
  const [fsRoot, setFsRoot] = useState<VirtualNode>(() => createInitialFs());
  const [cwd, setCwd] = useState<string[]>([]);
  const [input, setInput] = useState<string>('');

  // Git visual state
  const [commits, setCommits] = useState<GitCommitNode[]>(() => createInitialCommits());
  const [branches, setBranches] = useState<Record<string, string>>({ main: 'c2' });
  const [branchLanes, setBranchLanes] = useState<Record<string, number>>({ main: 0 });
  const [currentBranch, setCurrentBranch] = useState<string>('main');
  const [stagedChanges, setStagedChanges] = useState<boolean>(false);
  const [modifiedFiles, setModifiedFiles] = useState<string[]>(['src/app.ts']);

  const [history, setHistory] = useState<TerminalLine[]>([
    {
      id: 'init-1',
      text: 'Consola segura en memoria lista. Prueba los botones rápidos o escribe comandos reales.',
      tone: 'info',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const promptLabel = useMemo(() => {
    const pathStr = cwd.length === 0 ? '~/proyecto' : `~/proyecto/${cwd.join('/')}`;
    if (shellMode === 'powershell') {
      const winPath = cwd.length === 0 ? 'C:\\proyecto' : `C:\\proyecto\\${cwd.join('\\')}`;
      return `PS ${winPath}>`;
    }
    return `${pathStr} (${currentBranch}) $`;
  }, [cwd, shellMode, currentBranch]);

  const appendLines = (newLines: Omit<TerminalLine, 'id'>[]) => {
    setHistory((prev) => [
      ...prev.slice(-40),
      ...newLines.map((l, idx) => ({ ...l, id: `${Date.now()}-${idx}-${Math.random()}` })),
    ]);
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, 30);
  };

  const resetAll = () => {
    playSound('click');
    setFsRoot(createInitialFs());
    setCwd([]);
    setCommits(createInitialCommits());
    setBranches({ main: 'c2' });
    setBranchLanes({ main: 0 });
    setCurrentBranch('main');
    setStagedChanges(false);
    setModifiedFiles(['src/app.ts']);
    setHistory([
      {
        id: `reset-${Date.now()}`,
        text: 'Entorno y repositorio Git reiniciados al estado inicial.',
        tone: 'info',
      },
    ]);
  };

  const runCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;
    onMarkTried('terminal');

    if (cmd === 'clear' || cmd === 'cls') {
      playSound('click');
      setHistory([]);
      return;
    }

    const out: Omit<TerminalLine, 'id'>[] = [{ prompt: promptLabel, text: cmd, tone: 'cmd' }];
    const parts: string[] = cmd.match(/(?:[^\s"]+|"[^"]*")+/g) ?? [];
    const base = parts[0]?.toLowerCase() || '';

    // pwd
    if (base === 'pwd' || base === 'get-location') {
      playSound('step');
      const full =
        shellMode === 'powershell'
          ? `C:\\proyecto${cwd.length ? '\\' + cwd.join('\\') : ''}`
          : `/home/estudiante/proyecto${cwd.length ? '/' + cwd.join('/') : ''}`;
      out.push({ text: full, tone: 'out' });
      appendLines(out);
      return;
    }

    // ls / dir / Get-ChildItem
    if (base === 'ls' || base === 'dir' || base === 'get-childitem') {
      playSound('step');
      const dir = getDirAt(fsRoot, cwd);
      const entries = dir?.children ? Object.entries(dir.children) : [];
      if (entries.length === 0) {
        out.push({ text: '(carpeta vacía)', tone: 'info' });
      } else {
        entries.forEach(([name, node]) => {
          const prefix = node.type === 'dir' ? 'drwxr-xr-x  [DIR] ' : '-rw-r--r--  [FILE]';
          out.push({ text: `${prefix} ${name}${node.type === 'dir' ? '/' : ''}`, tone: 'out' });
        });
      }
      appendLines(out);
      return;
    }

    // cd
    if (base === 'cd') {
      const target = parts[1];
      if (!target || target === '~' || target === '/') {
        setCwd([]);
        playSound('step');
        out.push({ text: 'Movido a la raíz del proyecto.', tone: 'ok' });
      } else if (target === '..') {
        if (cwd.length > 0) {
          setCwd(cwd.slice(0, -1));
          playSound('step');
          out.push({ text: 'Subiste un nivel.', tone: 'ok' });
        } else {
          playSound('click');
          out.push({ text: 'Ya estás en la carpeta raíz del proyecto.', tone: 'info' });
        }
      } else {
        const clean = target.replace(/\/$/, '');
        const dir = getDirAt(fsRoot, cwd);
        if (dir?.children?.[clean]?.type === 'dir') {
          setCwd([...cwd, clean]);
          playSound('step');
          out.push({ text: `Entraste a ${clean}/`, tone: 'ok' });
        } else {
          playSound('error');
          out.push({ text: `No existe la carpeta «${clean}» aquí. Usa ls o dir para verlas.`, tone: 'err' });
        }
      }
      appendLines(out);
      return;
    }

    // mkdir
    if (base === 'mkdir') {
      const name = parts[1]?.replace(/["']/g, '');
      if (!name) {
        playSound('error');
        out.push({ text: 'Indica el nombre de la carpeta. Ejemplo: mkdir docs', tone: 'err' });
      } else {
        const nextFs = cloneFs(fsRoot);
        const dir = getDirAt(nextFs, cwd);
        if (dir && dir.children) {
          dir.children[name] = { type: 'dir', children: {} };
          setFsRoot(nextFs);
          playSound('success');
          out.push({ text: `Carpeta «${name}/» creada.`, tone: 'ok' });
        }
      }
      appendLines(out);
      return;
    }

    // touch / ni
    if (base === 'touch' || base === 'new-item') {
      const name = parts[1]?.replace(/["']/g, '');
      if (!name) {
        playSound('error');
        out.push({ text: 'Indica el nombre del archivo. Ejemplo: touch notas.txt', tone: 'err' });
      } else {
        const nextFs = cloneFs(fsRoot);
        const dir = getDirAt(nextFs, cwd);
        if (dir && dir.children) {
          dir.children[name] = {
            type: 'file',
            content: `// Archivo ${name} creado en el laboratorio`,
          };
          setFsRoot(nextFs);
          const relPath = cwd.length ? `${cwd.join('/')}/${name}` : name;
          setModifiedFiles((prev) => (prev.includes(relPath) ? prev : [...prev, relPath]));
          playSound('success');
          out.push({ text: `Archivo «${name}» creado y detectado por Git.`, tone: 'ok' });
        }
      }
      appendLines(out);
      return;
    }

    // cat / type / Get-Content
    if (base === 'cat' || base === 'type' || base === 'get-content') {
      const target = parts[1]?.replace(/["']/g, '');
      const dir = getDirAt(fsRoot, cwd);
      const file = target ? dir?.children?.[target] : undefined;
      if (file && file.type === 'file') {
        playSound('step');
        (file.content || '').split('\n').forEach((line) => {
          out.push({ text: line, tone: 'out' });
        });
      } else {
        playSound('error');
        out.push({ text: `No se encontró el archivo «${target || ''}» en esta carpeta.`, tone: 'err' });
      }
      appendLines(out);
      return;
    }

    // GIT COMMANDS
    if (base === 'git') {
      const sub = parts[1]?.toLowerCase() || '';

      if (sub === 'status') {
        playSound('step');
        out.push({ text: `En la rama ${currentBranch}`, tone: 'info' });
        if (stagedChanges) {
          out.push({
            text: `Cambios listos para commit (staging): ${modifiedFiles.join(', ') || 'cambios nuevos'}`,
            tone: 'ok',
          });
        } else if (modifiedFiles.length > 0) {
          out.push({
            text: `Archivos modificados sin preparar: ${modifiedFiles.join(', ')}`,
            tone: 'out',
          });
          out.push({ text: 'Tip: ejecuta "git add ." antes de hacer commit.', tone: 'info' });
        } else {
          out.push({ text: 'Árbol de trabajo limpio (todo guardado en commits).', tone: 'ok' });
        }
        appendLines(out);
        return;
      }

      if (sub === 'add') {
        playSound('pop');
        setStagedChanges(true);
        if (modifiedFiles.length === 0) {
          setModifiedFiles(['src/app.ts']);
        }
        out.push({ text: 'Cambios añadidos al área de preparación (staging).', tone: 'ok' });
        appendLines(out);
        return;
      }

      if (sub === 'commit') {
        const msgFlagIdx = parts.indexOf('-m');
        const rawMsg = msgFlagIdx !== -1 ? parts[msgFlagIdx + 1] : undefined;
        const msg = rawMsg ? rawMsg.replace(/^"|"$/g, '') : `Cambio en ${currentBranch}`;
        const parentId = branches[currentBranch];
        const nextNum = commits.length + 1;
        const newId = `c${nextNum}`;
        const hash = Math.random().toString(16).slice(2, 8);
        const maxCol = Math.max(...commits.map((c) => c.col), 0);
        const lane = branchLanes[currentBranch] ?? 0;

        const newNode: GitCommitNode = {
          id: newId,
          hash,
          message: msg,
          branch: currentBranch,
          lane,
          parentIds: parentId ? [parentId] : [],
          col: maxCol + 1,
        };

        setCommits((prev) => [...prev, newNode]);
        setBranches((prev) => ({ ...prev, [currentBranch]: newId }));
        setStagedChanges(false);
        setModifiedFiles([]);
        playSound('success');
        out.push({ text: `[${currentBranch} ${hash}] ${msg}`, tone: 'ok' });
        appendLines(out);
        return;
      }

      if (sub === 'switch' || sub === 'checkout') {
        const isCreate = parts[2] === '-c' || parts[2] === '-b';
        const targetBranch = isCreate ? parts[3] : parts[2];
        if (!targetBranch) {
          playSound('error');
          out.push({ text: 'Indica el nombre de la rama. Ej: git switch -c feat-login', tone: 'err' });
        } else if (isCreate) {
          if (branches[targetBranch]) {
            playSound('error');
            out.push({ text: `La rama «${targetBranch}» ya existe.`, tone: 'err' });
          } else {
            const headCommit = branches[currentBranch];
            const usedLanes = Object.values(branchLanes);
            const nextLane = Math.min(2, Math.max(...usedLanes, 0) + 1);
            setBranches((prev) => ({ ...prev, [targetBranch]: headCommit }));
            setBranchLanes((prev) => ({ ...prev, [targetBranch]: nextLane }));
            setCurrentBranch(targetBranch);
            setModifiedFiles(['src/login.ts']);
            playSound('success');
            out.push({ text: `Cambiado a una nueva rama «${targetBranch}» (HEAD movido).`, tone: 'ok' });
          }
        } else if (branches[targetBranch]) {
          setCurrentBranch(targetBranch);
          playSound('step');
          out.push({ text: `Cambiado a la rama «${targetBranch}».`, tone: 'ok' });
        } else {
          playSound('error');
          out.push({
            text: `La rama «${targetBranch}» no existe. Créala con: git switch -c ${targetBranch}`,
            tone: 'err',
          });
        }
        appendLines(out);
        return;
      }

      if (sub === 'merge') {
        const sourceBranch = parts[2];
        if (!sourceBranch || !branches[sourceBranch]) {
          playSound('error');
          out.push({ text: `Rama «${sourceBranch || ''}» no encontrada para fusionar.`, tone: 'err' });
        } else if (sourceBranch === currentBranch) {
          playSound('error');
          out.push({ text: 'No puedes fusionar una rama consigo misma. Cambia primero a main.', tone: 'err' });
        } else {
          const currHead = branches[currentBranch];
          const srcHead = branches[sourceBranch];
          if (currHead === srcHead) {
            playSound('click');
            out.push({ text: 'Ya está actualizado (no había commits nuevos en esa rama).', tone: 'info' });
          } else {
            const nextNum = commits.length + 1;
            const newId = `c${nextNum}`;
            const hash = Math.random().toString(16).slice(2, 8);
            const maxCol = Math.max(...commits.map((c) => c.col), 0);
            const mergeNode: GitCommitNode = {
              id: newId,
              hash,
              message: `Merge ${sourceBranch}`,
              branch: currentBranch,
              lane: branchLanes[currentBranch] ?? 0,
              parentIds: [currHead, srcHead],
              col: maxCol + 1,
            };
            setCommits((prev) => [...prev, mergeNode]);
            setBranches((prev) => ({ ...prev, [currentBranch]: newId }));
            playSound('complete');
            out.push({
              text: `Fusión completada: «${sourceBranch}» → «${currentBranch}» (${hash}).`,
              tone: 'ok',
            });
          }
        }
        appendLines(out);
        return;
      }

      if (sub === 'log') {
        playSound('step');
        [...commits].reverse().slice(0, 6).forEach((c) => {
          const isHead = branches[currentBranch] === c.id;
          out.push({
            text: `* ${c.hash} (${c.branch}${isHead ? ' · HEAD' : ''}) ${c.message}`,
            tone: isHead ? 'ok' : 'out',
          });
        });
        appendLines(out);
        return;
      }

      playSound('error');
      out.push({
        text: `Subcomando git «${sub}» no simulado. Prueba: status, add ., commit -m "...", switch -c, merge o log.`,
        tone: 'err',
      });
      appendLines(out);
      return;
    }

    playSound('error');
    out.push({
      text: `Comando «${base}» no reconocido. Usa los botones rápidos de arriba para practicar.`,
      tone: 'err',
    });
    appendLines(out);
  };

  // Layout coordinates for SVG Git graph
  const commitCoords = useMemo(() => {
    const map: Record<string, { x: number; y: number; node: GitCommitNode }> = {};
    commits.forEach((c) => {
      map[c.id] = {
        x: 56 + c.col * 92,
        y: 52 + c.lane * 68,
        node: c,
      };
    });
    return map;
  }, [commits]);

  const svgWidth = Math.max(420, 120 + commits.length * 92);
  const headCommitId = branches[currentBranch];

  const currentFolderEntries = useMemo(() => {
    const dir = getDirAt(fsRoot, cwd);
    return dir?.children ? Object.entries(dir.children) : [];
  }, [fsRoot, cwd]);

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A4370] dark:text-[#C5CEEA]">
            Alterna entre Bash, PowerShell/CMD y Git mientras observas las carpetas virtuales y el árbol de ramas moverse en vivo.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start lg:self-auto">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#F6F2FF] dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#233252]">
            {[
              { id: 'git' as const, label: 'Git' },
              { id: 'bash' as const, label: 'Bash / Linux' },
              { id: 'powershell' as const, label: 'PowerShell / CMD' },
            ].map((m) => {
              const active = shellMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playSound('toggle');
                    onMarkTried('terminal');
                    setShellMode(m.id);
                  }}
                  className={`relative px-3.5 py-1.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[#181432]'
                      : 'text-[#3F3868] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="terminalModeTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="atlas-pastel-active absolute inset-0 rounded-xl"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetAll}
            title="Reiniciar terminal y Git"
            className="p-2.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#4A4370] dark:text-[#C5CEEA] hover:border-[#A78BFA]"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clickable Quick Commands */}
      <div className="flex flex-wrap items-center gap-2">
        {QUICK_COMMANDS[shellMode].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
            className="px-3 py-1.5 rounded-xl border border-[#DDD2FA] dark:border-[#39426C] bg-[#F5F9FF] dark:bg-[#16213B] font-mono text-xs font-bold text-[#352C66] dark:text-[#E9D5FF] hover:border-[#A78BFA] hover:bg-[#E0F2FE] dark:hover:bg-[#1F2950] transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Split Layout: Terminal (Left) | Git Graph + Virtual Folder Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive Console */}
        <div className="lg:col-span-6 rounded-2xl border border-[#3B3062] bg-[#0B1120] flex flex-col overflow-hidden min-h-[340px]">
          <div className="px-4 py-2.5 border-b border-[#1E2949] flex items-center justify-between text-xs font-mono text-[#A9B6DB]">
            <span className="inline-flex items-center gap-2 text-[#38BDF8] font-bold">
              <TerminalIcon className="w-3.5 h-3.5" />
              {shellMode === 'powershell' ? 'PowerShell / CMD' : 'Terminal interactiva'}
            </span>
            <span>Rama: {currentBranch}</span>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 p-4 font-mono text-[13px] leading-6 space-y-1.5 overflow-y-auto max-h-[270px]"
          >
            {history.map((line) => (
              <div
                key={line.id}
                className={
                  line.tone === 'cmd'
                    ? 'text-[#F8FAFC] font-bold'
                    : line.tone === 'ok'
                      ? 'text-[#9EE6CA]'
                      : line.tone === 'err'
                        ? 'text-[#FFB8CC]'
                        : line.tone === 'info'
                          ? 'text-[#A78BFA]'
                          : 'text-[#CBD5E1]'
                }
              >
                {line.prompt && (
                  <span className="text-[#0EA5E9] mr-2 select-none">{line.prompt}</span>
                )}
                <span>{line.text}</span>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(input);
              setInput('');
            }}
            className="border-t border-[#1E2949] px-3 py-2.5 flex items-center gap-2 bg-[#1B1530]"
          >
            <span className="font-mono text-xs font-bold text-[#0EA5E9] shrink-0 hidden sm:inline">
              {promptLabel}
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe un comando (ej. git switch -c feat-ui)..."
              aria-label="Comando de terminal"
              className="flex-1 bg-transparent font-mono text-[13px] text-white placeholder:text-[#64748B] focus:outline-none min-w-0"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#0F172A] font-mono text-xs font-extrabold shrink-0"
            >
              Ejecutar
            </button>
          </form>
        </div>

        {/* Right: Animated Git Branch Tree SVG + Virtual Filesystem */}
        <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
          {/* Animated Git Graph */}
          <div className="rounded-2xl border border-[#DDD2FA] dark:border-[#39426C] bg-[#FAF7FF] dark:bg-[#0D1528] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#181432] dark:text-[#F8FAFC]">
                <GitBranch className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
                <span>Árbol visual de ramas y HEAD</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#0284C7] dark:text-[#38BDF8]">
                HEAD → {currentBranch}
              </span>
            </div>

            <div className="overflow-x-auto pb-1">
              <svg
                viewBox={`0 0 ${svgWidth} 200`}
                style={{ minWidth: `${svgWidth}px`, height: '188px' }}
                role="img"
                aria-label="Árbol animado de commits y ramas Git"
              >
                {/* Lane labels */}
                {Object.entries(branchLanes).map(([bName, laneIdx]) => (
                  <g key={bName}>
                    <line
                      x1="18"
                      y1={52 + laneIdx * 68}
                      x2={svgWidth - 18}
                      y2={52 + laneIdx * 68}
                      stroke="#CBD5E1"
                      strokeOpacity={0.35}
                      strokeDasharray="4 4"
                    />
                    <text
                      x="10"
                      y={34 + laneIdx * 68}
                      className="fill-[#7C6CF6] dark:fill-[#A78BFA] text-[13px] font-mono font-bold"
                    >
                      {bName}
                    </text>
                  </g>
                ))}

                {/* Edges */}
                {commits.map((commit) =>
                  commit.parentIds.map((pid) => {
                    const from = commitCoords[pid];
                    const to = commitCoords[commit.id];
                    if (!from || !to) return null;
                    const midX = (from.x + to.x) / 2;
                    const d = `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
                    return (
                      <motion.path
                        key={`${pid}-${commit.id}`}
                        d={d}
                        fill="none"
                        stroke={to.node.lane === 0 ? '#0EA5E9' : '#C084FC'}
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35 }}
                      />
                    );
                  })
                )}

                {/* Commit Nodes */}
                {commits.map((commit) => {
                  const pos = commitCoords[commit.id];
                  const isHead = headCommitId === commit.id;
                  return (
                    <g key={commit.id}>
                      <motion.circle
                        cx={pos.x}
                        cy={pos.y}
                        r={isHead ? 18 : 15}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                        fill={commit.lane === 0 ? '#0EA5E9' : '#C084FC'}
                        stroke={isHead ? '#181432' : '#FFFFFF'}
                        strokeWidth={isHead ? 3.5 : 2}
                      />
                      <text
                        x={pos.x}
                        y={pos.y + 4.5}
                        textAnchor="middle"
                        className="fill-[#0F172A] text-[12.5px] font-mono font-extrabold"
                      >
                        {commit.id.toUpperCase()}
                      </text>
                      <text
                        x={pos.x}
                        y={pos.y + 33}
                        textAnchor="middle"
                        className="fill-[#332D57] dark:fill-[#CBD5E1] text-[12.5px] font-mono"
                      >
                        {commit.message.slice(0, 14)}
                      </text>
                      {isHead && (
                        <g>
                          <rect
                            x={pos.x - 28}
                            y={pos.y - 44}
                            width="56"
                            height="21"
                            rx="7"
                            fill="#181432"
                          />
                          <text
                            x={pos.x}
                            y={pos.y - 29}
                            textAnchor="middle"
                            className="fill-[#38BDF8] text-[12.5px] font-mono font-extrabold"
                          >
                            HEAD
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Virtual Filesystem Live View */}
          <div className="rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-white dark:bg-[#111A2E] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#4A4370] dark:text-[#C5CEEA]">
              <span className="inline-flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-[#7C6CF6] dark:text-[#A78BFA]" />
                Carpeta actual: /{cwd.join('/')}
              </span>
              <span>{currentFolderEntries.length} elementos</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentFolderEntries.map(([name, node]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() =>
                    runCommand(
                      node.type === 'dir'
                        ? `cd ${name}`
                        : shellMode === 'powershell'
                          ? `type ${name}`
                          : `cat ${name}`
                    )
                  }
                  className="px-3 py-1.5 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F5F9FF] dark:bg-[#16213B] font-mono text-xs font-bold text-[#181432] dark:text-[#F8FAFC] hover:border-[#A78BFA]"
                >
                  {node.type === 'dir' ? `📁 ${name}/` : `📄 ${name}`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[#D6E4F5] dark:border-[#233252] flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            playSound('step');
            onOpenModule(labMeta.moduleId);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#7C6CF6] dark:text-[#38BDF8] hover:underline"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Ver explicación ({labMeta.moduleLabel})
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
