export type PowerState = 'poweredOn' | 'poweredOff' | 'suspended';

export type OsFamily = 'windows10' | 'windows11' | 'windowsXp' | 'ubuntu' | 'linux';

export type TagTone = 'red' | 'amber' | 'blue' | 'purple' | 'emerald';

export interface VmTag {
  id: string;
  label: string;
  tone: TagTone;
}

export interface VmSnapshot {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  memoryGb: number;
  powerState: PowerState;
}

export interface VmMetrics {
  cpuPercent: number;
  memoryPercent: number;
  diskPercent: number;
}

export interface VmHardware {
  memoryGb: number;
  processors: number;
  coresPerProcessor: number;
  nvmeDiskGb: number;
  sataDvdIso: string;
  networkAdapter: string;
  usbController: string;
  soundCard: string;
  display: string;
  tpmChip: string;
}

export interface VirtualMachine {
  id: string;
  name: string;
  group: 'local' | 'vcenter';
  osFamily: OsFamily;
  powerState: PowerState;
  consoleStage: 'booting' | 'ready';
  metrics: VmMetrics;
  baseMetrics: VmMetrics;
  hardware: VmHardware;
  notes: string;
  ipAddresses: string[];
  dnsName: string;
  compatibility: string;
  configPath: string;
  tags: VmTag[];
  snapshots: VmSnapshot[];
}

export interface HardwareSettingsUpdate {
  memoryGb: number;
  processors: number;
  coresPerProcessor: number;
  nvmeDiskGb: number;
  sataDvdIso: string;
  networkAdapter: string;
  usbController: string;
  display: string;
  notes: string;
}

export function getPowerStateLabelKo(state: PowerState): string {
  switch (state) {
    case 'poweredOn':
      return '전원 켜짐';
    case 'poweredOff':
      return '전원 꺼짐';
    case 'suspended':
      return '일시 중지됨';
  }
}

export function toggleVmPower(vm: VirtualMachine): VirtualMachine {
  if (vm.powerState === 'poweredOn') {
    return {
      ...vm,
      powerState: 'poweredOff',
      metrics: { cpuPercent: 0, memoryPercent: 0, diskPercent: 0 },
    };
  }
  return {
    ...vm,
    powerState: 'poweredOn',
    consoleStage: 'booting',
    metrics: { ...vm.baseMetrics },
  };
}

export function suspendVm(vm: VirtualMachine): VirtualMachine {
  if (vm.powerState !== 'poweredOn') {
    return vm;
  }
  return {
    ...vm,
    powerState: 'suspended',
    metrics: {
      cpuPercent: 0,
      memoryPercent: vm.baseMetrics.memoryPercent,
      diskPercent: 2,
    },
  };
}

export function restartVm(vm: VirtualMachine): VirtualMachine {
  return {
    ...vm,
    powerState: 'poweredOn',
    consoleStage: 'booting',
    metrics: {
      cpuPercent: Math.min(95, vm.baseMetrics.cpuPercent + 18),
      memoryPercent: vm.baseMetrics.memoryPercent,
      diskPercent: Math.min(90, vm.baseMetrics.diskPercent + 15),
    },
  };
}

export function validateHardwareUpdate(patch: HardwareSettingsUpdate): string | null {
  if (!Number.isFinite(patch.memoryGb) || patch.memoryGb < 1 || patch.memoryGb > 256) {
    return '메모리 용량은 1 GB에서 256 GB 사이여야 합니다.';
  }
  if (!Number.isInteger(patch.processors) || patch.processors < 1 || patch.processors > 4) {
    return '프로세서 소켓 수는 1개에서 4개 사이여야 합니다.';
  }
  if (!Number.isInteger(patch.coresPerProcessor) || patch.coresPerProcessor < 1 || patch.coresPerProcessor > 32) {
    return '코어 수는 1개에서 32개 사이여야 합니다.';
  }
  if (!Number.isFinite(patch.nvmeDiskGb) || patch.nvmeDiskGb < 8 || patch.nvmeDiskGb > 8192) {
    return '디스크 용량은 최소 8 GB 이상이어야 합니다.';
  }
  if (!patch.networkAdapter.trim()) {
    return '네트워크 어댑터 모드를 선택해 주세요.';
  }
  return null;
}

export function updateVmHardware(vm: VirtualMachine, patch: HardwareSettingsUpdate): VirtualMachine {
  const error = validateHardwareUpdate(patch);
  if (error) {
    throw new Error(error);
  }
  return {
    ...vm,
    hardware: {
      ...vm.hardware,
      memoryGb: patch.memoryGb,
      processors: patch.processors,
      coresPerProcessor: patch.coresPerProcessor,
      nvmeDiskGb: patch.nvmeDiskGb,
      sataDvdIso: patch.sataDvdIso.trim() || '없음 (비어 있음)',
      networkAdapter: patch.networkAdapter,
      usbController: patch.usbController,
      display: patch.display,
    },
    notes: patch.notes,
  };
}

export function addTagToVm(vm: VirtualMachine, label: string, tone: TagTone): VirtualMachine {
  const clean = label.trim();
  if (!clean) return vm;
  if (vm.tags.some((t) => t.label.toLowerCase() === clean.toLowerCase())) {
    return vm;
  }
  return {
    ...vm,
    tags: [
      ...vm.tags,
      {
        id: `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: clean,
        tone,
      },
    ],
  };
}

export function removeTagFromVm(vm: VirtualMachine, tagId: string): VirtualMachine {
  return {
    ...vm,
    tags: vm.tags.filter((t) => t.id !== tagId),
  };
}

export function createSnapshot(
  vm: VirtualMachine,
  name: string,
  description: string,
  createdAt: string
): VirtualMachine {
  const cleanName = name.trim();
  if (!cleanName) {
    throw new Error('스냅샷 이름을 입력해 주세요.');
  }
  const snap: VmSnapshot = {
    id: `snap-${Date.now()}`,
    name: cleanName,
    description: description.trim() || '사용자 생성 스냅샷',
    createdAt,
    memoryGb: vm.hardware.memoryGb,
    powerState: vm.powerState,
  };
  return {
    ...vm,
    snapshots: [snap, ...vm.snapshots],
  };
}

export function revertToSnapshot(vm: VirtualMachine, snapshotId: string): VirtualMachine {
  const snap = vm.snapshots.find((s) => s.id === snapshotId);
  if (!snap) return vm;
  return {
    ...vm,
    powerState: snap.powerState,
    hardware: {
      ...vm.hardware,
      memoryGb: snap.memoryGb,
    },
    metrics:
      snap.powerState === 'poweredOn'
        ? { ...vm.baseMetrics }
        : { cpuPercent: 0, memoryPercent: 0, diskPercent: 0 },
  };
}

export function filterVms(
  vms: VirtualMachine[],
  query: string,
  activeTagLabel: string | null
): VirtualMachine[] {
  const q = query.trim().toLowerCase();
  return vms.filter((vm) => {
    const matchesTag =
      !activeTagLabel || vm.tags.some((t) => t.label.toLowerCase() === activeTagLabel.toLowerCase());
    if (!matchesTag) return false;
    if (!q) return true;
    return (
      vm.name.toLowerCase().includes(q) ||
      vm.notes.toLowerCase().includes(q) ||
      vm.ipAddresses.some((ip) => ip.toLowerCase().includes(q)) ||
      vm.tags.some((t) => t.label.toLowerCase().includes(q))
    );
  });
}

export function closeVmTab(
  openTabIds: string[],
  activeTabId: string,
  closingId: string
): { openTabIds: string[]; activeTabId: string } {
  const idx = openTabIds.indexOf(closingId);
  if (idx === -1) {
    return { openTabIds, activeTabId };
  }
  const nextTabs = openTabIds.filter((id) => id !== closingId);
  if (activeTabId !== closingId) {
    return { openTabIds: nextTabs, activeTabId };
  }
  if (nextTabs.length === 0) {
    return { openTabIds: [], activeTabId: 'home' };
  }
  const fallbackIndex = Math.max(0, idx - 1);
  return { openTabIds: nextTabs, activeTabId: nextTabs[fallbackIndex] };
}

export type ConsoleDisplayMode = 'split' | 'workspace' | 'fullscreen' | 'detached';

export interface DetachedWindowRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ConsoleViewState {
  mode: ConsoleDisplayMode;
  detachedVmId: string | null;
}

export function transitionConsoleMode(
  current: ConsoleViewState,
  targetMode: ConsoleDisplayMode,
  activeVmId: string | null
): ConsoleViewState {
  if (targetMode === 'detached') {
    const vmId = activeVmId ?? current.detachedVmId;
    if (!vmId) return { mode: 'split', detachedVmId: null };
    return { mode: 'detached', detachedVmId: vmId };
  }
  return {
    mode: targetMode,
    detachedVmId: null,
  };
}

export function clampDetachedRect(
  rect: DetachedWindowRect,
  viewportWidth: number,
  viewportHeight: number
): DetachedWindowRect {
  const minW = 420;
  const minH = 320;
  const maxW = Math.max(minW, viewportWidth - 32);
  const maxH = Math.max(minH, viewportHeight - 32);
  const width = Math.min(Math.max(rect.width, minW), maxW);
  const height = Math.min(Math.max(rect.height, minH), maxH);
  const x = Math.min(Math.max(rect.x, 12), Math.max(12, viewportWidth - width - 12));
  const y = Math.min(Math.max(rect.y, 12), Math.max(12, viewportHeight - height - 12));
  return { x, y, width, height };
}

