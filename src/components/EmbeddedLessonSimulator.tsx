import React, { Suspense, lazy } from 'react';
import { EmbeddedSimulatorSpec } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LabId } from './labs/labTypes';

const MemoryXrayLab = lazy(() =>
  import('./labs/MemoryXrayLab').then((m) => ({ default: m.MemoryXrayLab }))
);
const SqlVisualLab = lazy(() =>
  import('./labs/SqlVisualLab').then((m) => ({ default: m.SqlVisualLab }))
);
const GitGraphLab = lazy(() =>
  import('./labs/GitGraphLab').then((m) => ({ default: m.GitGraphLab }))
);
const HttpInspectorLab = lazy(() =>
  import('./labs/HttpInspectorLab').then((m) => ({ default: m.HttpInspectorLab }))
);
const NetAppSecLab = lazy(() =>
  import('./labs/NetAppSecLab').then((m) => ({ default: m.NetAppSecLab }))
);
const NetTopologyCliLab = lazy(() =>
  import('./labs/NetTopologyCliLab').then((m) => ({ default: m.NetTopologyCliLab }))
);
const ProductionOpsBizLab = lazy(() =>
  import('./labs/ProductionOpsBizLab').then((m) => ({ default: m.ProductionOpsBizLab }))
);
const BusinessFinanceLab = lazy(() =>
  import('./labs/BusinessFinanceLab').then((m) => ({ default: m.BusinessFinanceLab }))
);
const DockerVisualLab = lazy(() =>
  import('./labs/DockerVisualLab').then((m) => ({ default: m.DockerVisualLab }))
);
const WorkplaceScenariosLab = lazy(() =>
  import('./labs/WorkplaceScenariosLab').then((m) => ({ default: m.WorkplaceScenariosLab }))
);

interface EmbeddedLessonSimulatorProps {
  spec: EmbeddedSimulatorSpec;
  playSound: (kind: SoundKind) => void;
  onOpenLab?: (labId: LabId) => void;
  onMarkLabTried?: (labId: LabId) => void;
}

const EmbeddedFallback = (
  <div className="surface-tactile rounded-2xl p-6 text-center text-xs font-bold text-[#475569] dark:text-[#CBD5E1] animate-pulse">
    Cargando laboratorio embebido...
  </div>
);

export const EmbeddedLessonSimulator: React.FC<EmbeddedLessonSimulatorProps> = ({
  spec,
  playSound,
  onOpenLab,
  onMarkLabTried,
}) => {
  let content: React.ReactNode = null;

  if (spec.id === 'rayosx' || spec.id === 'memory-xray') {
    content = (
      <MemoryXrayLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('rayosx') : undefined}
      />
    );
  } else if (spec.id === 'sql' || spec.id === 'sql-visual') {
    content = (
      <SqlVisualLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('sql') : undefined}
      />
    );
  } else if (spec.id === 'gitgraph' || spec.id === 'git-graph') {
    content = (
      <GitGraphLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('gitgraph') : undefined}
      />
    );
  } else if (spec.id === 'http' || spec.id === 'http-inspector') {
    content = (
      <HttpInspectorLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('http') : undefined}
      />
    );
  } else if (spec.id === 'netsec' || spec.id === 'net-appsec') {
    content = (
      <NetAppSecLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('netsec') : undefined}
      />
    );
  } else if (spec.id === 'netcli' || spec.id === 'net-topology-cli') {
    content = (
      <NetTopologyCliLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('netcli') : undefined}
      />
    );
  } else if (spec.id === 'prodops' || spec.id === 'production-ops-biz') {
    content = (
      <ProductionOpsBizLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('prodops') : undefined}
      />
    );
  } else if (spec.id === 'bizfin' || spec.id === 'business-finance') {
    content = (
      <BusinessFinanceLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('bizfin') : undefined}
      />
    );
  } else if (spec.id === 'docker') {
    content = (
      <DockerVisualLab
        playSound={playSound}
        onOpenModule={() => {}}
        onMarkTried={onMarkLabTried ?? (() => {})}
      />
    );
  } else if (spec.id === 'laboral') {
    content = (
      <WorkplaceScenariosLab
        playSound={playSound}
        onOpenModule={() => {}}
        onMarkTried={onMarkLabTried ?? (() => {})}
      />
    );
  }

  if (!content) return null;
  return <Suspense fallback={EmbeddedFallback}>{content}</Suspense>;
};
