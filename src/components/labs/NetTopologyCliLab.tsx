import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Globe,
  Layers,
  Network,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { LAB_BY_ID, LabCommonProps } from './labTypes';

export interface NetTopologyCliLabProps extends Partial<LabCommonProps> {
  embedded?: boolean;
  initialPreset?: string;
  caption?: string;
  onOpenFullSimulator?: () => void;
}

type NetTab = 'cli' | 'cidr' | 'tunnel';

interface NetState {
  g00Up: boolean;
  interVlanEnabled: boolean;
  greTunnelUp: boolean;
  staticRouteAdded: boolean;
  ospfEnabled: boolean;
  hsrpEnabled: boolean;
  aclBlocksTelnet: boolean;
  lastPingPath: string[];
  lastPingOk: boolean | null;
}

const INITIAL_NET_STATE: NetState = {
  g00Up: false,
  interVlanEnabled: false,
  greTunnelUp: false,
  staticRouteAdded: false,
  ospfEnabled: false,
  hsrpEnabled: false,
  aclBlocksTelnet: false,
  lastPingPath: [],
  lastPingOk: null,
};

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    num = ((num << 8) | n) >>> 0;
  }
  return num;
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function intToBinaryOctets(num: number): string {
  return [
    ((num >>> 24) & 255).toString(2).padStart(8, '0'),
    ((num >>> 16) & 255).toString(2).padStart(8, '0'),
    ((num >>> 8) & 255).toString(2).padStart(8, '0'),
    (num & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

function computeCidr(ipStr: string, prefix: number) {
  const ipInt = ipToInt(ipStr) ?? ipToInt('192.168.10.25')!;
  const safePrefix = Math.max(8, Math.min(30, prefix));
  const mask = safePrefix === 0 ? 0 : (0xffffffff << (32 - safePrefix)) >>> 0;
  const wildcard = (~mask) >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const firstHost = (network + 1) >>> 0;
  const lastHost = (broadcast - 1) >>> 0;
  const usableHosts = Math.max(0, Math.pow(2, 32 - safePrefix) - 2);
  return {
    ip: intToIp(ipInt),
    prefix: safePrefix,
    mask: intToIp(mask),
    maskBin: intToBinaryOctets(mask),
    wildcard: intToIp(wildcard),
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    firstHost: intToIp(firstHost),
    lastHost: intToIp(lastHost),
    usableHosts,
  };
}

const CIDR_CHALLENGES = [
  {
    id: 'c1',
    prompt: 'Tu oficina de Ventas necesita exactamente 50 equipos en su VLAN. ¿Qué prefijo CIDR mínimo alcanza sin desperdiciar IPs?',
    options: ['/27 (30 hosts)', '/26 (62 hosts)', '/25 (126 hosts)'],
    correctIdx: 1,
    explanation: '/26 ofrece 2^6 - 2 = 62 hosts útiles (cubre los 50 equipos con margen); /27 solo da 30.',
  },
  {
    id: 'c2',
    prompt: 'Para un enlace punto a punto entre Router-HQ y Router-Sucursal (solo 2 IPs útiles, por ejemplo un Túnel GRE), ¿qué máscara es estándar?',
    options: ['/30 (2 hosts)', '/28 (14 hosts)', '/24 (254 hosts)'],
    correctIdx: 0,
    explanation: 'Una subred /30 (255.255.255.252) entrega exactamente 2 IPs útiles (ej. 10.255.0.1 y 10.255.0.2), ideal para enlaces router-a-router y túneles GRE.',
  },
];

export const NetTopologyCliLab: React.FC<NetTopologyCliLabProps> = ({
  playSound,
  onOpenModule,
  onMarkTried,
  embedded = false,
  initialPreset,
  caption,
  onOpenFullSimulator,
}) => {
  const labMeta = LAB_BY_ID.netcli;
  const [tab, setTab] = useState<NetTab>(
    initialPreset === 'cidr' ? 'cidr' : initialPreset === 'tunnel' ? 'tunnel' : 'cli'
  );

  // Tab 1: Topology + CLI state
  const [net, setNet] = useState<NetState>(INITIAL_NET_STATE);
  const [cliInput, setCliInput] = useState('');
  const [cliLogs, setCliLogs] = useState<string[]>([
    'KoraBase IOS Simulator v2.0 — Conectado a Router-HQ (R1)',
    'Escribe `help` para ver comandos disponibles o usa los botones guiados.',
    'Aviso: GigabitEthernet0/0 está administratively down y Tunnel0 está down.',
  ]);
  const [missionsDone, setMissionsDone] = useState<Record<string, boolean>>({});

  // Tab 2: CIDR Calculator + Quiz
  const [cidrIp, setCidrIp] = useState('192.168.10.25');
  const [cidrPrefix, setCidrPrefix] = useState(26);
  const [cidrAnswers, setCidrAnswers] = useState<Record<string, number>>({});
  const cidrInfo = useMemo(() => computeCidr(cidrIp, cidrPrefix), [cidrIp, cidrPrefix]);

  // Tab 3: GRE / 802.1Q Encapsulation Viewer
  const [encapVlan, setEncapVlan] = useState(true);
  const [encapGre, setEncapGre] = useState(true);
  const [encapIpsec, setEncapIpsec] = useState(false);

  const totalHeaderBytes =
    14 + (encapVlan ? 4 : 0) + 20 + (encapGre ? 24 : 0) + (encapIpsec ? 56 : 0);
  const effectiveMtu = 1500 - (encapGre ? 24 : 0) - (encapIpsec ? 56 : 0);

  const appendLogs = (lines: string[]) => {
    setCliLogs((prev) => [...prev.slice(-18), ...lines]);
  };

  const runCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;
    onMarkTried?.('netcli');
    setCliInput('');

    if (cmd === 'help' || cmd === '?') {
      playSound?.('click');
      appendLogs([
        'R1# help',
        '  show ip interface brief     -> Ver estado de interfaces y Tunnel0',
        '  show vlan brief             -> Ver VLAN 10 (Ventas) y VLAN 20 (TI)',
        '  show ip route               -> Ver tabla de enrutamiento de R1',
        '  no shutdown g0/0            -> Encender interfaz hacia Switch-HQ',
        '  intervlan enable            -> Activar subinterfaces 802.1Q (.10 y .20)',
        '  tunnel gre up               -> Levantar interfaz Tunnel0 (GRE hacia R2)',
        '  ip route 192.168.50.0 255.255.255.0 10.255.0.2 -> Ruta hacia Sucursal B',
        '  router ospf 1               -> Activar OSPFv2 Área 0 (vecindad con R2 vía GRE)',
        '  show ip ospf neighbor       -> Ver vecinos OSPF en estado FULL',
        '  standby 10                  -> Activar HSRP (gateway redundante Active/Standby)',
        '  show etherchannel summary   -> Ver Port-channel1 LACP entre Switches',
        '  ping 192.168.20.10          -> Probar conectividad Inter-VLAN (PC-TI)',
        '  ping 192.168.50.10          -> Probar conectividad a Servidor-B vía GRE',
      ]);
      return;
    }

    if (cmd === 'show ip interface brief' || cmd === 'sh ip int br') {
      playSound?.('click');
      appendLogs([
        `R1# ${rawCmd}`,
        'Interface            IP-Address       Status                 Protocol',
        `GigabitEthernet0/0   192.168.10.1     ${net.g00Up ? 'up                    up' : 'administratively down down'}`,
        `GigabitEthernet0/0.20 192.168.20.1    ${net.g00Up && net.interVlanEnabled ? 'up                    up' : 'down                  down'}`,
        'GigabitEthernet0/1   203.0.113.1      up                    up (WAN)',
        `Tunnel0 (GRE)        10.255.0.1/30    ${net.greTunnelUp ? 'up                    up' : 'down                  down'}`,
      ]);
      return;
    }

    if (cmd === 'show vlan brief' || cmd === 'sh vlan br') {
      playSound?.('click');
      appendLogs([
        `SW1# ${rawCmd}`,
        'VLAN  Name       Status    Ports',
        '10    Ventas     active    Fa0/1 (PC-Ventas), Gi0/1 (Trunk 802.1Q)',
        '20    TI         active    Fa0/2 (PC-TI), Gi0/1 (Trunk 802.1Q)',
      ]);
      return;
    }

    if (cmd === 'show ip route' || cmd === 'sh ip route') {
      playSound?.('click');
      const routes = [
        `R1# ${rawCmd}`,
        net.g00Up
          ? 'C  192.168.10.0/24 is directly connected, GigabitEthernet0/0.10'
          : '   (192.168.10.0/24 inactiva: GigabitEthernet0/0 está down)',
        net.g00Up && net.interVlanEnabled
          ? 'C  192.168.20.0/24 is directly connected, GigabitEthernet0/0.20'
          : '   (192.168.20.0/24 sin subinterfaz Inter-VLAN)',
        'C  203.0.113.0/30 is directly connected, GigabitEthernet0/1 (Internet)',
        net.greTunnelUp
          ? 'C  10.255.0.0/30 is directly connected, Tunnel0 (GRE -> 198.51.100.2)'
          : '   (Tunnel0 GRE está down)',
        net.staticRouteAdded
          ? 'S  192.168.50.0/24 [1/0] via 10.255.0.2, Tunnel0'
          : '   (Sin ruta hacia 192.168.50.0/24 — Sucursal B inalcanzable)',
      ];
      appendLogs(routes);
      return;
    }

    if (cmd.includes('no shut') && cmd.includes('g0/0')) {
      playSound?.('success');
      setNet((prev) => ({ ...prev, g00Up: true }));
      setMissionsDone((m) => ({ ...m, m1: true }));
      appendLogs([
        `R1(config-if)# ${rawCmd}`,
        '%LINK-3-UPDOWN: Interface GigabitEthernet0/0 changed state to up.',
        '✓ Misión 1 completada: enlace Router-HQ ↔ Switch-HQ activo.',
      ]);
      return;
    }

    if (cmd.includes('intervlan') || cmd.includes('encapsulation dot1q')) {
      playSound?.('success');
      setNet((prev) => ({ ...prev, interVlanEnabled: true }));
      appendLogs([
        `R1(config-subif)# ${rawCmd}`,
        'Subinterfaces g0/0.10 (VLAN 10) y g0/0.20 (VLAN 20) configuradas con encapsulation dot1Q.',
      ]);
      return;
    }

    if (cmd.includes('tunnel gre up') || cmd.includes('tunnel mode gre')) {
      playSound?.('success');
      setNet((prev) => ({ ...prev, greTunnelUp: true }));
      appendLogs([
        `R1(config-if)# ${rawCmd}`,
        'interface Tunnel0 -> ip address 10.255.0.1 255.255.255.252',
        'tunnel source 203.0.113.1 | tunnel destination 198.51.100.2 | tunnel mode gre ip',
        '%LINEPROTO-5-UPDOWN: Line protocol on Interface Tunnel0 changed state to up.',
      ]);
      return;
    }

    if (cmd.includes('tunnel gre down')) {
      playSound?.('click');
      setNet((prev) => ({ ...prev, greTunnelUp: false }));
      appendLogs([`R1(config-if)# ${rawCmd}`, 'Interface Tunnel0 changed state to down.']);
      return;
    }

    if (cmd.startsWith('ip route 192.168.50.0')) {
      playSound?.('success');
      setNet((prev) => ({ ...prev, staticRouteAdded: true }));
      appendLogs([
        `R1(config)# ${rawCmd}`,
        'Ruta estática instalada: 192.168.50.0/24 via 10.255.0.2 (Tunnel0).',
      ]);
      return;
    }

    if (cmd.startsWith('router ospf')) {
      playSound?.('success');
      setNet((prev) => ({ ...prev, ospfEnabled: true, staticRouteAdded: true }));
      appendLogs([
        `R1(config-router)# ${rawCmd}`,
        'router-id 1.1.1.1 | network 10.255.0.0 0.0.0.3 area 0 | passive-interface g0/0.10',
        net.greTunnelUp
          ? '%OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on Tunnel0 from LOADING to FULL, Loading Done.'
          : 'OSPF activo en Área 0. Levanta Tunnel0 (`tunnel gre up`) para formar vecindad con R2.',
      ]);
      return;
    }

    if (cmd === 'show ip ospf neighbor' || cmd === 'sh ip ospf nei') {
      playSound?.('click');
      appendLogs(
        net.ospfEnabled && net.greTunnelUp
          ? [
              `R1# ${rawCmd}`,
              'Neighbor ID   Pri   State        Dead Time   Address      Interface',
              '2.2.2.2         0   FULL/  -     00:00:34    10.255.0.2   Tunnel0',
            ]
          : [
              `R1# ${rawCmd}`,
              '(Sin vecinos OSPF todavía: ejecuta `tunnel gre up` y `router ospf 1`)',
            ]
      );
      return;
    }

    if (cmd.startsWith('standby 10')) {
      playSound?.('success');
      setNet((prev) => ({ ...prev, hsrpEnabled: true }));
      appendLogs([
        `R1(config-if)# ${rawCmd}`,
        'HSRP Grupo 10 activo: Virtual IP 192.168.10.1 | R1=Active (Pri 110, Preempt) | R1-Backup=Standby (Pri 100).',
      ]);
      return;
    }

    if (cmd.startsWith('show etherchannel') || cmd === 'sh eth sum') {
      playSound?.('click');
      appendLogs([
        `SW1# ${rawCmd}`,
        'Group  Port-channel  Protocol    Ports',
        '1      Po1(SU)       LACP        Gi0/2(P)  Gi0/3(P)   [2 Gbps agregados sin bloqueo STP]',
      ]);
      return;
    }

    if (cmd === 'ping 192.168.20.10') {
      if (!net.g00Up) {
        playSound?.('error');
        setNet((prev) => ({
          ...prev,
          lastPingPath: ['PC-Ventas', 'SW1'],
          lastPingOk: false,
        }));
        appendLogs([
          'PC-Ventas> ping 192.168.20.10',
          'Request timed out — Fallo en salto 2: GigabitEthernet0/0 en R1 está down.',
        ]);
        return;
      }
      if (!net.interVlanEnabled) {
        playSound?.('error');
        setNet((prev) => ({
          ...prev,
          lastPingPath: ['PC-Ventas', 'SW1', 'R1'],
          lastPingOk: false,
        }));
        appendLogs([
          'PC-Ventas> ping 192.168.20.10',
          'Destination host unreachable — R1 no tiene enrutamiento Inter-VLAN 802.1Q activo (`intervlan enable`).',
        ]);
        return;
      }
      playSound?.('success');
      setNet((prev) => ({
        ...prev,
        lastPingPath: ['PC-Ventas', 'SW1', 'R1', 'SW1', 'PC-TI'],
        lastPingOk: true,
      }));
      setMissionsDone((m) => ({ ...m, m2: true }));
      appendLogs([
        'PC-Ventas> ping 192.168.20.10',
        'Reply from 192.168.20.10: bytes=32 time=2ms TTL=127 (vía Router-on-a-Stick 802.1Q)',
        '✓ Misión 2 completada: comunicación Inter-VLAN 10 ↔ VLAN 20 verificada.',
      ]);
      return;
    }

    if (cmd === 'ping 192.168.50.10') {
      if (!net.g00Up) {
        playSound?.('error');
        setNet((prev) => ({ ...prev, lastPingPath: ['PC-Ventas', 'SW1'], lastPingOk: false }));
        appendLogs([
          'PC-Ventas> ping 192.168.50.10',
          'Fallo: R1 g0/0 está down. Enciéndela primero con `no shutdown g0/0`.',
        ]);
        return;
      }
      if (!net.greTunnelUp) {
        playSound?.('error');
        setNet((prev) => ({
          ...prev,
          lastPingPath: ['PC-Ventas', 'SW1', 'R1'],
          lastPingOk: false,
        }));
        appendLogs([
          'PC-Ventas> ping 192.168.50.10',
          'Fallo en R1: Tunnel0 (GRE) está caído. Levántalo con `tunnel gre up`.',
        ]);
        return;
      }
      if (!net.staticRouteAdded) {
        playSound?.('error');
        setNet((prev) => ({
          ...prev,
          lastPingPath: ['PC-Ventas', 'SW1', 'R1'],
          lastPingOk: false,
        }));
        appendLogs([
          'PC-Ventas> ping 192.168.50.10',
          'Fallo en R1: no existe ruta hacia 192.168.50.0/24. Agrega `ip route 192.168.50.0 255.255.255.0 10.255.0.2`.',
        ]);
        return;
      }
      playSound?.('success');
      setNet((prev) => ({
        ...prev,
        lastPingPath: ['PC-Ventas', 'SW1', 'R1', 'GRE Tunnel0', 'R2', 'Servidor-B'],
        lastPingOk: true,
      }));
      setMissionsDone((m) => ({ ...m, m3: true }));
      appendLogs([
        'PC-Ventas> ping 192.168.50.10',
        'Paquete privado encapsulado en GRE [203.0.113.1 -> 198.51.100.2] -> desencapsulado en R2.',
        'Reply from 192.168.50.10: bytes=32 time=18ms TTL=126',
        '✓ Misión 3 completada: tráfico privado viajando por Túnel GRE + Ruta Estática.',
      ]);
      return;
    }

    playSound?.('error');
    appendLogs([
      `R1# ${rawCmd}`,
      '% Comando no reconocido. Escribe `help` o usa los botones rápidos debajo de la consola.',
    ]);
  };

  const resetAll = () => {
    playSound?.('click');
    setNet(INITIAL_NET_STATE);
    setMissionsDone({});
    setCliLogs([
      'Topología reiniciada. GigabitEthernet0/0 y Tunnel0 vuelven a estado down.',
      'Escribe `help` para comenzar las misiones.',
    ]);
  };

  const completedMissionsCount = Object.values(missionsDone).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <Network className="w-4 h-4" />
              <span>{labMeta.stageLabel} · Switching, Routing y Túneles GRE</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              {labMeta.title}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1] max-w-2xl">
              {caption || labMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[#D6E4F5] dark:border-[#233252] bg-[#F5F9FF] dark:bg-[#0B1120] p-1">
              {(
                [
                  { id: 'cli' as const, label: '1. Topología & CLI' },
                  { id: 'cidr' as const, label: '2. Subnetting CIDR' },
                  { id: 'tunnel' as const, label: '3. Visor GRE / 802.1Q' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playSound?.('toggle');
                    setTab(item.id);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                    tab === item.id
                      ? 'bg-[#0284C7] text-white'
                      : 'text-[#475569] dark:text-[#CBD5E1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {embedded && onOpenFullSimulator && (
              <button
                type="button"
                onClick={() => {
                  playSound?.('step');
                  onOpenFullSimulator();
                }}
                className="btn-tactile-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#7DD3FC] dark:border-[#38BDF8]/40 bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
              >
                Pantalla completa <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* TAB 1: TOPOLOGY + IOS CLI + MISSIONS */}
      {tab === 'cli' && (
        <div className="space-y-5">
          {/* Visual Topology Map */}
          <div className="surface-tactile rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                Topología Empresarial HQ ↔ Sucursal Remota (GRE)
              </span>
              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="font-mono text-[#0D9488] dark:text-[#2DD4BF]">
                  Misiones: {completedMissionsCount}/3
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 text-[#475569] dark:text-[#94A3B8] hover:text-[#0284C7]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
              {/* LAN VLANs */}
              <div className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-3.5 space-y-2">
                <div className="text-[11px] font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  VLAN 10 & VLAN 20
                </div>
                <div className="rounded-lg bg-white dark:bg-[#16213B] border border-[#BAE6FD] dark:border-[#233D63] p-2 font-mono text-[11px]">
                  <div className="font-bold">PC-Ventas (VLAN 10)</div>
                  <div className="text-[#475569] dark:text-[#94A3B8]">192.168.10.10/24</div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#16213B] border border-[#99F6E4] dark:border-[#0D9488]/40 p-2 font-mono text-[11px]">
                  <div className="font-bold">PC-TI (VLAN 20)</div>
                  <div className="text-[#475569] dark:text-[#94A3B8]">192.168.20.10/24</div>
                </div>
              </div>

              {/* Switch */}
              <div className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-3.5 flex flex-col justify-between">
                <div className="text-[11px] font-extrabold text-[#0D9488] dark:text-[#2DD4BF]">
                  Switch-HQ (SW1)
                </div>
                <div className="font-mono text-[11px] space-y-1">
                  <div>Capa 2 · Tabla MAC</div>
                  <div>Gi0/1: Trunk 802.1Q</div>
                  <div className={net.g00Up ? 'text-[#10B981] font-bold' : 'text-[#F43F5E] font-bold'}>
                    Link R1: {net.g00Up ? 'UP ✓' : 'DOWN ✗'}
                  </div>
                </div>
              </div>

              {/* Router HQ */}
              <div
                className={`rounded-xl border p-3.5 flex flex-col justify-between ${
                  net.g00Up && net.interVlanEnabled
                    ? 'border-[#10B981] bg-[#ECFDF5]/60 dark:bg-[#10B981]/10'
                    : 'border-[#F59E0B] bg-[#FFFBEB]/60 dark:bg-[#F59E0B]/10'
                }`}
              >
                <div className="text-[11px] font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  Router-HQ (R1)
                </div>
                <div className="font-mono text-[11px] space-y-1">
                  <div>g0/0: {net.g00Up ? 'UP' : 'ADMIN DOWN'}</div>
                  <div>802.1Q: {net.interVlanEnabled ? 'Activo ✓' : 'Inactivo'}</div>
                  <div>Ruta .50: {net.staticRouteAdded ? 'OK ✓' : 'Falta'}</div>
                </div>
              </div>

              {/* GRE Tunnel over WAN */}
              <div
                className={`rounded-xl border border-dashed p-3.5 flex flex-col justify-between ${
                  net.greTunnelUp
                    ? 'border-[#0EA5E9] bg-[#F0F9FF] dark:bg-[#0EA5E9]/15'
                    : 'border-[#94A3B8] bg-[#F1F5F9] dark:bg-[#1E293B]/60'
                }`}
              >
                <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Túnel GRE (Tunnel0)</span>
                </div>
                <div className="font-mono text-[11px] space-y-1">
                  <div>10.255.0.1 ↔ .2 /30</div>
                  <div>WAN: 203.0.113.1 → 198.51.100.2</div>
                  <div className={net.greTunnelUp ? 'text-[#10B981] font-bold' : 'text-[#F43F5E] font-bold'}>
                    Estado: {net.greTunnelUp ? 'UP ✓' : 'DOWN ✗'}
                  </div>
                </div>
              </div>

              {/* Branch R2 + Server B */}
              <div className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-3.5 flex flex-col justify-between">
                <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#0D9488] dark:text-[#2DD4BF]">
                  <Server className="w-3.5 h-3.5" />
                  <span>Sucursal B (R2)</span>
                </div>
                <div className="font-mono text-[11px] space-y-1">
                  <div>Red: 192.168.50.0/24</div>
                  <div>Servidor-B: .50.10</div>
                  <div>GRE R2: Listo ✓</div>
                </div>
              </div>
            </div>

            {net.lastPingPath.length > 0 && (
              <div
                className={`rounded-xl border px-4 py-2.5 text-xs font-mono flex flex-wrap items-center gap-2 ${
                  net.lastPingOk
                    ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]'
                    : 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF]'
                }`}
              >
                <span className="font-extrabold">
                  {net.lastPingOk ? 'PING EXITOSO:' : 'PAQUETE DETENIDO:'}
                </span>
                <span>{net.lastPingPath.join(' → ')}</span>
              </div>
            )}
          </div>

          {/* Missions Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                id: 'm1',
                title: 'Misión 1 · Encender enlace LAN',
                hint: 'Ejecuta `no shutdown g0/0` en R1.',
              },
              {
                id: 'm2',
                title: 'Misión 2 · Routing Inter-VLAN',
                hint: 'Activa `intervlan enable` y haz `ping 192.168.20.10`.',
              },
              {
                id: 'm3',
                title: 'Misión 3 · Túnel GRE + Ruta Estática',
                hint: 'Ejecuta `tunnel gre up`, agrega `ip route ...` y haz `ping 192.168.50.10`.',
              },
            ].map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                  missionsDone[m.id]
                    ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E]'
                }`}
              >
                <div className="flex items-center justify-between font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
                  <span>{m.title}</span>
                  {missionsDone[m.id] && <CheckCircle2 className="w-4 h-4 text-[#10B981]" />}
                </div>
                <div className="text-[#475569] dark:text-[#94A3B8]">{m.hint}</div>
              </div>
            ))}
          </div>

          {/* Interactive CLI Console */}
          <div className="rounded-2xl bg-[#0B1120] border border-[#1E293B] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#38BDF8]">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-4 h-4" />
                Consola CLI Interactiva (Router-HQ / Switch-HQ)
              </span>
              <span className="font-mono text-[#94A3B8]">IOS-like CLI</span>
            </div>

            <div className="h-48 overflow-y-auto rounded-xl bg-[#070B15] border border-[#1E293B] p-3.5 font-mono text-xs text-[#E2E8F0] space-y-1">
              {cliLogs.map((line, i) => (
                <div key={i} className="whitespace-pre-wrap leading-relaxed">
                  {line}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(cliInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder="Escribe comando (ej: show ip interface brief, no shutdown g0/0, ping 192.168.50.10)"
                aria-label="Comando CLI de red"
                className="flex-1 rounded-xl bg-[#111A2E] border border-[#263659] px-3.5 py-2 font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B]"
              />
              <button
                type="submit"
                className="btn-tactile-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold"
              >
                <Play className="w-3.5 h-3.5" /> Ejecutar
              </button>
            </form>

            {/* Guided Quick Commands */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                'show ip interface brief',
                'show vlan brief',
                'show ip route',
                'no shutdown g0/0',
                'intervlan enable',
                'ping 192.168.20.10',
                'tunnel gre up',
                'ip route 192.168.50.0 255.255.255.0 10.255.0.2',
                'router ospf 1',
                'show ip ospf neighbor',
                'standby 10',
                'show etherchannel summary',
                'ping 192.168.50.10',
              ].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => runCommand(quick)}
                  className="px-2.5 py-1 rounded-lg bg-[#16213B] hover:bg-[#1E2E52] border border-[#263659] font-mono text-[11px] text-[#7DD3FC]"
                >
                  {quick}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SUBNETTING & CIDR LAB */}
      {tab === 'cidr' && (
        <div className="space-y-5">
          <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC]">
              Laboratorio Interactivo de Subnetting IPv4 / CIDR
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                <span>Dirección IPv4</span>
                <input
                  type="text"
                  value={cidrIp}
                  onChange={(e) => setCidrIp(e.target.value)}
                  className="w-full rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#0B1120] px-3.5 py-2 font-mono text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                />
              </label>

              <label className="space-y-1.5 text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                <span>Prefijo CIDR: /{cidrPrefix}</span>
                <input
                  type="range"
                  min={16}
                  max={30}
                  value={cidrPrefix}
                  onChange={(e) => {
                    onMarkTried?.('netcli');
                    setCidrPrefix(Number(e.target.value));
                  }}
                  className="w-full accent-[#0284C7]"
                />
                <div className="flex justify-between font-mono text-[11px] text-[#64748B]">
                  <span>/16</span>
                  <span>/24 (LAN)</span>
                  <span>/26</span>
                  <span>/30 (GRE/WAN)</span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
              {[
                { label: 'Dirección de Red', value: `${cidrInfo.network}/${cidrInfo.prefix}` },
                { label: 'Máscara de Subred', value: cidrInfo.mask },
                { label: 'Wildcard (ACLs/OSPF)', value: cidrInfo.wildcard },
                { label: 'Broadcast', value: cidrInfo.broadcast },
                { label: 'Primer Host Útil', value: cidrInfo.firstHost },
                { label: 'Último Host Útil', value: cidrInfo.lastHost },
                { label: 'Hosts Útiles', value: cidrInfo.usableHosts.toLocaleString() },
                { label: 'Máscara en Binario', value: cidrInfo.maskBin },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-3"
                >
                  <div className="font-sans text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                    {cell.label}
                  </div>
                  <div className="mt-1 font-extrabold text-[#0F172A] dark:text-[#F8FAFC] break-all">
                    {cell.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Subnetting Challenges */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CIDR_CHALLENGES.map((ch) => {
              const picked = cidrAnswers[ch.id];
              return (
                <div key={ch.id} className="surface-tactile rounded-2xl p-5 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488] dark:text-[#2DD4BF]">
                    Reto real de Subnetting
                  </div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {ch.prompt}
                  </p>
                  <div className="space-y-2">
                    {ch.options.map((opt, idx) => {
                      const chosen = picked === idx;
                      const ok = idx === ch.correctIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            onMarkTried?.('netcli');
                            setCidrAnswers((prev) => ({ ...prev, [ch.id]: idx }));
                            playSound?.(ok ? 'success' : 'error');
                          }}
                          className={`w-full text-left rounded-xl border px-3.5 py-2.5 font-mono text-xs font-bold ${
                            chosen && ok
                              ? 'border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]'
                              : chosen && !ok
                                ? 'border-[#F43F5E] bg-[#FFF1F2] dark:bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF]'
                                : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#111A2E]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <p className="text-xs text-[#334155] dark:text-[#CBD5E1] pt-1">
                      {ch.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: GRE & 802.1Q ENCAPSULATION VISUALIZER */}
      {tab === 'tunnel' && (
        <div className="surface-tactile rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
              <Layers className="w-4 h-4" />
              <span>Anatomía de un Paquete en Trunks 802.1Q y Túneles GRE/IPsec</span>
            </div>
            <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
              Activa o desactiva cada capa para entender cómo se encapsula un paquete privado y por qué cambia el MTU en túneles reales.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              {
                label: 'Tag VLAN 802.1Q (+4 B)',
                active: encapVlan,
                toggle: () => setEncapVlan((v) => !v),
              },
              {
                label: 'Túnel GRE (+24 B: IP Externa + GRE)',
                active: encapGre,
                toggle: () => setEncapGre((v) => !v),
              },
              {
                label: 'Cifrado IPsec ESP (+56 B)',
                active: encapIpsec,
                toggle: () => setEncapIpsec((v) => !v),
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onMarkTried?.('netcli');
                  playSound?.('toggle');
                  item.toggle();
                }}
                className={`btn-tactile-soft px-4 py-2 rounded-full text-xs font-extrabold border ${
                  item.active
                    ? 'atlas-pastel-active'
                    : 'border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                {item.active ? '✓ ' : '+ '}
                {item.label}
              </button>
            ))}
          </div>

          {/* Visual Packet Strip */}
          <div className="flex flex-wrap items-stretch gap-2 font-mono text-xs">
            <div className="rounded-xl border border-[#94A3B8] bg-[#F1F5F9] dark:bg-[#1E293B] px-3 py-3 text-center">
              <div className="font-extrabold">Ethernet L2</div>
              <div className="text-[10px] text-[#64748B]">14 B</div>
            </div>
            {encapVlan && (
              <div className="rounded-xl border border-[#0D9488] bg-[#CCFBF1] dark:bg-[#0D9488]/20 px-3 py-3 text-center text-[#0F766E] dark:text-[#5EEAD4]">
                <div className="font-extrabold">802.1Q VLAN 10</div>
                <div className="text-[10px]">4 B</div>
              </div>
            )}
            {encapGre && (
              <>
                <div className="rounded-xl border border-[#0284C7] bg-[#E0F2FE] dark:bg-[#0EA5E9]/20 px-3 py-3 text-center text-[#0369A1] dark:text-[#7DD3FC]">
                  <div className="font-extrabold">IP Pública (WAN)</div>
                  <div className="text-[10px]">203.0.113.1 → 198.51.100.2 (20 B)</div>
                </div>
                <div className="rounded-xl border border-[#2563EB] bg-[#DBEAFE] dark:bg-[#2563EB]/20 px-3 py-3 text-center text-[#1D4ED8] dark:text-[#93C5FD]">
                  <div className="font-extrabold">Cabecera GRE</div>
                  <div className="text-[10px]">Proto 47 · 4 B</div>
                </div>
              </>
            )}
            {encapIpsec && (
              <div className="rounded-xl border border-[#10B981] bg-[#ECFDF5] dark:bg-[#10B981]/20 px-3 py-3 text-center text-[#047857] dark:text-[#6EE7B7]">
                <div className="font-extrabold">IPsec ESP (Cifrado)</div>
                <div className="text-[10px]">Confidencialidad · ~56 B</div>
              </div>
            )}
            <div className="rounded-xl border border-[#F59E0B] bg-[#FEF3C7] dark:bg-[#F59E0B]/20 px-3 py-3 text-center text-[#B45309] dark:text-[#FCD34D]">
              <div className="font-extrabold">IP Privada Original</div>
              <div className="text-[10px]">192.168.10.10 → 192.168.50.10 (20 B)</div>
            </div>
            <div className="flex-1 min-w-[140px] rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] px-3 py-3 text-center">
              <div className="font-extrabold">Payload TCP/Datos</div>
              <div className="text-[10px] text-[#64748B]">Datos de tu aplicación</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#D6E4F5] dark:border-[#263659] bg-[#F8FBFF] dark:bg-[#0B1120] p-4 space-y-1">
              <div className="font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                Overhead total: {totalHeaderBytes} bytes · MTU útil sugerido: {effectiveMtu} bytes
              </div>
              <p className="text-[#475569] dark:text-[#CBD5E1]">
                En producción, si olvidas bajar el MTU de la interfaz <code className="font-mono">Tunnel0</code> (por ejemplo <code className="font-mono">ip mtu 1400</code> y <code className="font-mono">ip tcp adjust-mss 1360</code>), las páginas grandes se cuelgan por fragmentación silenciosa.
              </p>
            </div>
            <div className="rounded-xl border border-[#A7F3D0] dark:border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/12 p-4 space-y-1">
              <div className="inline-flex items-center gap-1.5 font-extrabold text-[#047857] dark:text-[#6EE7B7]">
                <ShieldCheck className="w-4 h-4" />
                <span>Regla clave de seguridad con GRE</span>
              </div>
              <p className="text-[#334155] dark:text-[#CBD5E1]">
                <strong>GRE encapsula, NO cifra.</strong> Si un túnel GRE cruza Internet público, siempre se combina como <strong>GRE over IPsec</strong> (o WireGuard) para proteger los datos en tránsito.
              </p>
            </div>
          </div>
        </div>
      )}

      {!embedded && onOpenModule && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Profundiza con las 8 lecciones del Módulo 4.5 (OSI, CIDR, VLANs, Inter-VLAN, Routing, NAT, ACLs y Túneles GRE).
          </span>
          <button
            type="button"
            onClick={() => {
              playSound?.('step');
              onOpenModule(labMeta.moduleId);
            }}
            className="btn-tactile-soft inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D6E4F5] dark:border-[#263659] bg-white dark:bg-[#16213B] text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Abrir módulo {labMeta.moduleLabel} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
