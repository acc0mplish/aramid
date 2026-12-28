import React, { useState, useEffect } from 'react';
import {
  Home,
  X,
  Plus,
  Minimize2,
  PanelRightOpen,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import {
  toggleVmPower,
  suspendVm,
  restartVm,
  updateVmHardware,
  addTagToVm,
  createSnapshot,
  revertToSnapshot,
  filterVms,
  closeVmTab,
  transitionConsoleMode,
  clampDetachedRect,
  getPowerStateLabelKo,
  type ConsoleDisplayMode,
  type ConsoleViewState,
  type DetachedWindowRect,
  type HardwareSettingsUpdate,
  type OsFamily,
  type TagTone,
  type VirtualMachine,
} from '../utils/vmState';
import type { PortalTask } from '../utils/portalState';
import { TopMenuBar } from './TopMenuBar';
import { LeftSidebar } from './LeftSidebar';
import { VmDashboardPanel } from './VmDashboardPanel';
import { GuestConsole } from './GuestConsole';
import { DetachedConsoleWindow } from './DetachedConsoleWindow';
import { HomeOverview } from './HomeOverview';
import {
  EditVmSettingsModal,
  SnapshotModal,
  CreateVmModal,
} from './Modals';
import { OsHeaderGlyph, VmTreeItemIcon } from './OsIcons';

interface VmrcWorkspaceProps {
  vms: VirtualMachine[];
  setVms: React.Dispatch<React.SetStateAction<VirtualMachine[]>>;
  openTabIds: string[];
  setOpenTabIds: React.Dispatch<React.SetStateAction<string[]>>;
  activeTabId: string;
  setActiveTabId: React.Dispatch<React.SetStateAction<string>>;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onReturnToInventory: () => void;
  onRecordTask: (entry: Omit<PortalTask, 'id'>) => void;
  contextBanner?: string | null;
}

function getTimestampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}. ${pad(now.getMonth() + 1)}. ${pad(
    now.getDate()
  )}. ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export function VmrcWorkspace({
  vms,
  setVms,
  openTabIds,
  setOpenTabIds,
  activeTabId,
  setActiveTabId,
  theme,
  onToggleTheme,
  onReturnToInventory,
  onRecordTask,
  contextBanner,
}: VmrcWorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [consoleView, setConsoleView] = useState<ConsoleViewState>({
    mode: 'split',
    detachedVmId: null,
  });
  const [detachedRect, setDetachedRect] = useState<DetachedWindowRect>({
    x: 420,
    y: 96,
    width: 760,
    height: 540,
  });
  const [stretchDisplay, setStretchDisplay] = useState(false);
  const [privacyMask, setPrivacyMask] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);

  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [snapshotModalOpen, setSnapshotModalOpen] = useState(false);
  const [createVmModalOpen, setCreateVmModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    if (consoleView.mode !== 'fullscreen') return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setConsoleView({ mode: 'split', detachedVmId: null });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [consoleView.mode]);

  function notify(message: string) {
    setStatusBanner(message);
  }

  useEffect(() => {
    if (!statusBanner) return;
    const timer = setTimeout(() => setStatusBanner(null), 2600);
    return () => clearTimeout(timer);
  }, [statusBanner]);

  function logVmrcTask(vmName: string, actionLabel: string, group: 'local' | 'vcenter') {
    const ts = getTimestampNow();
    onRecordTask({
      startTime: ts,
      endTime: ts,
      host: group === 'vcenter' ? 'pve02' : 'devel-pve01',
      user: 'admin (root@pam)',
      description: `${actionLabel} · ${vmName} (VMRC)`,
      status: 'OK',
      cluster: group === 'vcenter' ? 'dev-klic-cloud' : 'dev-test',
    });
  }

  const activeVm =
    activeTabId === 'home'
      ? null
      : vms.find((vm) => vm.id === activeTabId) ?? null;

  const detachedVm =
    consoleView.mode === 'detached' && consoleView.detachedVmId
      ? vms.find((vm) => vm.id === consoleView.detachedVmId) ?? null
      : null;

  function handleChangeConsoleMode(targetMode: ConsoleDisplayMode) {
    const targetVmId = activeVm?.id ?? consoleView.detachedVmId;
    const next = transitionConsoleMode(consoleView, targetMode, targetVmId);
    setConsoleView(next);
    if (next.mode === 'workspace') {
      setSidebarOpen(true);
      notify('콘솔을 사이드바 제외 화면으로 전환했습니다.');
    } else if (next.mode === 'fullscreen') {
      notify('콘솔 전체화면 모드입니다. ESC 키로 돌아갈 수 있습니다.');
    } else if (next.mode === 'detached') {
      if (typeof window !== 'undefined') {
        setDetachedRect((prev) =>
          clampDetachedRect(prev, window.innerWidth, window.innerHeight)
        );
      }
      notify('콘솔을 외부 분리 창으로 띄웠습니다.');
    }
  }

  function handleCenterDetachedWindow() {
    if (typeof window === 'undefined') return;
    const width = Math.min(780, window.innerWidth - 64);
    const height = Math.min(540, window.innerHeight - 96);
    setDetachedRect(
      clampDetachedRect(
        {
          x: Math.round((window.innerWidth - width) / 2),
          y: Math.round((window.innerHeight - height) / 2),
          width,
          height,
        },
        window.innerWidth,
        window.innerHeight
      )
    );
  }

  const filteredSidebarVms = filterVms(vms, searchQuery, activeTagFilter);

  function updateSingleVm(
    vmId: string,
    updater: (current: VirtualMachine) => VirtualMachine
  ) {
    setVms((prev) => prev.map((vm) => (vm.id === vmId ? updater(vm) : vm)));
  }

  function handleSelectVm(vmId: string) {
    setOpenTabIds((prev) => (prev.includes(vmId) ? prev : [...prev, vmId]));
    setActiveTabId(vmId);
  }

  function handleCloseTab(vmId: string, e?: React.MouseEvent) {
    e?.stopPropagation();
    const result = closeVmTab(openTabIds, activeTabId, vmId);
    setOpenTabIds(result.openTabIds);
    setActiveTabId(result.activeTabId);
  }

  function handleTogglePower(targetVmId?: string) {
    const id = targetVmId ?? activeVm?.id;
    if (!id) return;
    const current = vms.find((v) => v.id === id);
    if (!current) return;
    const next = toggleVmPower(current);
    updateSingleVm(id, () => next);
    logVmrcTask(
      next.name,
      next.powerState === 'poweredOn' ? '게스트 OS 시작' : '게스트 OS 종료',
      next.group
    );
    notify(
      next.powerState === 'poweredOn'
        ? `${next.name} 전원이 켜졌습니다.`
        : `${next.name} 전원이 꺼졌습니다.`
    );
  }

  function handleSuspendActiveVm() {
    if (!activeVm) return;
    updateSingleVm(activeVm.id, suspendVm);
    logVmrcTask(activeVm.name, '게스트 일시 중지', activeVm.group);
    notify(`${activeVm.name} 세션이 일시 중지되었습니다.`);
  }

  function handleRestartActiveVm() {
    if (!activeVm) return;
    updateSingleVm(activeVm.id, restartVm);
    logVmrcTask(activeVm.name, '게스트 OS 재부팅', activeVm.group);
    notify(`${activeVm.name} 게스트를 다시 시작합니다.`);
  }

  function handleSendCtrlAltDel() {
    if (!activeVm || activeVm.powerState !== 'poweredOn') return;
    updateSingleVm(activeVm.id, (curr) => ({
      ...curr,
      consoleStage: 'ready',
    }));
    notify(`${activeVm.name}에 Ctrl+Alt+Del 키 신호를 전송했습니다.`);
  }

  function handleSaveHardware(patch: HardwareSettingsUpdate) {
    if (!activeVm) return;
    updateSingleVm(activeVm.id, (curr) => updateVmHardware(curr, patch));
    setSettingsModalOpen(false);
    logVmrcTask(activeVm.name, '가상머신 하드웨어 설정 편집', activeVm.group);
    notify(`${activeVm.name} 하드웨어 설정이 저장되었습니다.`);
  }

  function handleCreateSnapshot(name: string, description: string) {
    if (!activeVm) return;
    const nowStr = '2026-11-19 22:45';
    updateSingleVm(activeVm.id, (curr) =>
      createSnapshot(curr, name, description, nowStr)
    );
    logVmrcTask(activeVm.name, `스냅샷 생성 (${name})`, activeVm.group);
    notify(`스냅샷 '${name}'이(가) 생성되었습니다.`);
  }

  function handleRevertSnapshot(snapshotId: string) {
    if (!activeVm) return;
    updateSingleVm(activeVm.id, (curr) => revertToSnapshot(curr, snapshotId));
    setSnapshotModalOpen(false);
    logVmrcTask(activeVm.name, '스냅샷 상태 복원', activeVm.group);
    notify(`${activeVm.name} 상태를 선택한 스냅샷으로 복원했습니다.`);
  }

  function handleCreateNewVm(data: {
    name: string;
    osFamily: OsFamily;
    group: 'local' | 'vcenter';
    memoryGb: number;
    nvmeDiskGb: number;
  }) {
    const newId = `vm-${Date.now()}`;
    const safeFileName = data.name.replace(/\s+/g, '_');
    const newVm: VirtualMachine = {
      id: newId,
      name: data.name,
      group: data.group,
      osFamily: data.osFamily,
      powerState: 'poweredOn',
      consoleStage: 'booting',
      metrics: { cpuPercent: 18, memoryPercent: 34, diskPercent: 12 },
      baseMetrics: { cpuPercent: 18, memoryPercent: 34, diskPercent: 12 },
      hardware: {
        memoryGb: data.memoryGb,
        processors: 1,
        coresPerProcessor: 4,
        nvmeDiskGb: data.nvmeDiskGb,
        sataDvdIso:
          data.osFamily === 'ubuntu'
            ? 'ubuntu-24.04.1-live-server-amd64.iso'
            : 'ko-kr_windows_11_24h2_x64.iso',
        networkAdapter: 'NAT',
        usbController: 'USB 3.2',
        soundCard: 'HD 오디오',
        display: '자동 감지 (1GB vGPU)',
        tpmChip: '2.0',
      },
      notes: '새로 생성된 가상 머신 인스턴스',
      ipAddresses: ['192.168.1.95'],
      dnsName: '알 수 없음',
      compatibility: 'Workstation 18',
      configPath:
        data.group === 'local'
          ? `D:\\VMs\\${safeFileName}\\${safeFileName}.vmx`
          : `[nvme-ds01] ${safeFileName}/${safeFileName}.vmx`,
      tags: [{ id: `tag-${Date.now()}`, label: '신규', tone: 'emerald' }],
      snapshots: [],
    };

    setVms((prev) => [newVm, ...prev]);
    setOpenTabIds((prev) => [...prev, newId]);
    setActiveTabId(newId);
    setCreateVmModalOpen(false);
    logVmrcTask(newVm.name, '새 가상머신 생성', newVm.group);
    notify(`새 가상 머신 '${newVm.name}'이(가) 생성되었습니다.`);
  }

  return (
    <div
      data-testid="vmrc-workspace"
      className="h-full w-full overflow-hidden flex flex-col bg-[#f1f5f9] text-slate-900 dark:bg-[#090a0d] dark:text-[#e5e7eb]"
    >
      {/* Embedded VMRC Breadcrumb Strip */}
      <div className="h-7 px-3 flex items-center justify-between gap-2 border-b bg-slate-100/90 border-slate-200/80 dark:bg-[#0d0f14] dark:border-white/[0.06] text-[11px] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onReturnToInventory}
            className="inline-flex items-center gap-1 text-sky-600 hover:underline dark:text-sky-400 font-medium shrink-0"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>인벤토리로 돌아가기</span>
          </button>
          <span className="text-slate-300 dark:text-white/15">/</span>
          <span className="text-slate-600 dark:text-slate-400 truncate">
            KLIC Aramid VMRC 원격 콘솔
            {contextBanner ? ` · ${contextBanner}` : ''}
          </span>
        </div>
        <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-mono">
          WS-VMRC · TLS 1.3
        </span>
      </div>

      {/* VMRC Top Menu & Hardware Toolbar */}
      <TopMenuBar
        activeVm={activeVm}
        theme={theme}
        onToggleTheme={onToggleTheme}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        consoleMode={consoleView.mode}
        onChangeConsoleMode={handleChangeConsoleMode}
        stretchDisplay={stretchDisplay}
        onToggleStretchDisplay={() => setStretchDisplay((prev) => !prev)}
        privacyMask={privacyMask}
        onTogglePrivacyMask={() => setPrivacyMask((prev) => !prev)}
        terminalOpen={terminalOpen}
        onToggleTerminal={() => setTerminalOpen((prev) => !prev)}
        onTogglePower={() => handleTogglePower()}
        onSuspendVm={handleSuspendActiveVm}
        onRestartVm={handleRestartActiveVm}
        onSendCtrlAltDel={handleSendCtrlAltDel}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenSnapshots={() => setSnapshotModalOpen(true)}
        onOpenCreateVm={() => setCreateVmModalOpen(true)}
        onGoHome={() => setActiveTabId('home')}
        onShowAbout={() => setAboutModalOpen(true)}
        embedded
      />

      {/* Body Split: Left VM Library Sidebar + Right Tabbed Dashboard */}
      <div className="flex-1 flex min-h-0">
        {sidebarOpen && (
          <LeftSidebar
            vms={filteredSidebarVms}
            activeTabId={activeTabId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeTagFilter={activeTagFilter}
            onClearTagFilter={() => setActiveTagFilter(null)}
            onSelectVm={handleSelectVm}
          />
        )}

        {/* Right Workspace Container */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#f1f5f9] dark:bg-[#090a0d] relative">
          {/* Tab Strip */}
          <div
            role="tablist"
            aria-label="열려 있는 가상 머신 탭"
            className="h-9 flex items-end gap-0.5 px-2 pt-1 overflow-x-auto no-scrollbar select-none shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTabId === 'home'}
              aria-label="홈 요약 탭"
              onClick={() => setActiveTabId('home')}
              className={`h-8 px-2.5 rounded-t-lg inline-flex items-center justify-center transition-colors shrink-0 ${
                activeTabId === 'home'
                  ? 'bg-white text-slate-900 dark:bg-[#16191e] dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-white/[0.04]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
            </button>

            {openTabIds.map((tabId) => {
              const tabVm = vms.find((v) => v.id === tabId);
              if (!tabVm) return null;
              const isActive = activeTabId === tabId;

              return (
                <div
                  key={tabId}
                  className={`h-8 rounded-t-lg inline-flex items-center transition-colors shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-950 font-medium shadow-2xs dark:bg-[#16191e] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTabId(tabId)}
                    className="h-full pl-3 pr-1.5 inline-flex items-center gap-2 text-xs whitespace-nowrap"
                  >
                    <VmTreeItemIcon
                      osFamily={tabVm.osFamily}
                      powerState={tabVm.powerState}
                    />
                    <span className="max-w-[140px] truncate">{tabVm.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(tabId, e)}
                    aria-label={`${tabVm.name} 탭 닫기`}
                    className="mr-1.5 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-white/15 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setCreateVmModalOpen(true)}
              aria-label="새 가상 머신 추가"
              title="새 가상 머신 만들기"
              className="h-7 w-7 mb-0.5 ml-0.5 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-white/[0.06] transition-colors shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right Main Dashboard Surface */}
          <div className="flex-1 flex flex-col min-h-0 rounded-tl-xl border-t border-l bg-white border-slate-200/90 dark:bg-[#16191e] dark:border-white/[0.04] overflow-hidden">
            {activeVm ? (
              <VmDashboardPanel
                key={activeVm.id}
                vm={activeVm}
                consoleMode={consoleView.mode}
                isDetachedForThisVm={
                  consoleView.mode === 'detached' &&
                  consoleView.detachedVmId === activeVm.id
                }
                onChangeConsoleMode={handleChangeConsoleMode}
                onFocusDetachedWindow={handleCenterDetachedWindow}
                stretchDisplay={stretchDisplay}
                privacyMask={privacyMask}
                onDisablePrivacyMask={() => setPrivacyMask(false)}
                terminalOpen={terminalOpen}
                onCloseTerminal={() => setTerminalOpen(false)}
                activeTagFilter={activeTagFilter}
                onToggleTagFilter={(label) =>
                  setActiveTagFilter((curr) =>
                    curr?.toLowerCase() === label.toLowerCase() ? null : label
                  )
                }
                onTogglePower={() => handleTogglePower(activeVm.id)}
                onOpenSettings={() => setSettingsModalOpen(true)}
                onUpdateNotes={(notes) => {
                  updateSingleVm(activeVm.id, (curr) => ({ ...curr, notes }));
                  notify('메모가 업데이트되었습니다.');
                }}
                onAddTag={(label: string, tone: TagTone) => {
                  updateSingleVm(activeVm.id, (curr) =>
                    addTagToVm(curr, label, tone)
                  );
                }}
                onToggleBootStage={() =>
                  updateSingleVm(activeVm.id, (curr) => ({
                    ...curr,
                    consoleStage:
                      curr.consoleStage === 'booting' ? 'ready' : 'booting',
                  }))
                }
              />
            ) : (
              <HomeOverview
                vms={vms}
                onSelectVm={handleSelectVm}
                onToggleVmPower={(vmId) => handleTogglePower(vmId)}
                onOpenCreateVm={() => setCreateVmModalOpen(true)}
              />
            )}
          </div>

          {/* Quiet Action Feedback Banner */}
          {statusBanner && (
            <div
              role="status"
              aria-live="polite"
              className="fixed bottom-4 right-5 z-50 px-3.5 py-2 rounded-lg text-xs font-medium shadow-lg border bg-slate-900 text-white border-slate-700 dark:bg-[#252b36] dark:text-slate-100 dark:border-white/10"
            >
              {statusBanner}
            </div>
          )}
        </main>
      </div>

      {/* Fullscreen Console Overlay */}
      {consoleView.mode === 'fullscreen' && activeVm && (
        <div
          data-testid="fullscreen-console-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${activeVm.name} 전체화면 콘솔`}
          className="fixed inset-0 z-50 flex flex-col bg-black text-white"
        >
          <div className="h-11 px-4 flex items-center justify-between gap-3 bg-[#101319] border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <OsHeaderGlyph osFamily={activeVm.osFamily} className="w-4 h-4 text-white shrink-0" />
              <span className="text-xs font-semibold truncate">{activeVm.name}</span>
              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                · 전체화면 콘솔 ({getPowerStateLabelKo(activeVm.powerState)})
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleChangeConsoleMode('workspace')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-200 bg-white/10 hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <PanelRightOpen className="w-3.5 h-3.5" />
                <span>사이드바 제외</span>
              </button>
              <button
                type="button"
                onClick={() => handleChangeConsoleMode('detached')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-200 bg-white/10 hover:bg-white/15 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>외부 분리</span>
              </button>
              <button
                type="button"
                onClick={() => handleChangeConsoleMode('split')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>전체화면 종료 (ESC)</span>
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col">
            <GuestConsole
              vm={activeVm}
              consoleMode="fullscreen"
              hideModeBar
              stretchDisplay
              privacyMask={privacyMask}
              onDisablePrivacyMask={() => setPrivacyMask(false)}
              terminalOpen={terminalOpen}
              onCloseTerminal={() => setTerminalOpen(false)}
              onTogglePower={() => handleTogglePower(activeVm.id)}
              onToggleBootStage={() =>
                updateSingleVm(activeVm.id, (curr) => ({
                  ...curr,
                  consoleStage:
                    curr.consoleStage === 'booting' ? 'ready' : 'booting',
                }))
              }
              onChangeConsoleMode={handleChangeConsoleMode}
            />
          </div>
        </div>
      )}

      {/* Detached Floating External Console Window */}
      {consoleView.mode === 'detached' && detachedVm && (
        <DetachedConsoleWindow
          vm={detachedVm}
          rect={detachedRect}
          onChangeRect={setDetachedRect}
          stretchDisplay={stretchDisplay}
          privacyMask={privacyMask}
          onDisablePrivacyMask={() => setPrivacyMask(false)}
          terminalOpen={terminalOpen}
          onCloseTerminal={() => setTerminalOpen(false)}
          onTogglePower={() => handleTogglePower(detachedVm.id)}
          onToggleBootStage={() =>
            updateSingleVm(detachedVm.id, (curr) => ({
              ...curr,
              consoleStage:
                curr.consoleStage === 'booting' ? 'ready' : 'booting',
            }))
          }
          onChangeConsoleMode={handleChangeConsoleMode}
        />
      )}

      {/* Modals */}
      {settingsModalOpen && activeVm && (
        <EditVmSettingsModal
          vm={activeVm}
          onClose={() => setSettingsModalOpen(false)}
          onSave={handleSaveHardware}
        />
      )}

      {snapshotModalOpen && activeVm && (
        <SnapshotModal
          vm={activeVm}
          onClose={() => setSnapshotModalOpen(false)}
          onCreateSnapshot={handleCreateSnapshot}
          onRevertSnapshot={handleRevertSnapshot}
        />
      )}

      {createVmModalOpen && (
        <CreateVmModal
          onClose={() => setCreateVmModalOpen(false)}
          onCreate={handleCreateNewVm}
        />
      )}

      {aboutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-about-title"
        >
          <div className="w-full max-w-sm rounded-xl border shadow-xl p-5 bg-white border-slate-200 text-slate-900 dark:bg-[#1a1d24] dark:border-white/10 dark:text-slate-100 space-y-3">
            <h2 id="modal-about-title" className="text-base font-bold">
              KLIC Aramid · VMRC 원격 콘솔
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              KLIC Aramid 클라우드 가상화 포탈에 통합된 VMRC 원격 콘솔 모듈입니다. 게스트 성능 지표, 하드웨어 구성, 스냅샷, 4가지 화면 모드를 지원하며 모든 작업이 포탈 최근 태스크에 자동 기록됩니다.
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setAboutModalOpen(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
