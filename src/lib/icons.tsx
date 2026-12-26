import React from 'react';
import {
  AlertTriangle as RawAlertTriangle,
  ArrowDown as RawArrowDown,
  ArrowLeft as RawArrowLeft,
  ArrowLeftRight as RawArrowLeftRight,
  ArrowRight as RawArrowRight,
  ArrowUp as RawArrowUp,
  ArrowUpRight as RawArrowUpRight,
  BookOpen as RawBookOpen,
  Box as RawBox,
  Briefcase as RawBriefcase,
  Bug as RawBug,
  Calculator as RawCalculator,
  Check as RawCheck,
  CheckCircle2 as RawCheckCircle2,
  ChevronDown as RawChevronDown,
  ChevronRight as RawChevronRight,
  ClipboardCheck as RawClipboardCheck,
  Clock as RawClock,
  Code2 as RawCode2,
  Compass as RawCompass,
  Copy as RawCopy,
  Cpu as RawCpu,
  Database as RawDatabase,
  Download as RawDownload,
  ExternalLink as RawExternalLink,
  Eye as RawEye,
  FileText as RawFileText,
  FlaskConical as RawFlaskConical,
  FolderOpen as RawFolderOpen,
  GitBranch as RawGitBranch,
  Globe as RawGlobe,
  GripHorizontal as RawGripHorizontal,
  GripVertical as RawGripVertical,
  HardDrive as RawHardDrive,
  Home as RawHome,
  Languages as RawLanguages,
  Layers as RawLayers,
  LayoutGrid as RawLayoutGrid,
  Lightbulb as RawLightbulb,
  Link2 as RawLink2,
  ListTree as RawListTree,
  Maximize2 as RawMaximize2,
  MessageSquare as RawMessageSquare,
  Minimize2 as RawMinimize2,
  Monitor as RawMonitor,
  Moon as RawMoon,
  NotebookPen as RawNotebookPen,
  PanelLeftClose as RawPanelLeftClose,
  PanelLeftOpen as RawPanelLeftOpen,
  Pause as RawPause,
  Play as RawPlay,
  PlayCircle as RawPlayCircle,
  Plus as RawPlus,
  Power as RawPower,
  RefreshCw as RawRefreshCw,
  RotateCcw as RawRotateCcw,
  Search as RawSearch,
  Send as RawSend,
  Server as RawServer,
  ServerCrash as RawServerCrash,
  ShieldCheck as RawShieldCheck,
  SkipForward as RawSkipForward,
  Smartphone as RawSmartphone,
  Sparkles as RawSparkles,
  Square as RawSquare,
  StickyNote as RawStickyNote,
  Sun as RawSun,
  Terminal as RawTerminal,
  Trash2 as RawTrash2,
  Upload as RawUpload,
  Video as RawVideo,
  Volume2 as RawVolume2,
  VolumeX as RawVolumeX,
  X as RawX,
  XCircle as RawXCircle,
  type LucideProps,
} from 'lucide-react';

export type { LucideProps };

/**
 * Wraps any Lucide icon with True Double-Draw Sticker rendering:
 *  1. Back layer: pure white solid backing + thick smooth rounded white outer border + peel drop shadow
 *  2. Front layer: crisp colored strokes ONLY (fill="none"), keeping the interior always pure white
 */
function makeStickerIcon(
  RawIcon: React.ComponentType<LucideProps>,
  displayName: string
): React.FC<LucideProps> {
  const Wrapped: React.FC<LucideProps> = ({
    className = 'w-4 h-4',
    color,
    strokeWidth = 2.25,
    size,
    style,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
  }) => {
    const hasExplicitPosition = /\b(absolute|fixed|sticky)\b/.test(className);
    const positionClass = hasExplicitPosition ? '' : 'relative';
    const hasSizeClass = /\b(w-|h-|size-)/.test(className);
    const sizeStyle: React.CSSProperties | undefined =
      size !== undefined
        ? { width: size, height: size, ...style }
        : !hasSizeClass
          ? { width: 16, height: 16, ...style }
          : style;

    return (
      <span
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? ariaHidden : (ariaHidden ?? true)}
        data-explicit-color={color ? 'true' : undefined}
        style={sizeStyle}
        className={`icon-sticker sticker-decal-wrap inline-flex items-center justify-center shrink-0 select-none ${positionClass} ${className}`}
      >
        {/* 1. BACK LAYER: Pure white interior + thick smooth rounded white outer contour */}
        <RawIcon
          aria-hidden="true"
          color="#FFFFFF"
          fill="#FFFFFF"
          strokeWidth={8.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="sticker-icon-svg sticker-decal-back w-full h-full pointer-events-none"
        />

        {/* 2. FRONT LAYER: Crisp colored strokes ONLY (interior stays pure white) */}
        <RawIcon
          aria-hidden="true"
          color={color ?? 'currentColor'}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="sticker-icon-svg sticker-decal-front w-full h-full relative z-10 pointer-events-none"
        />
      </span>
    );
  };
  Wrapped.displayName = `Sticker${displayName}`;
  return Wrapped;
}

export const AlertTriangle = makeStickerIcon(RawAlertTriangle, 'AlertTriangle');
export const ArrowDown = makeStickerIcon(RawArrowDown, 'ArrowDown');
export const ArrowLeft = makeStickerIcon(RawArrowLeft, 'ArrowLeft');
export const ArrowLeftRight = makeStickerIcon(RawArrowLeftRight, 'ArrowLeftRight');
export const ArrowRight = makeStickerIcon(RawArrowRight, 'ArrowRight');
export const ArrowUp = makeStickerIcon(RawArrowUp, 'ArrowUp');
export const ArrowUpRight = makeStickerIcon(RawArrowUpRight, 'ArrowUpRight');
export const BookOpen = makeStickerIcon(RawBookOpen, 'BookOpen');
export const Box = makeStickerIcon(RawBox, 'Box');
export const Briefcase = makeStickerIcon(RawBriefcase, 'Briefcase');
export const Bug = makeStickerIcon(RawBug, 'Bug');
export const Calculator = makeStickerIcon(RawCalculator, 'Calculator');
export const Check = makeStickerIcon(RawCheck, 'Check');
export const CheckCircle2 = makeStickerIcon(RawCheckCircle2, 'CheckCircle2');
export const ChevronDown = makeStickerIcon(RawChevronDown, 'ChevronDown');
export const ChevronRight = makeStickerIcon(RawChevronRight, 'ChevronRight');
export const ClipboardCheck = makeStickerIcon(RawClipboardCheck, 'ClipboardCheck');
export const Clock = makeStickerIcon(RawClock, 'Clock');
export const Code2 = makeStickerIcon(RawCode2, 'Code2');
export const Compass = makeStickerIcon(RawCompass, 'Compass');
export const Copy = makeStickerIcon(RawCopy, 'Copy');
export const Cpu = makeStickerIcon(RawCpu, 'Cpu');
export const Database = makeStickerIcon(RawDatabase, 'Database');
export const Download = makeStickerIcon(RawDownload, 'Download');
export const ExternalLink = makeStickerIcon(RawExternalLink, 'ExternalLink');
export const Eye = makeStickerIcon(RawEye, 'Eye');
export const FileText = makeStickerIcon(RawFileText, 'FileText');
export const FlaskConical = makeStickerIcon(RawFlaskConical, 'FlaskConical');
export const FolderOpen = makeStickerIcon(RawFolderOpen, 'FolderOpen');
export const GitBranch = makeStickerIcon(RawGitBranch, 'GitBranch');
export const Globe = makeStickerIcon(RawGlobe, 'Globe');
export const GripHorizontal = makeStickerIcon(RawGripHorizontal, 'GripHorizontal');
export const GripVertical = makeStickerIcon(RawGripVertical, 'GripVertical');
export const HardDrive = makeStickerIcon(RawHardDrive, 'HardDrive');
export const Home = makeStickerIcon(RawHome, 'Home');
export const Languages = makeStickerIcon(RawLanguages, 'Languages');
export const Layers = makeStickerIcon(RawLayers, 'Layers');
export const LayoutGrid = makeStickerIcon(RawLayoutGrid, 'LayoutGrid');
export const Lightbulb = makeStickerIcon(RawLightbulb, 'Lightbulb');
export const Link2 = makeStickerIcon(RawLink2, 'Link2');
export const ListTree = makeStickerIcon(RawListTree, 'ListTree');
export const Maximize2 = makeStickerIcon(RawMaximize2, 'Maximize2');
export const MessageSquare = makeStickerIcon(RawMessageSquare, 'MessageSquare');
export const Minimize2 = makeStickerIcon(RawMinimize2, 'Minimize2');
export const Monitor = makeStickerIcon(RawMonitor, 'Monitor');
export const Moon = makeStickerIcon(RawMoon, 'Moon');
export const NotebookPen = makeStickerIcon(RawNotebookPen, 'NotebookPen');
export const PanelLeftClose = makeStickerIcon(RawPanelLeftClose, 'PanelLeftClose');
export const PanelLeftOpen = makeStickerIcon(RawPanelLeftOpen, 'PanelLeftOpen');
export const Pause = makeStickerIcon(RawPause, 'Pause');
export const Play = makeStickerIcon(RawPlay, 'Play');
export const PlayCircle = makeStickerIcon(RawPlayCircle, 'PlayCircle');
export const Plus = makeStickerIcon(RawPlus, 'Plus');
export const Power = makeStickerIcon(RawPower, 'Power');
export const RefreshCw = makeStickerIcon(RawRefreshCw, 'RefreshCw');
export const RotateCcw = makeStickerIcon(RawRotateCcw, 'RotateCcw');
export const Search = makeStickerIcon(RawSearch, 'Search');
export const Send = makeStickerIcon(RawSend, 'Send');
export const Server = makeStickerIcon(RawServer, 'Server');
export const ServerCrash = makeStickerIcon(RawServerCrash, 'ServerCrash');
export const ShieldCheck = makeStickerIcon(RawShieldCheck, 'ShieldCheck');
export const SkipForward = makeStickerIcon(RawSkipForward, 'SkipForward');
export const Smartphone = makeStickerIcon(RawSmartphone, 'Smartphone');
export const Sparkles = makeStickerIcon(RawSparkles, 'Sparkles');
export const Square = makeStickerIcon(RawSquare, 'Square');
export const StickyNote = makeStickerIcon(RawStickyNote, 'StickyNote');
export const Sun = makeStickerIcon(RawSun, 'Sun');
export const Terminal = makeStickerIcon(RawTerminal, 'Terminal');
export const Trash2 = makeStickerIcon(RawTrash2, 'Trash2');
export const Upload = makeStickerIcon(RawUpload, 'Upload');
export const Video = makeStickerIcon(RawVideo, 'Video');
export const Volume2 = makeStickerIcon(RawVolume2, 'Volume2');
export const VolumeX = makeStickerIcon(RawVolumeX, 'VolumeX');
export const X = makeStickerIcon(RawX, 'X');
export const XCircle = makeStickerIcon(RawXCircle, 'XCircle');
