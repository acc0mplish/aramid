import React, { useState, useEffect } from 'react';
import { INITIAL_VMS, INITIAL_OPEN_TABS } from './data/initialVms';
import {
  PORTAL_INVENTORY_NODES,
  INITIAL_PORTAL_TASKS,
  MULTI_INFRA_PROVIDERS,
  INITIAL_DURABLE_TASKS,
} from './data/portalData';
import type { VirtualMachine } from './utils/vmState';
import {
  approveOrRejectDurableTask,
  enqueueDurableTask,
  prependPortalTask,
  resolveVmrcTargetId,
  type DurableTaskItem,
  type InventoryNode,
  type PortalNavId,
  type PortalTask,
  type ProviderConnectionItem,
  type ProviderFamily,
} from './utils/portalState';
import { INITIAL_PEER_STATE } from './data/userPortalData';
import {
  addCustomWorkspaceTab,
  closeWorkspaceTab,
  type PortalPeerState,
  type WorkspaceBottomTab,
} from './utils/userPortalState';
import { PortalShell } from './components/PortalShell';
import { InventoryView } from './components/InventoryView';
import { ProvidersView } from './components/ProvidersView';
import { TasksApprovalView } from './components/TasksApprovalView';
import { VmrcWorkspace } from './components/VmrcWorkspace';
import { PortalModuleView } from './components/PortalModuleView';
import { UserPortalView } from './components/UserPortalView';
import { WorkspaceTabBar } from './components/WorkspaceTabBar';

const INITIAL_BOTTOM_TABS: WorkspaceBottomTab[] = [
  {
    id: 'admin-portal',
    kind: 'admin-portal',
    label: '관리자',
    pinned: true,
  },
  {
    id: 'user-portal',
    kind: 'user-portal',
    label: '사용자',
    pinned: true,
  },
  {
    id: 'vmrc-screen',
    kind: 'vmrc',
    label: '콘솔',
    pinned: true,
  },
];

function getTimestampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}. ${pad(now.getMonth() + 1)}. ${pad(
    now.getDate()
  )}. ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('vm-dashboard-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'light';
  });

  // Bottom Workspace Screen Tabs
  const [bottomTabs, setBottomTabs] = useState<WorkspaceBottomTab[]>(INITIAL_BOTTOM_TABS);
  const [activeBottomTabId, setActiveBottomTabId] = useState<string>('user-portal');

  // Admin Portal State (V2 Multi-Infrastructure Control Plane)
  const [activeNav, setActiveNav] = useState<PortalNavId>('inventory');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('proxmox');
  const [inventoryProviderFilter, setInventoryProviderFilter] = useState<ProviderFamily | 'all'>('proxmox');
  const [providers, setProviders] = useState<ProviderConnectionItem[]>(MULTI_INFRA_PROVIDERS);
  const [durableTasks, setDurableTasks] = useState<DurableTaskItem[]>(INITIAL_DURABLE_TASKS);
  const [tasks, setTasks] = useState<PortalTask[]>(INITIAL_PORTAL_TASKS);
  const [tasksDrawerOpen, setTasksDrawerOpen] = useState<boolean>(true);
  const [vmrcContextLabel, setVmrcContextLabel] = useState<string | null>(null);
  const [peerState, setPeerState] = useState<PortalPeerState>(INITIAL_PEER_STATE);

  // Embedded VMRC Workstation State (persisted across all portal tabs)
  const [vms, setVms] = useState<VirtualMachine[]>(INITIAL_VMS);
  const [openTabIds, setOpenTabIds] = useState<string[]>(INITIAL_OPEN_TABS);
  const [activeTabId, setActiveTabId] = useState<string>('win10-x64');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('vm-dashboard-theme', theme);
    } catch {
      // Ignore storage quota or sandbox errors
    }
  }, [theme]);

  const pendingApprovalCount = durableTasks.filter(
    (t) => t.status === 'awaiting_approval'
  ).length;

  function handleRecordTask(entry: Omit<PortalTask, 'id'>) {
    setTasks((prev) => prependPortalTask(prev, entry));
  }

  function handleEnqueueDurableTask(draft: {
    operation: string;
    operationLabel: string;
    resourceName: string;
    resourceUrn: string;
    providerType: ProviderFamily;
    riskLevel: 'low' | 'medium' | 'high';
    requiresApproval: boolean;
    idempotencyKey: string;
    providerHandle: string;
    requester: string;
    initialEventMessage: string;
  }) {
    const ts = getTimestampNow();
    const res = enqueueDurableTask(durableTasks, {
      operation: draft.operation,
      operationLabel: draft.operationLabel,
      resourceName: draft.resourceName,
      resourceUrn: draft.resourceUrn,
      providerType: draft.providerType,
      riskLevel: draft.riskLevel,
      approvalStatus: draft.requiresApproval ? 'pending' : 'not_required',
      status: draft.requiresApproval ? 'awaiting_approval' : 'succeeded',
      idempotencyKey: draft.idempotencyKey,
      providerHandle: draft.providerHandle,
      requester: draft.requester,
      createdAt: ts,
      initialEventMessage: draft.initialEventMessage,
    });
    if (res.outcome === 'created') {
      setDurableTasks(res.tasks);
      handleRecordTask({
        startTime: ts,
        endTime: ts,
        host: draft.resourceName,
        user: draft.requester,
        description: `${draft.operationLabel} (${res.task.uid})`,
        status: draft.requiresApproval ? 'WARN' : 'OK',
        cluster: draft.providerType,
      });
    }
    return { outcome: res.outcome, task: res.task };
  }

  function handleApproveDurableTask(taskUid: string) {
    const ts = getTimestampNow();
    const target = durableTasks.find((t) => t.uid === taskUid);
    setDurableTasks((prev) =>
      approveOrRejectDurableTask(prev, taskUid, 'approved', 'admin (root@pam)', ts)
    );
    if (target) {
      handleRecordTask({
        startTime: ts,
        endTime: ts,
        host: target.resourceName,
        user: 'admin (root@pam)',
        description: `승인 및 실행 완료 · ${target.operationLabel} (${target.uid})`,
        status: 'OK',
        cluster: target.providerType,
      });
    }
  }

  function handleRejectDurableTask(taskUid: string) {
    const ts = getTimestampNow();
    const target = durableTasks.find((t) => t.uid === taskUid);
    setDurableTasks((prev) =>
      approveOrRejectDurableTask(prev, taskUid, 'rejected', 'admin (root@pam)', ts)
    );
    if (target) {
      handleRecordTask({
        startTime: ts,
        endTime: ts,
        host: target.resourceName,
        user: 'admin (root@pam)',
        description: `승인 반려 · ${target.operationLabel} (${target.uid})`,
        status: 'WARN',
        cluster: target.providerType,
      });
    }
  }

  function handleValidateProvider(uid: string) {
    const ts = getTimestampNow();
    const conn = providers.find((p) => p.uid === uid);
    if (!conn) return;
    handleRecordTask({
      startTime: ts,
      endTime: ts,
      host: conn.routeUid,
      user: 'admin (root@pam)',
      description: `프로바이더 연결 검증 통과 · ${conn.name}`,
      status: 'OK',
      cluster: conn.networkZone,
    });
  }

  function handleSyncProvider(uid: string) {
    const ts = getTimestampNow();
    const conn = providers.find((p) => p.uid === uid);
    if (!conn) return;
    setProviders((prev) =>
      prev.map((p) => (p.uid === uid ? { ...p, lastSyncAt: ts, syncStatus: 'complete' } : p))
    );
    handleRecordTask({
      startTime: ts,
      endTime: ts,
      host: conn.routeUid,
      user: 'admin (root@pam)',
      description: `인벤토리 관측 세대 동기화 완료 · ${conn.name}`,
      status: 'OK',
      cluster: conn.networkZone,
    });
  }

  function handleInspectProviderInInventory(family: ProviderFamily) {
    setInventoryProviderFilter(family);
    const rootNode = PORTAL_INVENTORY_NODES.find(
      (n) => (n.providerFamily ?? 'proxmox') === family && n.type === 'root'
    );
    if (rootNode) {
      setSelectedNodeId(rootNode.id);
    }
    setActiveNav('inventory');
  }

  function handleOpenVmIdInVmrc(vmId?: string, label?: string, stayInAdminShell = false) {
    const targetId =
      vmId && vms.some((v) => v.id === vmId)
        ? vmId
        : activeTabId === 'home'
        ? 'win10-x64'
        : activeTabId;
    setOpenTabIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    setActiveTabId(targetId);
    setVmrcContextLabel(label ?? null);
    if (stayInAdminShell) {
      setActiveBottomTabId('admin-portal');
      setActiveNav('vmrc');
    } else {
      setActiveBottomTabId('vmrc-screen');
    }
  }

  function handleOpenNodeInVmrc(node?: InventoryNode) {
    if (!node) {
      handleOpenVmIdInVmrc(undefined, 'PROXMOX 통합 콘솔', true);
      return;
    }
    const targetId = resolveVmrcTargetId(
      node,
      vms.map((v) => v.id)
    );
    handleOpenVmIdInVmrc(
      targetId,
      `${node.clusterName ?? 'klic-dj-lta3'} / ${node.name}`,
      true
    );
  }

  function handleQuickJumpNode(node: InventoryNode) {
    setInventoryProviderFilter(node.providerFamily ?? 'proxmox');
    setSelectedNodeId(node.id);
    setActiveNav('inventory');
  }

  function handleAddBottomTab() {
    const res = addCustomWorkspaceTab(bottomTabs);
    setBottomTabs(res.tabs);
    setActiveBottomTabId(res.activeTabId);
  }

  function handleCloseBottomTab(tabId: string) {
    const res = closeWorkspaceTab(bottomTabs, activeBottomTabId, tabId);
    setBottomTabs(res.tabs);
    setActiveBottomTabId(res.activeTabId);
  }

  function handleIssuePairingCode() {
    const code = `ARAMID-PAIR-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const ts = getTimestampNow();
    setPeerState((prev) => ({
      ...prev,
      issuedPairingCode: code,
      issuedPairingExpiresAt: '10분 후 만료',
    }));
    handleRecordTask({
      startTime: ts,
      endTime: ts,
      host: 'aramid-core',
      user: 'admin (portal:manage)',
      description: `포털 사이트 일회용 연결 코드 발급 (${code} · 10분 유효)`,
      status: 'OK',
      cluster: 'portal-pairing',
    });
  }

  const activeBottomTab =
    bottomTabs.find((t) => t.id === activeBottomTabId) ?? bottomTabs[0];

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#f1f5f9] text-slate-900 dark:bg-[#0c0e12] dark:text-[#e5e7eb]">
      {/* Active Full-Screen Portal / Workspace Viewport */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {activeBottomTab.kind === 'admin-portal' && (
          <PortalShell
            activeNav={activeNav}
            onSelectNav={setActiveNav}
            theme={theme}
            onToggleTheme={toggleTheme}
            tasksDrawerOpen={tasksDrawerOpen}
            onToggleTasksDrawer={() => {
              if (activeNav !== 'inventory') {
                setActiveNav('inventory');
                setTasksDrawerOpen(true);
              } else {
                setTasksDrawerOpen((prev) => !prev);
              }
            }}
            inventoryNodes={PORTAL_INVENTORY_NODES}
            pendingApprovalCount={pendingApprovalCount}
            onQuickJumpNode={handleQuickJumpNode}
            onQuickOpenVmrc={handleOpenNodeInVmrc}
          >
            {activeNav === 'providers' && (
              <ProvidersView
                providers={providers}
                onValidateProvider={handleValidateProvider}
                onSyncProvider={handleSyncProvider}
                onInspectInInventory={handleInspectProviderInInventory}
                onOpenRoutes={() => setActiveNav('routes')}
                onRecordTask={handleRecordTask}
              />
            )}

            {activeNav === 'tasks' && (
              <TasksApprovalView
                tasks={durableTasks}
                onApproveTask={handleApproveDurableTask}
                onRejectTask={handleRejectDurableTask}
                onEnqueueTask={handleEnqueueDurableTask}
              />
            )}

            {activeNav === 'inventory' && (
              <InventoryView
                nodes={PORTAL_INVENTORY_NODES}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                providerFilter={inventoryProviderFilter}
                onChangeProviderFilter={setInventoryProviderFilter}
                tasks={tasks}
                tasksDrawerOpen={tasksDrawerOpen}
                onToggleTasksDrawer={() => setTasksDrawerOpen((prev) => !prev)}
                onOpenNodeInVmrc={handleOpenNodeInVmrc}
                onRecordTask={handleRecordTask}
                onEnqueueDurableTask={handleEnqueueDurableTask}
                onOpenTasksView={() => setActiveNav('tasks')}
              />
            )}

            {activeNav === 'vmrc' && (
              <VmrcWorkspace
                vms={vms}
                setVms={setVms}
                openTabIds={openTabIds}
                setOpenTabIds={setOpenTabIds}
                activeTabId={activeTabId}
                setActiveTabId={setActiveTabId}
                theme={theme}
                onToggleTheme={toggleTheme}
                onReturnToInventory={() => setActiveNav('inventory')}
                onRecordTask={handleRecordTask}
                contextBanner={vmrcContextLabel}
              />
            )}

            {activeNav !== 'inventory' &&
              activeNav !== 'vmrc' &&
              activeNav !== 'providers' &&
              activeNav !== 'tasks' && (
                <PortalModuleView
                  activeNav={activeNav}
                  onSelectNav={setActiveNav}
                  onOpenVmrc={(vmId) => handleOpenVmIdInVmrc(vmId, '포탈 빠른 진입', true)}
                  onRecordTask={handleRecordTask}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  peerState={peerState}
                  onIssuePairingCode={handleIssuePairingCode}
                  onUpdatePeerState={setPeerState}
                />
              )}
          </PortalShell>
        )}

        {(activeBottomTab.kind === 'user-portal' ||
          activeBottomTab.kind === 'custom-user-portal') && (
          <UserPortalView
            key={activeBottomTab.id}
            tabLabel={activeBottomTab.label}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenVmInVmrc={(vmrcId, label) =>
              handleOpenVmIdInVmrc(vmrcId, label, false)
            }
            onRecordAdminTask={handleRecordTask}
            onEnqueueDurableTask={handleEnqueueDurableTask}
            peerState={peerState}
            onUpdatePeerState={setPeerState}
          />
        )}

        {activeBottomTab.kind === 'vmrc' && (
          <VmrcWorkspace
            vms={vms}
            setVms={setVms}
            openTabIds={openTabIds}
            setOpenTabIds={setOpenTabIds}
            activeTabId={activeTabId}
            setActiveTabId={setActiveTabId}
            theme={theme}
            onToggleTheme={toggleTheme}
            onReturnToInventory={() => {
              setActiveBottomTabId('admin-portal');
              setActiveNav('inventory');
            }}
            onRecordTask={handleRecordTask}
            contextBanner={vmrcContextLabel ?? '독립 VMRC 워크스페이스'}
          />
        )}
      </div>

      {/* Bottom Portal Screen Switcher Tab Bar */}
      <WorkspaceTabBar
        tabs={bottomTabs}
        activeTabId={activeBottomTab.id}
        onSelectTab={setActiveBottomTabId}
        onAddTab={handleAddBottomTab}
        onCloseTab={handleCloseBottomTab}
      />
    </div>
  );
}
