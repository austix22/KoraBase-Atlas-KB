import React from 'react';
import { EmbeddedSimulatorSpec } from '../types/atlas';
import { SoundKind } from '../lib/sound';
import { LabId } from './labs/labTypes';
import { MemoryXrayLab } from './labs/MemoryXrayLab';
import { SqlVisualLab } from './labs/SqlVisualLab';
import { GitGraphLab } from './labs/GitGraphLab';
import { HttpInspectorLab } from './labs/HttpInspectorLab';
import { NetAppSecLab } from './labs/NetAppSecLab';
import { NetTopologyCliLab } from './labs/NetTopologyCliLab';
import { ProductionOpsBizLab } from './labs/ProductionOpsBizLab';
import { BusinessFinanceLab } from './labs/BusinessFinanceLab';
import { DockerVisualLab } from './labs/DockerVisualLab';
import { WorkplaceScenariosLab } from './labs/WorkplaceScenariosLab';

interface EmbeddedLessonSimulatorProps {
  spec: EmbeddedSimulatorSpec;
  playSound: (kind: SoundKind) => void;
  onOpenLab?: (labId: LabId) => void;
  onMarkLabTried?: (labId: LabId) => void;
}

export const EmbeddedLessonSimulator: React.FC<EmbeddedLessonSimulatorProps> = ({
  spec,
  playSound,
  onOpenLab,
  onMarkLabTried,
}) => {
  if (spec.id === 'rayosx' || spec.id === 'memory-xray') {
    return (
      <MemoryXrayLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('rayosx') : undefined}
      />
    );
  }

  if (spec.id === 'sql' || spec.id === 'sql-visual') {
    return (
      <SqlVisualLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('sql') : undefined}
      />
    );
  }

  if (spec.id === 'gitgraph' || spec.id === 'git-graph') {
    return (
      <GitGraphLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('gitgraph') : undefined}
      />
    );
  }

  if (spec.id === 'http' || spec.id === 'http-inspector') {
    return (
      <HttpInspectorLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('http') : undefined}
      />
    );
  }

  if (spec.id === 'netsec' || spec.id === 'net-appsec') {
    return (
      <NetAppSecLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('netsec') : undefined}
      />
    );
  }

  if (spec.id === 'netcli' || spec.id === 'net-topology-cli') {
    return (
      <NetTopologyCliLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('netcli') : undefined}
      />
    );
  }

  if (spec.id === 'prodops' || spec.id === 'production-ops-biz') {
    return (
      <ProductionOpsBizLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('prodops') : undefined}
      />
    );
  }

  if (spec.id === 'bizfin' || spec.id === 'business-finance') {
    return (
      <BusinessFinanceLab
        embedded
        initialPreset={spec.preset}
        caption={spec.caption}
        playSound={playSound}
        onMarkTried={onMarkLabTried}
        onOpenFullSimulator={onOpenLab ? () => onOpenLab('bizfin') : undefined}
      />
    );
  }

  if (spec.id === 'docker') {
    return (
      <DockerVisualLab
        playSound={playSound}
        onOpenModule={() => {}}
        onMarkTried={onMarkLabTried ?? (() => {})}
      />
    );
  }

  if (spec.id === 'laboral') {
    return (
      <WorkplaceScenariosLab
        playSound={playSound}
        onOpenModule={() => {}}
        onMarkTried={onMarkLabTried ?? (() => {})}
      />
    );
  }

  return null;
};
