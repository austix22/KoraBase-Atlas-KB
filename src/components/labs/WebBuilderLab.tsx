import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  LayoutGrid,
  Monitor,
  RotateCcw,
  Smartphone,
} from '../../lib/icons';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

type WebSubTab = 'editor' | 'layout';
type CodeTab = 'html' | 'css' | 'js';

interface WebTemplate {
  id: string;
  label: string;
  html: string;
  css: string;
  js: string;
}

const WEB_TEMPLATES: WebTemplate[] = [
  {
    id: 'perfil',
    label: 'Tarjeta de perfil',
    html: `<div class="card">
  <div class="avatar">AL</div>
  <h2>Ana López</h2>
  <p>Frontend Developer · React & CSS</p>
  <button id="followBtn">Seguir perfil</button>
</div>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #f5f3ff;
}
.card {
  width: 260px;
  padding: 24px;
  border-radius: 20px;
  background: white;
  border: 1px solid #D6E4F5;
  text-align: center;
  box-shadow: 0 12px 30px -14px rgba(99, 102, 241, 0.35);
}
.avatar {
  width: 56px;
  height: 56px;
  margin: 0 auto 12px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-weight: 800;
  color: #181432;
  background: linear-gradient(135deg, #A78BFA, #38BDF8);
}
h2 { margin: 0; font-size: 18px; color: #181432; }
p { margin: 6px 0 16px; font-size: 14px; color: #475569; }
button {
  width: 100%;
  padding: 10px;
  border: 0;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  background: #181432;
  color: white;
}
button.active {
  background: #10b981;
}`,
    js: `const btn = document.getElementById('followBtn');
btn.addEventListener('click', () => {
  const following = btn.classList.toggle('active');
  btn.textContent = following ? 'Siguiendo ✓' : 'Seguir perfil';
});`,
  },
  {
    id: 'boton',
    label: 'Botón interactivo',
    html: `<div class="stage">
  <button id="magicBtn">Haz clic aquí</button>
  <p id="status">Estado: esperando clic...</p>
</div>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}
.stage { text-align: center; }
button {
  padding: 14px 28px;
  border-radius: 16px;
  border: 0;
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
  background: linear-gradient(120deg, #c084fc, #0EA5E9);
  cursor: pointer;
  transition: transform 0.15s ease;
}
button:active { transform: scale(0.95); }
p { margin-top: 14px; font-size: 14px; color: #94a3b8; }`,
    js: `let clics = 0;
const btn = document.getElementById('magicBtn');
const status = document.getElementById('status');
btn.addEventListener('click', () => {
  clics++;
  status.textContent = 'Pulsado ' + clics + (clics === 1 ? ' vez' : ' veces');
});`,
  },
  {
    id: 'contador',
    label: 'Contador',
    html: `<main class="box">
  <span class="label">Contador en vivo</span>
  <div id="num" class="value">0</div>
  <div class="row">
    <button id="minus">−1</button>
    <button id="reset">0</button>
    <button id="plus">+1</button>
  </div>
</main>`,
    css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
}
.box {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 24px 32px;
  text-align: center;
}
.label { font-size: 14px; font-weight: 700; color: #6366f1; }
.value { font-size: 46px; font-weight: 800; margin: 10px 0 18px; color: #0f172a; }
.row { display: flex; gap: 8px; }
button {
  padding: 10px 18px;
  border-radius: 12px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  font-weight: 800;
  cursor: pointer;
}
#plus { background: #0EA5E9; border-color: #0EA5E9; color: #0f172a; }`,
    js: `let count = 0;
const num = document.getElementById('num');
const render = () => { num.textContent = count; };
document.getElementById('plus').onclick = () => { count++; render(); };
document.getElementById('minus').onclick = () => { count--; render(); };
document.getElementById('reset').onclick = () => { count = 0; render(); };`,
  },
  {
    id: 'navbar',
    label: 'Navbar responsive',
    html: `<header class="nav">
  <div class="brand">KoraApp</div>
  <nav class="links">
    <a href="#" class="active">Inicio</a>
    <a href="#">Cursos</a>
    <a href="#">Precios</a>
  </nav>
</header>
<section class="hero">
  <h1>Diseño adaptable con Flexbox</h1>
  <p>Prueba cambiar la vista arriba entre Escritorio y Móvil.</p>
</section>`,
    css: `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f5f7fb;
  color: #181432;
}
.nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  background: white;
  border-bottom: 1px solid #e2e8f0;
}
.brand { font-weight: 800; color: #7C6CF6; }
.links { display: flex; gap: 12px; }
.links a {
  text-decoration: none;
  font-size: 14px;
  font-weight: 700;
  color: #475569;
  padding: 6px 10px;
  border-radius: 8px;
}
.links a.active { background: #ede9fe; color: #4c1d95; }
.hero { padding: 28px 20px; }
h1 { margin: 0 0 8px; font-size: 20px; }
p { margin: 0; font-size: 14px; color: #475569; }`,
    js: `document.querySelectorAll('.links a').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.links a').forEach((a) => a.classList.remove('active'));
    link.classList.add('active');
  });
});`,
  },
];

export const WebBuilderLab: React.FC<LabCommonProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
}) => {
  const labMeta = LAB_BY_ID.web;
  const [subTab, setSubTab] = useState<WebSubTab>('editor');

  // Editor state
  const [templateId, setTemplateId] = useState<string>('perfil');
  const [codeTab, setCodeTab] = useState<CodeTab>('html');
  const [html, setHtml] = useState<string>(WEB_TEMPLATES[0].html);
  const [css, setCss] = useState<string>(WEB_TEMPLATES[0].css);
  const [js, setJs] = useState<string>(WEB_TEMPLATES[0].js);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  // Flexbox / Grid Playground state
  const [displayMode, setDisplayMode] = useState<'flex' | 'grid'>('flex');
  const [flexDir, setFlexDir] = useState<'row' | 'column'>('row');
  const [justify, setJustify] = useState<'flex-start' | 'center' | 'space-between' | 'space-evenly'>('space-between');
  const [align, setAlign] = useState<'flex-start' | 'center' | 'flex-end' | 'stretch'>('center');
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);
  const [gapPx, setGapPx] = useState<number>(12);
  const [boxCount, setBoxCount] = useState<number>(5);
  const [copiedCss, setCopiedCss] = useState<boolean>(false);

  const srcDoc = useMemo(() => {
    const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
    return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<style>${css}</style>
</head>
<body>
${html}
<script>
try {
${safeJs}
} catch (err) {
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;bottom:8px;left:8px;right:8px;margin:0;padding:8px 10px;border-radius:10px;background:#fef2f2;color:#b91c1c;font:12px monospace;border:1px solid #fecaca;';
  box.textContent = 'Error JS: ' + (err && err.message ? err.message : err);
  document.body.appendChild(box);
}
</script>
</body>
</html>`;
  }, [html, css, js]);

  const generatedLayoutCss = useMemo(() => {
    if (displayMode === 'flex') {
      return `.contenedor {
  display: flex;
  flex-direction: ${flexDir};
  justify-content: ${justify};
  align-items: ${align};
  flex-wrap: wrap;
  gap: ${gapPx}px;
}`;
    }
    return `.contenedor {
  display: grid;
  grid-template-columns: repeat(${gridCols}, minmax(0, 1fr));
  align-items: ${align};
  gap: ${gapPx}px;
}`;
  }, [displayMode, flexDir, justify, align, gridCols, gapPx]);

  const handleLoadTemplate = (tpl: WebTemplate) => {
    playSound('click');
    onMarkTried('web');
    setTemplateId(tpl.id);
    setHtml(tpl.html);
    setCss(tpl.css);
    setJs(tpl.js);
  };

  const handleCopyLayoutCss = () => {
    navigator.clipboard?.writeText(generatedLayoutCss).catch(() => {});
    playSound('copy');
    onMarkTried('web');
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1600);
  };

  return (
    <div className="atlas-card rounded-3xl p-5 sm:p-7 space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#181432] dark:text-[#F8FAFC]">
            {labMeta.title}
          </h2>
          <p className="text-sm sm:text-[15px] text-[#4A4370] dark:text-[#C5CEEA]">
            Escribe código web real en un entorno aislado o diseña layouts CSS viendo las cajas reacomodarse al instante.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#F6F2FF] dark:bg-[#18132C] border border-[#D6E4F5] dark:border-[#233252] self-start lg:self-auto">
          {[
            { id: 'editor' as const, label: 'Editor HTML/CSS/JS', icon: Code2 },
            { id: 'layout' as const, label: 'Flexbox / Grid', icon: LayoutGrid },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playSound('toggle');
                  onMarkTried('web');
                  setSubTab(tab.id);
                }}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#181432]'
                    : 'text-[#3F3868] dark:text-[#C5CEEA] hover:text-[#181432] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="webLabSubTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="atlas-pastel-active absolute inset-0 rounded-xl"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'editor' ? (
        <div className="space-y-4">
          {/* Templates + Viewport switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {WEB_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleLoadTemplate(tpl)}
                  className={`px-3.5 py-1.5 rounded-xl border text-sm font-bold transition-all whitespace-nowrap ${
                    templateId === tpl.id
                      ? 'atlas-pastel-active'
                      : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4] hover:border-[#A78BFA]'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setViewport('desktop');
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                  viewport === 'desktop'
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#4A4370] dark:text-[#C5CEEA]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Escritorio
              </button>
              <button
                type="button"
                onClick={() => {
                  playSound('toggle');
                  setViewport('mobile');
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                  viewport === 'mobile'
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#4A4370] dark:text-[#C5CEEA]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Móvil
              </button>
              <button
                type="button"
                title="Restaurar plantilla"
                onClick={() => {
                  const found = WEB_TEMPLATES.find((t) => t.id === templateId) || WEB_TEMPLATES[0];
                  handleLoadTemplate(found);
                }}
                className="p-2 rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#4A4370] dark:text-[#C5CEEA] hover:border-[#A78BFA]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Left: HTML/CSS/JS Editor | Right: Sandboxed Live Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 rounded-2xl border border-[#3B3062] bg-[#0B1120] overflow-hidden flex flex-col">
              <div className="px-3 py-2 border-b border-[#1E2949] flex items-center gap-1.5">
                {(['html', 'css', 'js'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setCodeTab(t);
                    }}
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold uppercase transition-colors ${
                      codeTab === t
                        ? 'bg-gradient-to-r from-[#A78BFA] to-[#38BDF8] text-[#0F172A]'
                        : 'text-[#A9B6DB] hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <textarea
                value={codeTab === 'html' ? html : codeTab === 'css' ? css : js}
                onChange={(e) => {
                  onMarkTried('web');
                  if (codeTab === 'html') setHtml(e.target.value);
                  else if (codeTab === 'css') setCss(e.target.value);
                  else setJs(e.target.value);
                }}
                spellCheck={false}
                rows={14}
                aria-label={`Editor de ${codeTab.toUpperCase()}`}
                className="flex-1 w-full p-4 bg-[#0B1120] font-mono text-[13px] leading-6 text-[#F8FAFC] focus:outline-none resize-none"
              />
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F4F1FC] dark:bg-[#0D1528] p-3 flex flex-col items-center justify-center min-h-[340px]">
              <div className="w-full flex items-center justify-between text-xs font-mono text-[#4A4370] dark:text-[#A9B6DB] px-1 pb-2">
                <span>Vista previa en vivo (iframe seguro)</span>
                <span>{viewport === 'desktop' ? '100%' : '320px'}</span>
              </div>
              <motion.div
                layout
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className={`bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-xs h-[310px] ${
                  viewport === 'mobile' ? 'w-[320px] max-w-full' : 'w-full'
                }`}
              >
                <iframe
                  title="Vista previa en vivo HTML CSS JS"
                  sandbox="allow-scripts"
                  srcDoc={srcDoc}
                  className="w-full h-full border-0"
                />
              </motion.div>
            </div>
          </div>
        </div>
      ) : (
        /* Sub-tab 2: Visual Flexbox / Grid Playground */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Controls */}
          <div className="lg:col-span-5 rounded-2xl border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#18132C] p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                Modo de diseño (`display`)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['flex', 'grid'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      playSound('toggle');
                      onMarkTried('web');
                      setDisplayMode(m);
                    }}
                    className={`py-2 rounded-xl border font-mono text-sm font-bold transition-all ${
                      displayMode === m
                        ? 'atlas-pastel-active'
                        : 'border-[#DDD2FA] dark:border-[#39426C] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
                    }`}
                  >
                    display: {m}
                  </button>
                ))}
              </div>
            </div>

            {displayMode === 'flex' ? (
              <>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                    flex-direction
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['row', 'column'] as const).map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setFlexDir(dir);
                        }}
                        className={`py-1.5 rounded-xl border font-mono text-xs font-bold ${
                          flexDir === dir
                            ? 'atlas-pastel-active'
                            : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                    justify-content (eje principal)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['flex-start', 'center', 'space-between', 'space-evenly'] as const).map(
                      (j) => (
                        <button
                          key={j}
                          type="button"
                          onClick={() => {
                            playSound('click');
                            setJustify(j);
                          }}
                          className={`py-1.5 px-2 rounded-xl border font-mono text-xs font-bold ${
                            justify === j
                              ? 'atlas-pastel-active'
                              : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
                          }`}
                        >
                          {j}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                  Columnas (`grid-template-columns`)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {([2, 3, 4] as const).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => {
                        playSound('click');
                        setGridCols(cols);
                      }}
                      className={`py-1.5 rounded-xl border font-mono text-xs font-bold ${
                        gridCols === cols
                          ? 'atlas-pastel-active'
                          : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
                      }`}
                    >
                      {cols} cols
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                align-items (eje cruzado)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['flex-start', 'center', 'flex-end', 'stretch'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => {
                      playSound('click');
                      setAlign(a);
                    }}
                    className={`py-1.5 px-2 rounded-xl border font-mono text-xs font-bold ${
                      align === a
                        ? 'atlas-pastel-active'
                        : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#332D57] dark:text-[#D5DDF4]'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="space-y-1">
                <span className="flex justify-between text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                  <span>gap</span>
                  <span className="font-mono">{gapPx}px</span>
                </span>
                <input
                  type="range"
                  min={4}
                  max={28}
                  step={4}
                  value={gapPx}
                  onChange={(e) => setGapPx(Number(e.target.value))}
                  className="w-full accent-[#A78BFA]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between text-xs font-bold text-[#4A4370] dark:text-[#C5CEEA]">
                  <span>Cajas</span>
                  <span className="font-mono">{boxCount}</span>
                </span>
                <input
                  type="range"
                  min={3}
                  max={8}
                  step={1}
                  value={boxCount}
                  onChange={(e) => setBoxCount(Number(e.target.value))}
                  className="w-full accent-[#0EA5E9]"
                />
              </label>
            </div>
          </div>

          {/* Live Animated Container + Copyable CSS */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className="rounded-2xl border-2 border-dashed border-[#C4B5FD] dark:border-[#3A4370] bg-[#F9F6FF] dark:bg-[#0B1120] p-4 min-h-[240px]"
              style={{
                display: displayMode,
                flexDirection: displayMode === 'flex' ? flexDir : undefined,
                justifyContent: displayMode === 'flex' ? justify : undefined,
                alignItems: align,
                flexWrap: displayMode === 'flex' ? 'wrap' : undefined,
                gridTemplateColumns:
                  displayMode === 'grid' ? `repeat(${gridCols}, minmax(0, 1fr))` : undefined,
                gap: `${gapPx}px`,
              }}
            >
              {Array.from({ length: boxCount }).map((_, idx) => (
                <motion.div
                  key={idx}
                  layout
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className={`rounded-xl px-4 py-3 font-mono text-sm font-extrabold flex items-center justify-center shadow-xs ${
                    idx % 2 === 0
                      ? 'bg-gradient-to-br from-[#E6D3FF] to-[#D6BCFA] text-[#181432]'
                      : 'bg-gradient-to-br from-[#E0F2FE] to-[#38BDF8] text-[#181432]'
                  }`}
                  style={{
                    minWidth: displayMode === 'flex' ? '72px' : undefined,
                    minHeight: align === 'stretch' ? '56px' : idx % 3 === 1 ? '64px' : '46px',
                  }}
                >
                  #{idx + 1}
                </motion.div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#3B3062] bg-[#0B1120] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-[#38BDF8]">
                  CSS exacto generado
                </span>
                <button
                  type="button"
                  onClick={handleCopyLayoutCss}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#172244] text-xs font-mono font-bold text-[#E2E8F0] hover:bg-[#23315C] transition-colors"
                >
                  {copiedCss ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#9EE6CA]" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar CSS
                    </>
                  )}
                </button>
              </div>
              <pre className="font-mono text-xs leading-6 text-[#F8FAFC] overflow-x-auto">
                {generatedLayoutCss}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Module link */}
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
