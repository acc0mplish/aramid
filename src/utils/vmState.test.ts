import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleVmPower,
  suspendVm,
  validateHardwareUpdate,
  updateVmHardware,
  filterVms,
  closeVmTab,
  createSnapshot,
  revertToSnapshot,
  getPowerStateLabelKo,
  transitionConsoleMode,
  clampDetachedRect,
  type VirtualMachine,
} from './vmState';

const sampleVm: VirtualMachine = {
  id: 'win10-x64',
  name: 'Windows 10 x64',
  group: 'local',
  osFamily: 'windows10',
  powerState: 'poweredOn',
  consoleStage: 'booting',
  metrics: { cpuPercent: 46, memoryPercent: 71, diskPercent: 30 },
  baseMetrics: { cpuPercent: 46, memoryPercent: 71, diskPercent: 30 },
  hardware: {
    memoryGb: 12,
    processors: 1,
    coresPerProcessor: 8,
    nvmeDiskGb: 256,
    sataDvdIso: 'en-us_windows_10_22h2_x64.iso',
    networkAdapter: 'NAT',
    usbController: 'USB 3.2',
    soundCard: 'HD 오디오',
    display: '자동 감지 (1GB vGPU)',
    tpmChip: '2.0',
  },
  notes: 'win10 스컬 테스트',
  ipAddresses: ['192.168.1.56', '192.168.2.1'],
  dnsName: '알 수 없음',
  compatibility: 'Workstation 18',
  configPath: 'D:\\VMs\\Windows10_x64\\Windows10_x64.vmx',
  tags: [
    { id: 't1', label: '업무', tone: 'red' },
    { id: 't2', label: '윈도우', tone: 'blue' },
  ],
  snapshots: [],
};

test('toggleVmPower turns powered-on VM off and zeroes metrics, then restores on power on', () => {
  assert.equal(getPowerStateLabelKo(sampleVm.powerState), '전원 켜짐');
  const offVm = toggleVmPower(sampleVm);
  assert.equal(offVm.powerState, 'poweredOff');
  assert.equal(getPowerStateLabelKo(offVm.powerState), '전원 꺼짐');
  assert.deepEqual(offVm.metrics, { cpuPercent: 0, memoryPercent: 0, diskPercent: 0 });

  const backOnVm = toggleVmPower(offVm);
  assert.equal(backOnVm.powerState, 'poweredOn');
  assert.deepEqual(backOnVm.metrics, { cpuPercent: 46, memoryPercent: 71, diskPercent: 30 });
});

test('suspendVm suspends active VM and retains memory footprint', () => {
  const suspended = suspendVm(sampleVm);
  assert.equal(suspended.powerState, 'suspended');
  assert.equal(getPowerStateLabelKo(suspended.powerState), '일시 중지됨');
  assert.equal(suspended.metrics.cpuPercent, 0);
  assert.equal(suspended.metrics.memoryPercent, 71);
});

test('validateHardwareUpdate rejects invalid values and updateVmHardware applies valid patch', () => {
  const err = validateHardwareUpdate({
    memoryGb: 0,
    processors: 1,
    coresPerProcessor: 8,
    nvmeDiskGb: 256,
    sataDvdIso: 'win10.iso',
    networkAdapter: 'NAT',
    usbController: 'USB 3.2',
    display: '자동 감지 (1GB vGPU)',
    notes: '메모',
  });
  assert.notEqual(err, null);

  const updated = updateVmHardware(sampleVm, {
    memoryGb: 16,
    processors: 2,
    coresPerProcessor: 4,
    nvmeDiskGb: 512,
    sataDvdIso: 'ko-kr_windows_10_22h2_x64.iso',
    networkAdapter: '브리지 (자동)',
    usbController: 'USB 3.2',
    display: '가속 3D 그래픽 (2GB vGPU)',
    notes: '한글 업데이트 완료',
  });
  assert.equal(updated.hardware.memoryGb, 16);
  assert.equal(updated.hardware.processors, 2);
  assert.equal(updated.hardware.coresPerProcessor, 4);
  assert.equal(updated.hardware.networkAdapter, '브리지 (자동)');
  assert.equal(updated.notes, '한글 업데이트 완료');
});

test('filterVms filters by search query and tag', () => {
  const otherVm: VirtualMachine = {
    ...sampleVm,
    id: 'ubuntu-2404',
    name: 'Ubuntu 24.04',
    osFamily: 'ubuntu',
    notes: '리눅스 컨테이너 호스트',
    ipAddresses: ['192.168.1.88'],
    tags: [{ id: 't3', label: '리눅스', tone: 'amber' }],
  };
  const all = [sampleVm, otherVm];
  assert.equal(filterVms(all, '192.168.1.88', null).length, 1);
  assert.equal(filterVms(all, '스컬', null)[0].id, 'win10-x64');
  assert.equal(filterVms(all, '', '업무').length, 1);
});

test('closeVmTab picks adjacent tab or falls back to home when closing last tab', () => {
  const res1 = closeVmTab(['win10-x64', 'vmw-dev-l2', 'win11'], 'vmw-dev-l2', 'vmw-dev-l2');
  assert.deepEqual(res1.openTabIds, ['win10-x64', 'win11']);
  assert.equal(res1.activeTabId, 'win10-x64');

  const res2 = closeVmTab(['win10-x64'], 'win10-x64', 'win10-x64');
  assert.deepEqual(res2.openTabIds, []);
  assert.equal(res2.activeTabId, 'home');
});

test('createSnapshot and revertToSnapshot capture and restore VM state', () => {
  const withSnap = createSnapshot(sampleVm, '클린 부팅 직후', '초기 설정 완료 상태', '2026-11-19 22:30');
  assert.equal(withSnap.snapshots.length, 1);
  const snapId = withSnap.snapshots[0].id;

  const poweredOffModified = toggleVmPower({
    ...withSnap,
    hardware: { ...withSnap.hardware, memoryGb: 32 },
  });
  assert.equal(poweredOffModified.powerState, 'poweredOff');
  assert.equal(poweredOffModified.hardware.memoryGb, 32);

  const reverted = revertToSnapshot(poweredOffModified, snapId);
  assert.equal(reverted.powerState, 'poweredOn');
  assert.equal(reverted.hardware.memoryGb, 12);
});

test('transitionConsoleMode switches between split, workspace, fullscreen, and detached modes', () => {
  const initial = { mode: 'split' as const, detachedVmId: null };

  const ws = transitionConsoleMode(initial, 'workspace', 'win10-x64');
  assert.deepEqual(ws, { mode: 'workspace', detachedVmId: null });

  const fs = transitionConsoleMode(ws, 'fullscreen', 'win10-x64');
  assert.deepEqual(fs, { mode: 'fullscreen', detachedVmId: null });

  const det = transitionConsoleMode(fs, 'detached', 'win10-x64');
  assert.deepEqual(det, { mode: 'detached', detachedVmId: 'win10-x64' });

  const docked = transitionConsoleMode(det, 'split', 'win10-x64');
  assert.deepEqual(docked, { mode: 'split', detachedVmId: null });
});

test('clampDetachedRect keeps detached console window inside viewport bounds', () => {
  const clamped = clampDetachedRect(
    { x: 1300, y: -40, width: 300, height: 200 },
    1440,
    900
  );
  assert.equal(clamped.width, 420);
  assert.equal(clamped.height, 320);
  assert.equal(clamped.x, 1440 - 420 - 12);
  assert.equal(clamped.y, 12);
});

