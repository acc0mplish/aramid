import React, { useState, useRef, useEffect } from 'react';
import {
  Server,
  Folder,
  Database,
  Network,
  Cpu,
  Tag,
  Star,
  ChevronDown,
  ChevronRight,
  Building2,
  Play,
  AlertCircle,
  Monitor,
  Box,
  Check,
  ArrowDown,
  ArrowUp,
  MonitorPlay,
  RefreshCw,
  ShieldCheck,
  Terminal,
  Activity,
  Lock,
  ExternalLink,
  X,
  GitBranch,
  Eye,
  Code2,
  PlayCircle,
  KeyRound,
} from 'lucide-react';
import {
  filterInventoryNodes,
  sortPortalTasks,
  type DurableTaskItem,
  type InventoryFilterTab,
  type InventoryNode,
  type PortalTask,
  type ProviderFamily,
} from '../utils/portalState';
import { HEATMAP_TILES } from '../data/portalData';

interface InventoryViewProps {
  nodes: InventoryNode[];
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  providerFilter: ProviderFamily | 'all';
  onChangeProviderFilter: (family: ProviderFamily | 'all') => void;
  tasks: PortalTask[];
  tasksDrawerOpen: boolean;
  onToggleTasksDrawer: () => void;
  onOpenNodeInVmrc: (node: InventoryNode) => void;
  onRecordTask: (entry: Omit<PortalTask, 'id'>) => void;
  onEnqueueDurableTask?: (draft: {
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
  }) => { outcome: 'created' | 'idempotency_replayed' | 'resource_busy'; task: DurableTaskItem };
  onOpenTasksView?: () => void;
}

type DetailSubTab =
  | 'summary'
  | 'relations'
  | 'observations'
  | 'monitor'
  | 'operations'
  | 'permissions'
  | 'raw';

const PROVIDER_FILTER_PILLS: { id: ProviderFamily | 'all'; label: string }[] = [
  { id: 'proxmox', label: 'PROXMOX' },
  { id: 'vcenter', label: 'vCenter' },
  { id: 'cloudstack', label: 'CloudStack' },
  { id: 'kubernetes', label: 'K8s/K3s' },
  { id: 'aliyun', label: 'Aliyun' },
  { id: 'tencent', label: 'Tencent' },
  { id: 'all', label: '전체' },
];

const TREE_FILTER_TABS: {
  id: InventoryFilterTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'all', label: '전체 인벤토리', icon: Server },
  { id: 'folders', label: '폴더 보기', icon: Folder },
  { id: 'storage', label: '스토리지', icon: Database },
  { id: 'network', label: '네트워크', icon: Network },
  { id: 'clusters', label: '클러스터·호스트', icon: Cpu },
  { id: 'tags', label: '태그 지정 항목', icon: Tag },
  { id: 'favorites', label: '즐겨찾기', icon: Star },
];

const RBAC_ENTRIES = [
  {
    principal: 'root@pam',
    role: 'Administrator',
    scope: '/ (PROXMOX 전체)',
    propagate: '예',
    status: '활성',
  },
  {
    principal: 'admin@pve',
    role: 'PVEVMAdmin',
    scope: '/datacenter/klic-dj-lta3',
    propagate: '예',
    status: '활성',
  },
  {
    principal: 'devops-team@ldap',
    role: 'PVEVMUser + VMRC Console',
    scope: '/cluster/dev-klic-cloud',
    propagate: '예',
    status: '활성',
  },
  {
    principal: 'gpu-research@ldap',
    role: 'PVEVMUser',
    scope: '/vms/gpu-a4000',
    propagate: '아니오',
    status: '활성',
  },
];

function getTimestampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}. ${pad(now.getMonth() + 1)}. ${pad(
    now.getDate()
  )}. ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export function InventoryView({
  nodes,
  selectedNodeId,
  onSelectNode,
  providerFilter,
  onChangeProviderFilter,
  tasks,
  tasksDrawerOpen,
  onToggleTasksDrawer,
  onOpenNodeInVmrc,
  onRecordTask,
  onEnqueueDurableTask,
  onOpenTasksView,
}: InventoryViewProps) {
  const [filterTab, setFilterTab] = useState<InventoryFilterTab>('all');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    proxmox: true,
    'klic-dj-lta3': true,
    'dev-klic-cloud': true,
    'vc-root': true,
    'vc-dc01': true,
    'cs-root': true,
    'cs-zone-kr': true,
    'k8s-root': true,
    'k8s-cluster-dev': true,
    'aliyun-root': true,
    'tencent-root': true,
  });
  const [detailTab, setDetailTab] = useState<DetailSubTab>('summary');
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);
  const [taskSortDir, setTaskSortDir] = useState<'desc' | 'asc'>('desc');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [hoveredTileId, setHoveredTileId] = useState<string | null>(null);

  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(e.target as Node)) {
        setActionsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const t = setTimeout(() => setStatusNotice(null), 3200);
    return () => clearTimeout(t);
  }, [statusNotice]);

  const filteredNodes = filterInventoryNodes(
    nodes,
    '',
    activeTagFilter,
    filterTab,
    providerFilter
  );
  const selectedNode =
    filteredNodes.find((n) => n.id === selectedNodeId) ??
    nodes.find((n) => n.id === selectedNodeId) ??
    filteredNodes[0] ??
    nodes[0];

  const sortedTasks = sortPortalTasks(tasks, taskSortDir);

  function handleSelectProviderFamily(family: ProviderFamily | 'all') {
    onChangeProviderFilter(family);
    const matching = filterInventoryNodes(nodes, '', null, 'all', family);
    if (matching.length > 0) {
      const rootNode = matching.find((n) => n.type === 'root') ?? matching[0];
      onSelectNode(rootNode.id);
    }
  }

  function handleRunDurableOp(op: {
    operation: string;
    operationLabel: string;
    riskLevel: 'low' | 'medium' | 'high';
    requiresApproval: boolean;
  }) {
    if (!onEnqueueDurableTask) {
      triggerPortalAction(`${op.operationLabel} · ${selectedNode.name}`);
      return;
    }
    const providerType = selectedNode.providerFamily ?? 'proxmox';
    const res = onEnqueueDurableTask({
      operation: op.operation,
      operationLabel: op.operationLabel,
      resourceName: selectedNode.name,
      resourceUrn: selectedNode.externalUrn ?? `urn:${providerType}:node:${selectedNode.id}`,
      providerType,
      riskLevel: op.riskLevel,
      requiresApproval: op.requiresApproval,
      idempotencyKey: `idem-${selectedNode.id}-${Date.now().toString(36).slice(-5)}`,
      providerHandle:
        providerType === 'vcenter'
          ? `task-${Math.floor(40000 + Math.random() * 9000)} (vSphere)`
          : providerType === 'cloudstack'
          ? `cs-job-${Date.now().toString(16).slice(-8)}`
          : `UPID:${selectedNode.hostName ?? 'pve01'}:${Date.now().toString(16).slice(-6)}`,
      requester: 'admin (root@pam)',
      initialEventMessage: op.requiresApproval
        ? `${op.operation} 정책 평가 완료 — 승인 대기열(태스크 및 승인) 등록`
        : `${op.operation} 워커 즉시 실행 및 완료`,
    });

    if (res.outcome === 'resource_busy') {
      setStatusNotice(
        `409 resource_busy — ${selectedNode.name}에 활성 태스크(${res.task.uid})가 이미 진행 중입니다.`
      );
    } else if (op.requiresApproval) {
      setStatusNotice(
        `${op.operationLabel}이(가) 승인 대기열(${res.task.uid})에 등록되었습니다.`
      );
    } else {
      setStatusNotice(`${op.operationLabel} (${res.task.uid}) 실행 완료.`);
    }
  }

  function toggleExpand(id: string) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function triggerPortalAction(description: string, host = selectedNode.hostName ?? selectedNode.name) {
    const ts = getTimestampNow();
    onRecordTask({
      startTime: ts,
      endTime: ts,
      host,
      user: 'admin (root@pam)',
      description,
      status: 'OK',
      cluster: selectedNode.clusterName ?? 'dev-klic-cloud',
    });
    setStatusNotice(`${description} 작업이 완료되었습니다.`);
  }

  function renderTreeBranch(parentId: string | null, depth: number): React.ReactNode {
    const children = filteredNodes.filter((n) => n.parentId === parentId);
    if (children.length === 0) return null;

    return children.map((node) => {
      const hasChildren = filteredNodes.some((n) => n.parentId === node.id);
      const isExpanded = expandedIds[node.id] ?? true;
      const isSelected = node.id === selectedNode.id;

      return (
        <React.Fragment key={node.id}>
          <div
            style={{ paddingLeft: `${depth * 10 + 6}px` }}
            className={`group flex items-center gap-1 pr-1.5 py-[3.5px] rounded-md text-[11.5px] transition-colors ${
              isSelected
                ? 'bg-sky-500/15 text-sky-900 font-medium dark:bg-[#232730] dark:text-white'
                : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/[0.04]'
            }`}
          >
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleExpand(node.id)}
                aria-label={`${node.name} 펼치기/접기`}
                className="w-3.5 h-3.5 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 shrink-0"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
            ) : (
              <span className="w-3.5 shrink-0" aria-hidden="true" />
            )}

            <button
              type="button"
              onClick={() => onSelectNode(node.id)}
              className="flex-1 min-w-0 flex items-center gap-1.5 text-left"
            >
              {/* Node Type / Status Icon */}
              {node.type === 'root' && (
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                  ✕
                </span>
              )}
              {node.type === 'datacenter' && (
                <Building2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              )}
              {node.type === 'cluster' && (
                <Network className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              )}
              {node.type === 'host' && (
                <Server className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              )}
              {node.type === 'storage' && (
                <Database className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400 shrink-0" />
              )}
              {node.type === 'network' && (
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
              )}
              {(node.type === 'vm' || node.type === 'container') && (
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  {node.status === 'warning' && (
                    <AlertCircle className="w-3 h-3 text-amber-400 shrink-0" />
                  )}
                  <span className="w-3 h-3 rounded-full bg-emerald-500/20 text-emerald-500 inline-flex items-center justify-center">
                    <Play className="w-1.5 h-1.5 fill-current ml-[1px]" />
                  </span>
                  {node.type === 'container' ? (
                    <Box className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                  ) : (
                    <Monitor className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                  )}
                </span>
              )}

              <span className="truncate">{node.name}</span>

              {typeof node.countBadge === 'number' && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                  ({node.countBadge})
                </span>
              )}

              {node.hasGpu && (
                <span
                  title="GPU 패스스루 연결됨"
                  className="inline-flex items-center gap-1 ml-0.5 shrink-0"
                >
                  <Monitor className="w-3 h-3 text-slate-400" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </span>
              )}

              {node.tagColors && node.tagColors.length > 0 && !node.hasGpu && (
                <span className="inline-flex items-center gap-1 ml-0.5 shrink-0">
                  {node.tagColors.map((color, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2 rounded-full ${
                        color === 'blue'
                          ? 'bg-indigo-400'
                          : color === 'purple'
                          ? 'bg-fuchsia-400'
                          : 'bg-emerald-400'
                      }`}
                    />
                  ))}
                </span>
              )}
            </button>

            {(node.type === 'vm' || node.type === 'container') && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenNodeInVmrc(node);
                }}
                title={`${node.name} VMRC 콘솔 열기`}
                aria-label={`${node.name} VMRC 콘솔 열기`}
                className="hidden group-hover:inline-flex focus:inline-flex p-0.5 rounded text-sky-600 hover:bg-sky-500/15 dark:text-sky-400 shrink-0"
              >
                <MonitorPlay className="w-3 h-3" />
              </button>
            )}
          </div>

          {hasChildren && isExpanded && renderTreeBranch(node.id, depth + 1)}
        </React.Fragment>
      );
    });
  }

  const isProxmoxAggregate =
    (selectedNode.providerFamily ?? 'proxmox') === 'proxmox' &&
    (selectedNode.type === 'root' ||
      selectedNode.type === 'datacenter' ||
      selectedNode.type === 'cluster');

  const isAggregateNode =
    selectedNode.type === 'root' ||
    selectedNode.type === 'datacenter' ||
    selectedNode.type === 'cluster';

  const parentNode = selectedNode.parentId
    ? nodes.find((n) => n.id === selectedNode.parentId) ?? null
    : null;
  const childNodes = nodes.filter((n) => n.parentId === selectedNode.id);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#f1f5f9] dark:bg-[#0c0e12] relative">
      {/* Page Title Strip */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-white">
            인벤토리
          </h1>
          {activeTagFilter && (
            <button
              type="button"
              onClick={() => setActiveTagFilter(null)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-sky-500/15 text-sky-700 hover:bg-sky-500/25 dark:text-sky-300"
            >
              <span>태그: {activeTagFilter}</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium"
          >
            {statusNotice}
          </div>
        )}
      </div>

      {/* Main Split Workspace: Left Proxmox Tree + Right Detail Pane */}
      <div className="flex-1 min-h-0 flex gap-3 px-4 pb-2 overflow-hidden">
        {/* Left Tree Pane */}
        <section
          aria-label="인벤토리 계층 트리"
          className="w-[224px] sm:w-[244px] lg:w-[260px] shrink-0 flex flex-col rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] overflow-hidden"
        >
          {/* Multi-Provider Scope Switcher (V2 Control Plane) */}
          <div
            role="tablist"
            aria-label="프로바이더 패밀리 필터"
            className="flex flex-wrap items-center gap-1 px-1.5 py-1.5 border-b border-slate-200/80 dark:border-white/[0.07] shrink-0 bg-slate-50/70 dark:bg-[#101318]"
          >
            {PROVIDER_FILTER_PILLS.map((p) => {
              const active = providerFilter === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectProviderFamily(p.id)}
                  className={`px-1.5 py-0.5 rounded text-[10.5px] font-medium whitespace-nowrap ${
                    active
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/80 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* 7 Tree Filter Icon Tabs */}
          <div
            role="tablist"
            aria-label="인벤토리 트리 필터"
            className="grid grid-cols-7 border-b border-slate-200/80 dark:border-white/[0.07] shrink-0"
          >
            {TREE_FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  title={tab.label}
                  aria-label={tab.label}
                  onClick={() => setFilterTab(tab.id)}
                  className={`h-8 flex items-center justify-center border-b-2 transition-colors ${
                    isActive
                      ? 'border-sky-500 text-sky-600 dark:text-sky-400 bg-sky-500/[0.06]'
                      : 'border-transparent text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          {/* Scrollable Tree List (Hidden Scrollbar) */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-1.5 space-y-0.5">
            {renderTreeBranch(null, 0)}
          </div>
        </section>

        {/* Right Detail Workspace */}
        <section className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          {/* Selected Entity Header + Actions + Sub-tabs */}
          <div className="shrink-0">
            <div className="flex items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                <h2 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white truncate">
                  {selectedNode.name}
                </h2>
                <span className="h-3.5 w-px bg-slate-300 dark:bg-white/15 mx-0.5 shrink-0" />

                {/* 동작 v Dropdown */}
                <div ref={actionsRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setActionsMenuOpen((prev) => !prev)}
                    aria-expanded={actionsMenuOpen}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/[0.07] transition-colors"
                  >
                    <span>동작</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {actionsMenuOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full mt-1 w-52 py-1 rounded-lg border shadow-xl bg-white border-slate-200 text-slate-800 dark:bg-[#181c23] dark:border-white/10 dark:text-slate-200 z-40"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActionsMenuOpen(false);
                          onOpenNodeInVmrc(selectedNode);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/[0.07] text-sky-700 dark:text-sky-300 font-medium"
                      >
                        <MonitorPlay className="w-3.5 h-3.5" />
                        <span>VMRC 원격 콘솔 열기</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActionsMenuOpen(false);
                          triggerPortalAction(`인벤토리 동기화 · ${selectedNode.name}`);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/[0.07]"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>인벤토리 상태 새로고침</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActionsMenuOpen(false);
                          triggerPortalAction(`HA 페일오버 점검 · ${selectedNode.name}`);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/[0.07]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>클러스터 쿼럼·HA 점검</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Direct VMRC Console Launch CTA */}
              <button
                type="button"
                onClick={() => onOpenNodeInVmrc(selectedNode)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors bg-white border-slate-200 text-sky-700 hover:bg-sky-50 dark:bg-[#171b22] dark:border-sky-500/30 dark:text-sky-300 dark:hover:bg-sky-500/15 shrink-0"
              >
                <MonitorPlay className="w-3.5 h-3.5" />
                <span>VMRC 콘솔 열기</span>
              </button>
            </div>

            {/* Sub-tabs (§17.1 Common Resource Detail Shell) */}
            <div
              role="tablist"
              aria-label="리소스 세부 탭"
              className="flex items-center gap-4 border-b border-slate-200/90 dark:border-white/[0.08] text-xs overflow-x-auto no-scrollbar"
            >
              {(
                [
                  { id: 'summary', label: '요약' },
                  { id: 'relations', label: '관계' },
                  { id: 'observations', label: '관측' },
                  { id: 'monitor', label: '모니터' },
                  { id: 'operations', label: '작업' },
                  { id: 'permissions', label: '권한' },
                  { id: 'raw', label: '원시 데이터' },
                ] as { id: DetailSubTab; label: string }[]
              ).map((tab) => {
                const isActive = detailTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setDetailTab(tab.id)}
                    className={`pb-2 border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'border-sky-500 text-sky-600 dark:text-sky-400 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Detail Content Area (Hidden Scrollbar) */}
          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pt-2.5 pb-1.5 space-y-2.5">
            {detailTab === 'summary' && isProxmoxAggregate && (
              <>
                {/* Row 1: 3 Equal Cards */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-2.5">
                  {/* Card 1: Proxmox VE 세부 정보 */}
                  <div className="rounded-lg border p-3 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                      Proxmox VE 세부 정보
                    </h3>
                    <dl className="space-y-1.5 text-[12px]">
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">하이바이저</dt>
                        <dd className="text-slate-800 dark:text-slate-200 space-y-1 tabular-nums">
                          <div>Proxmox VE 9.2.27 (4)</div>
                          <div>Proxmox VE 9.2.26 (3)</div>
                          <div>Proxmox VE 9.2.2 (3)</div>
                        </dd>
                      </div>
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">데이터센터</dt>
                        <dd className="text-slate-800 dark:text-slate-200 tabular-nums">1</dd>
                      </div>
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">클러스터</dt>
                        <dd className="text-slate-800 dark:text-slate-200 tabular-nums">3</dd>
                      </div>
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">호스트</dt>
                        <dd className="text-slate-800 dark:text-slate-200 tabular-nums">10</dd>
                      </div>
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">가상머신</dt>
                        <dd className="text-slate-800 dark:text-slate-200 tabular-nums">21</dd>
                      </div>
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">컨테이너</dt>
                        <dd className="text-slate-800 dark:text-slate-200 tabular-nums">2</dd>
                      </div>
                      <div className="grid grid-cols-[88px_1fr] gap-2">
                        <dt className="text-slate-500 dark:text-slate-400">템플릿</dt>
                        <dd className="text-slate-800 dark:text-slate-200 tabular-nums">1</dd>
                      </div>
                    </dl>
                  </div>

                  {/* Card 2: 가상머신/컨테이너 Heatmap */}
                  <div className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] flex flex-col">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                      가상머신/컨테이너
                    </h3>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mb-3 tabular-nums">
                      가상머신/컨테이너 23개 · 평균 4% · 과열 0개
                    </p>
                    <div className="grid grid-cols-12 gap-1.5">
                      {HEATMAP_TILES.map((tile) => {
                        const isHigh = tile.value >= 10;
                        const isMid = tile.value >= 4 && tile.value < 10;
                        const tileColor = isHigh
                          ? 'bg-[#189b51] hover:bg-[#1fb35f] text-white'
                          : isMid
                          ? 'bg-[#15803d] hover:bg-[#1a984a] text-white'
                          : 'bg-[#146c37] hover:bg-[#198544] text-emerald-50';
                        return (
                          <button
                            key={tile.nodeId}
                            type="button"
                            onMouseEnter={() => setHoveredTileId(tile.nodeId)}
                            onMouseLeave={() => setHoveredTileId(null)}
                            onClick={() => onSelectNode(tile.nodeId)}
                            title={`${tile.label} (${tile.host}) — CPU ${tile.value}% (클릭하여 상세 보기)`}
                            aria-label={`${tile.label} CPU ${tile.value}%`}
                            className={`h-7 rounded-[4px] text-[11px] font-bold tabular-nums flex items-center justify-center transition-transform hover:scale-105 ${tileColor}`}
                          >
                            {tile.value}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-auto pt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <span className="truncate">
                        {hoveredTileId
                          ? (() => {
                              const t = HEATMAP_TILES.find((x) => x.nodeId === hoveredTileId);
                              return t ? `${t.label} (${t.host}) · CPU ${t.value}%` : '';
                            })()
                          : '타일을 클릭해 VM 상세 확인 또는 VMRC로 이동'}
                      </span>
                    </div>
                  </div>

                  {/* Card 3: 용량 및 사용량 */}
                  <div className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] flex flex-col">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-3">
                      용량 및 사용량
                    </h3>
                    <div className="space-y-3.5 text-[11.5px] tabular-nums">
                      {/* CPU */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-slate-800 dark:text-slate-200">CPU</span>
                          <span className="text-slate-500 dark:text-slate-400">96.75% 사용 가능</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-[#2a2f38] overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: '4.5%' }} />
                        </div>
                        <div className="flex items-center justify-between mt-1 text-slate-500 dark:text-slate-400">
                          <span>3.25% 사용됨</span>
                          <span>132 코어 용량</span>
                        </div>
                      </div>

                      {/* 메모리 */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-slate-800 dark:text-slate-200">메모리</span>
                          <span className="text-slate-500 dark:text-slate-400">74.99% 사용 가능</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-[#2a2f38] overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: '25.01%' }} />
                        </div>
                        <div className="flex items-center justify-between mt-1 text-slate-500 dark:text-slate-400">
                          <span>223.97 GB 사용됨</span>
                          <span>895.46 GB 용량</span>
                        </div>
                      </div>

                      {/* 스토리지 */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-slate-800 dark:text-slate-200">스토리지</span>
                          <span className="text-slate-500 dark:text-slate-400">93.66% 사용 가능</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-[#2a2f38] overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: '6.34%' }} />
                        </div>
                        <div className="flex items-center justify-between mt-1 text-slate-500 dark:text-slate-400">
                          <span>396.98 GB 사용됨</span>
                          <span>6.11 TB 용량</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto pt-2.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setDetailTab('monitor')}
                        className="text-[11.5px] font-medium text-sky-600 hover:underline dark:text-sky-400"
                      >
                        통계 보기
                      </button>
                    </div>
                  </div>
                </div>

                {/* Row 2: 데이터센터 + 데이터센터 현황 */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-2.5">
                  {/* Card 4: 데이터센터 Table */}
                  <div className="rounded-lg border p-3 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      데이터센터
                    </h3>
                    <div className="overflow-x-auto no-scrollbar rounded border border-slate-200/80 dark:border-white/[0.06]">
                      <table className="w-full text-[11px] text-left">
                        <thead className="bg-slate-50 text-slate-500 dark:bg-[#1b1f26] dark:text-slate-400">
                          <tr>
                            <th className="py-2 px-2 font-medium whitespace-nowrap">데이터센터 ↑</th>
                            <th className="py-2 px-2 font-medium whitespace-nowrap">클러스터</th>
                            <th className="py-2 px-2 font-medium whitespace-nowrap">호스트</th>
                            <th className="py-2 px-2 font-medium whitespace-nowrap">가상머신/컨테이너</th>
                            <th className="py-2 px-2 font-medium whitespace-nowrap">HA 보호</th>
                            <th className="py-2 px-2 font-medium whitespace-nowrap">업데이트</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] tabular-nums">
                          <tr className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                            <td className="py-2 px-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => onSelectNode('klic-dj-lta3')}
                                className="text-sky-600 hover:underline dark:text-sky-400 font-medium"
                              >
                                klic-dj-lta3
                              </button>
                            </td>
                            <td className="py-2 px-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">3</td>
                            <td className="py-2 px-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">10 / 10</td>
                            <td className="py-2 px-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">23 / 23 실행</td>
                            <td className="py-2 px-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">23 / 23</td>
                            <td className="py-2 px-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  triggerPortalAction('데이터센터 패키지 업데이트 확인 · klic-dj-lta3', 'klic-dj-lta3')
                                }
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-medium whitespace-nowrap bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300 hover:bg-amber-500/25"
                              >
                                <span>! 업데이트 필요</span>
                              </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Card 5: 데이터센터 현황 */}
                  <div className="rounded-lg border p-3 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      데이터센터 현황
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[12px] tabular-nums">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">클러스터</span>
                          <span className="text-slate-800 dark:text-slate-200">3</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">쿼럼 정상</span>
                          <span className="text-slate-800 dark:text-slate-200">3 / 3</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">HA 사용</span>
                          <span className="text-slate-800 dark:text-slate-200">1 / 3</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">버전 일치</span>
                          <span className="text-slate-800 dark:text-slate-200">3 / 3</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">라이브 마이그레이션</span>
                          <span className="text-slate-800 dark:text-slate-200">11</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">업데이트 대기 호스트</span>
                          <button
                            type="button"
                            onClick={() =>
                              triggerPortalAction('업데이트 대기 호스트 10대 패치 점검', 'klic-dj-lta3')
                            }
                            className="text-sky-600 hover:underline dark:text-sky-400 font-medium"
                          >
                            10
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">재부팅 필요</span>
                          <span className="text-slate-800 dark:text-slate-200">9</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">구독 활성</span>
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                            ! 0 / 10
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">인증서 만료 임박</span>
                          <span className="text-slate-800 dark:text-slate-200">0</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 dark:text-slate-400">유지 보수 모드</span>
                          <span className="text-slate-800 dark:text-slate-200">0</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 3: 관련 개체 + 태그 */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-2.5">
                  {/* 관련 개체 */}
                  <div className="rounded-lg border p-3 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      관련 개체
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: '데이터센터: klic-dj-lta3', target: 'klic-dj-lta3' },
                        { label: '클러스터: dev-private', target: 'devel-private-pve01' },
                        { label: '클러스터: dev-test', target: 'devel-pve01' },
                        { label: '클러스터: dev-klic-cloud', target: 'dev-klic-cloud' },
                      ].map((obj) => (
                        <button
                          key={obj.label}
                          type="button"
                          onClick={() => onSelectNode(obj.target)}
                          className="px-2.5 py-1 rounded text-[11.5px] border transition-colors bg-slate-100 border-slate-200 text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:bg-[#232730] dark:border-white/[0.08] dark:text-slate-200 dark:hover:border-sky-400/50 dark:hover:text-white"
                        >
                          {obj.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 태그 */}
                  <div className="rounded-lg border p-3 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-2">
                      태그
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        {
                          id: 'devops',
                          cls: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-400/25 dark:text-indigo-200 dark:border-indigo-400/30',
                        },
                        {
                          id: 'gpu',
                          cls: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-400/25 dark:text-emerald-200 dark:border-emerald-400/30',
                        },
                        {
                          id: 'kubernetes',
                          cls: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-400/25 dark:text-fuchsia-200 dark:border-fuchsia-400/30',
                        },
                      ].map((tag) => {
                        const active = activeTagFilter === tag.id;
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() =>
                              setActiveTagFilter((curr) => (curr === tag.id ? null : tag.id))
                            }
                            aria-pressed={active}
                            className={`px-2.5 py-0.5 rounded text-[11.5px] font-semibold border transition-all ${
                              tag.cls
                            } ${active ? 'ring-2 ring-sky-500 ring-offset-1 dark:ring-offset-[#14171c]' : ''}`}
                          >
                            {tag.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Non-Proxmox Aggregate or Specific Host / VM / Container / Storage / Network Detail Summary */}
            {detailTab === 'summary' && !isProxmoxAggregate && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                {/* Identity & VMRC Launch Card */}
                <div className="lg:col-span-2 rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                            selectedNode.status === 'warning'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {selectedNode.status === 'warning' ? '주의 필요' : '실행 중'}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {selectedNode.type === 'host'
                            ? '물리 하이퍼바이저 호스트'
                            : selectedNode.type === 'container'
                            ? 'LXC 컨테이너'
                            : 'KVM 가상 머신'}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">
                        {selectedNode.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {selectedNode.osLabel ?? 'Proxmox VE 관리 노드'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenNodeInVmrc(selectedNode)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
                      >
                        <MonitorPlay className="w-4 h-4" />
                        <span>VMRC 원격 콘솔 열기</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectNode('proxmox')}
                        className="px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                      >
                        PROXMOX 요약으로
                      </button>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.07] text-xs">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">클러스터</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                        {selectedNode.clusterName ?? 'dev-klic-cloud'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">호스트 노드</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                        {selectedNode.hostName ?? selectedNode.name}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">관리 IP</dt>
                      <dd className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                        {selectedNode.ip ?? '10.42.0.10'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">할당 메모리</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                        {selectedNode.memoryGb ?? 16} GB
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">현재 CPU 부하</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5 tabular-nums">
                        {selectedNode.cpuPercent ?? 4}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">GPU 패스스루</dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                        {selectedNode.hasGpu ? 'NVIDIA RTX A4000 (활성)' : '미사용'}
                      </dd>
                    </div>
                  </dl>
                  <div className="pt-2 border-t border-slate-100 dark:border-white/[0.07] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                    <div className="p-2 rounded bg-slate-50 dark:bg-[#1a1e26]">
                      <div className="text-slate-500 dark:text-slate-400">Canonical Kind</div>
                      <div className="font-mono font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                        {selectedNode.kind ?? 'compute.vm'}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-slate-50 dark:bg-[#1a1e26]">
                      <div className="text-slate-500 dark:text-slate-400">Managed State</div>
                      <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {selectedNode.managedState ?? 'managed'}
                      </div>
                    </div>
                    <div className="p-2 rounded bg-slate-50 dark:bg-[#1a1e26]">
                      <div className="text-slate-500 dark:text-slate-400">ExternalURN</div>
                      <div className="font-mono text-slate-700 dark:text-slate-300 mt-0.5 truncate" title={selectedNode.externalUrn}>
                        {selectedNode.externalUrn ?? `urn:pve:node:${selectedNode.id}`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Operations Card */}
                <div className="rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-2.5">
                  <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                    빠른 작업 (Durable Task)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      handleRunDurableOp({
                        operation: `${selectedNode.providerFamily ?? 'pve'}.vm.snapshot.create`,
                        operationLabel: '즉시 스냅샷 생성',
                        riskLevel: 'high',
                        requiresApproval: true,
                      })
                    }
                    className="w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 dark:bg-[#1b1f26] dark:border-white/[0.07] dark:text-slate-200 dark:hover:bg-[#232833]"
                  >
                    <span>즉시 스냅샷 생성 (승인 요청)</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleRunDurableOp({
                        operation: `${selectedNode.providerFamily ?? 'pve'}.vm.migrate`,
                        operationLabel: '라이브 마이그레이션 검증',
                        riskLevel: 'medium',
                        requiresApproval: true,
                      })
                    }
                    className="w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 dark:bg-[#1b1f26] dark:border-white/[0.07] dark:text-slate-200 dark:hover:bg-[#232833]"
                  >
                    <span>타 호스트로 라이브 마이그레이션</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleRunDurableOp({
                        operation: `${selectedNode.providerFamily ?? 'pve'}.vm.power.reboot`,
                        operationLabel: '게스트 OS 안전 재부팅',
                        riskLevel: 'low',
                        requiresApproval: false,
                      })
                    }
                    className="w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100 dark:bg-[#1b1f26] dark:border-white/[0.07] dark:text-slate-200 dark:hover:bg-[#232833]"
                  >
                    <span>게스트 OS 안전 재부팅</span>
                    <Terminal className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>
              </div>
            )}

            {/* 관계 (InfraRelationship) Sub-tab */}
            {detailTab === 'relations' && (
              <div className="rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-sky-500" />
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                      InfraRelationship 토폴로지 그래프 ({selectedNode.name})
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {selectedNode.externalUrn ?? `urn:pve:${selectedNode.id}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 dark:bg-[#1a1e26] dark:border-white/[0.06] space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                      상위 소유 관계 (contained_in / runs_on)
                    </div>
                    {parentNode ? (
                      <button
                        type="button"
                        onClick={() => onSelectNode(parentNode.id)}
                        className="w-full flex items-center justify-between p-2 rounded bg-white border border-slate-200 hover:border-sky-400 dark:bg-[#13171f] dark:border-white/10 text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {parentNode.name}
                          </div>
                          <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400">
                            {parentNode.kind ?? parentNode.type}
                          </div>
                        </div>
                        <span className="text-[11px] text-sky-600 dark:text-sky-400">이동 →</span>
                      </button>
                    ) : (
                      <div className="text-slate-500 dark:text-slate-400 py-2">
                        최상위 프로바이더 루트 개체입니다.
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 dark:bg-[#1a1e26] dark:border-white/[0.06] space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                      하위 구성 요소 ({childNodes.length}개)
                    </div>
                    {childNodes.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto no-scrollbar">
                        {childNodes.slice(0, 12).map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => onSelectNode(ch.id)}
                            className="px-2.5 py-1 rounded text-[11px] border bg-white border-slate-200 text-slate-700 hover:border-sky-400 dark:bg-[#13171f] dark:border-white/10 dark:text-slate-200"
                          >
                            {ch.name}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-slate-500 dark:text-slate-400 py-2">
                        연결된 스토리지/네트워크: pbs-vzdump-lta3, RouteUID 기본 네트워크 존
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 관측 (ResourceObservation) Sub-tab */}
            {detailTab === 'observations' && (
              <div className="rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-sky-500" />
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                      ResourceObservation 정규화 관측 상태
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                    generation #1042 · sync=complete
                  </span>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {[
                    ['Provider Family', (selectedNode.providerFamily ?? 'proxmox').toUpperCase()],
                    ['Canonical Kind', selectedNode.kind ?? 'compute.vm'],
                    ['Managed State', selectedNode.managedState ?? 'managed'],
                    ['ExternalURN', selectedNode.externalUrn ?? `urn:pve:node:${selectedNode.id}`],
                    ['관측 세대 (Generation)', 'gen-1042 (원자적 발행 완료)'],
                    ['마지막 동기화 시각', '2026. 11. 22. 13:12:04'],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="p-2.5 rounded-md bg-slate-50 border border-slate-200/70 dark:bg-[#1a1e26] dark:border-white/[0.06]"
                    >
                      <dt className="text-[11px] text-slate-500 dark:text-slate-400">{k}</dt>
                      <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 mt-1 break-all">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* 작업 (Capability-Gated Operations) Sub-tab */}
            {detailTab === 'operations' && (
              <div className="rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PlayCircle className="w-4 h-4 text-sky-500" />
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                      Capability-Gated 실행 작업 ({selectedNode.name})
                    </h3>
                  </div>
                  {onOpenTasksView && (
                    <button
                      type="button"
                      onClick={onOpenTasksView}
                      className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
                    >
                      태스크 및 승인 큐 열기 →
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {[
                    {
                      op: `${selectedNode.providerFamily ?? 'pve'}.vm.snapshot.create`,
                      label: '스냅샷 생성 (Live Snapshot)',
                      desc: '고위험 작업 — OpsJob ApprovalStatus 승인 후 워커 실행',
                      risk: 'high' as const,
                      approval: true,
                    },
                    {
                      op: `${selectedNode.providerFamily ?? 'pve'}.vm.power.reboot`,
                      label: '게스트 OS 안전 재부팅',
                      desc: '저위험 작업 — Plan 검증 후 즉시 워커 실행',
                      risk: 'low' as const,
                      approval: false,
                    },
                    {
                      op: `${selectedNode.providerFamily ?? 'pve'}.backup.vzdump`,
                      label: '증분 백업 (storage.backup)',
                      desc: 'pbs-vzdump-lta3 대상 증분 백업 작업 제출',
                      risk: 'low' as const,
                      approval: false,
                    },
                    {
                      op: `${selectedNode.providerFamily ?? 'pve'}.vm.migrate`,
                      label: '무중단 호스트 마이그레이션',
                      desc: '중위험 작업 — 승인 후 타 호스트로 라이브 이전',
                      risk: 'medium' as const,
                      approval: true,
                    },
                  ].map((item) => (
                    <div
                      key={item.op}
                      className="p-3 rounded-lg border border-slate-200/80 bg-slate-50/70 dark:bg-[#1a1e26] dark:border-white/[0.07] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">
                          {item.label}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.op}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {item.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleRunDurableOp({
                            operation: item.op,
                            operationLabel: item.label,
                            riskLevel: item.risk,
                            requiresApproval: item.approval,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white whitespace-nowrap shrink-0"
                      >
                        실행
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 원시 데이터 (Redacted Raw JSON) Sub-tab */}
            {detailTab === 'raw' && (
              <div className="rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-sky-500" />
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                      정규화 원시 페이로드 (Redacted Raw Snapshot)
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                    <KeyRound className="w-3 h-3" />
                    <span>Secret / Token Redacted</span>
                  </span>
                </div>
                <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-200 text-[11.5px] font-mono overflow-x-auto no-scrollbar leading-relaxed">
{JSON.stringify(
  {
    resource_uid: `res-${selectedNode.id}`,
    provider_family: selectedNode.providerFamily ?? 'proxmox',
    kind: selectedNode.kind ?? 'compute.vm',
    external_urn: selectedNode.externalUrn ?? `urn:pve:node:${selectedNode.id}`,
    managed_state: selectedNode.managedState ?? 'managed',
    status: selectedNode.status,
    host: selectedNode.hostName ?? selectedNode.name,
    cluster: selectedNode.clusterName ?? 'dev-klic-cloud',
    ip: selectedNode.ip ?? null,
    observation_generation: 1042,
    secret_ref: 'v2:k2026-prod:[REDACTED]',
    console_ticket: '[REDACTED_ONE_TIME_TTL_30S]',
  },
  null,
  2
)}
                </pre>
              </div>
            )}

            {/* 모니터 Sub-tab */}
            {detailTab === 'monitor' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { title: '클러스터 평균 CPU', value: '3.25%', sub: '피크 13% (gitlab)', bar: 18 },
                    { title: '메모리 할당률', value: '25.01%', sub: '223.97 / 895.46 GB', bar: 25 },
                    { title: '스토리지 IOPS (NVMe)', value: '14,820', sub: '지연 시간 0.42 ms', bar: 41 },
                  ].map((m) => (
                    <div
                      key={m.title}
                      className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{m.title}</span>
                        <Activity className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div className="text-xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                        {m.value}
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-[#2a2f38] overflow-hidden mt-2.5">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${m.bar}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                        {m.sub}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                  <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                    호스트별 실시간 텔레메트리
                  </h3>
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-xs text-left tabular-nums">
                      <thead className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/[0.07]">
                        <tr>
                          <th className="py-2 pr-3 font-medium">호스트</th>
                          <th className="py-2 px-3 font-medium">하이퍼바이저</th>
                          <th className="py-2 px-3 font-medium">CPU</th>
                          <th className="py-2 px-3 font-medium">메모리</th>
                          <th className="py-2 px-3 font-medium">실행 VM</th>
                          <th className="py-2 pl-3 font-medium">상태</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                        {nodes
                          .filter((n) => n.type === 'host')
                          .map((host) => (
                            <tr key={host.id}>
                              <td className="py-2 pr-3 font-medium text-sky-600 dark:text-sky-400">
                                <button type="button" onClick={() => onSelectNode(host.id)}>
                                  {host.name}
                                </button>
                              </td>
                              <td className="py-2 px-3 text-slate-600 dark:text-slate-300">
                                {host.osLabel}
                              </td>
                              <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                                {host.cpuPercent}%
                              </td>
                              <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                                {host.memoryGb} GB
                              </td>
                              <td className="py-2 px-3 text-slate-800 dark:text-slate-200">
                                {host.countBadge}대
                              </td>
                              <td className="py-2 pl-3">
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                  정상
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 권한 Sub-tab */}
            {detailTab === 'permissions' && (
              <div className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-sky-500" />
                    <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                      RBAC 접근 제어 목록 ({selectedNode.name})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      triggerPortalAction(`권한 정책 감사 실행 · ${selectedNode.name}`)
                    }
                    className="px-2.5 py-1 rounded text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white"
                  >
                    정책 감사 실행
                  </button>
                </div>
                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full text-xs text-left">
                    <thead className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/[0.07]">
                      <tr>
                        <th className="py-2 pr-3 font-medium">사용자 / 그룹</th>
                        <th className="py-2 px-3 font-medium">역할</th>
                        <th className="py-2 px-3 font-medium">적용 경로</th>
                        <th className="py-2 px-3 font-medium">하위 전파</th>
                        <th className="py-2 pl-3 font-medium">상태</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                      {RBAC_ENTRIES.map((r) => (
                        <tr key={r.principal}>
                          <td className="py-2 pr-3 font-mono text-slate-800 dark:text-slate-200">
                            {r.principal}
                          </td>
                          <td className="py-2 px-3 text-slate-700 dark:text-slate-300">{r.role}</td>
                          <td className="py-2 px-3 font-mono text-slate-500 dark:text-slate-400">
                            {r.scope}
                          </td>
                          <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                            {r.propagate}
                          </td>
                          <td className="py-2 pl-3">
                            <span className="px-1.5 py-0.5 rounded text-[10.5px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Collapsible 최근 태스크 Drawer */}
      <section
        aria-label="최근 태스크 목록"
        data-testid="recent-tasks-panel"
        className="shrink-0 border-t bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.08]"
      >
        <div className="h-8 px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={onToggleTasksDrawer}
            aria-expanded={tasksDrawerOpen}
            className="h-full inline-flex items-center gap-2 border-b-2 border-sky-500 text-xs font-semibold text-sky-600 dark:text-sky-400"
          >
            <span>최근 태스크</span>
            <span className="text-[10.5px] font-mono text-slate-400 dark:text-slate-500">
              ({tasks.length})
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTasksDrawer}
            className="text-[11px] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {tasksDrawerOpen ? '접기' : '펼치기'}
          </button>
        </div>

        {tasksDrawerOpen && (
          <div className="h-[140px] overflow-y-auto no-scrollbar">
            <table className="w-full text-[11.5px] text-left tabular-nums">
              <thead className="sticky top-0 bg-slate-50 text-slate-500 border-b border-slate-200/80 dark:bg-[#1a1e25] dark:text-slate-400 dark:border-white/[0.07]">
                <tr>
                  <th className="py-1.5 pl-4 pr-3 font-medium whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        setTaskSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'))
                      }
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>시작 시간</span>
                      {taskSortDir === 'desc' ? (
                        <ArrowDown className="w-3 h-3" />
                      ) : (
                        <ArrowUp className="w-3 h-3" />
                      )}
                    </button>
                  </th>
                  <th className="py-1.5 px-3 font-medium whitespace-nowrap">종료 시간</th>
                  <th className="py-1.5 px-3 font-medium whitespace-nowrap">호스트</th>
                  <th className="py-1.5 px-3 font-medium whitespace-nowrap">사용자 이름</th>
                  <th className="py-1.5 px-3 font-medium">설명</th>
                  <th className="py-1.5 px-3 font-medium whitespace-nowrap">상태</th>
                  <th className="py-1.5 pl-3 pr-4 font-medium whitespace-nowrap">클러스터</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {sortedTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-1.5 pl-4 pr-3 text-slate-700 dark:text-slate-300 whitespace-nowrap font-mono text-[11px]">
                      {task.startTime}
                    </td>
                    <td className="py-1.5 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap font-mono text-[11px]">
                      {task.endTime}
                    </td>
                    <td className="py-1.5 px-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {task.host}
                    </td>
                    <td className="py-1.5 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {task.user}
                    </td>
                    <td className="py-1.5 px-3 text-slate-800 dark:text-slate-200 max-w-[420px] truncate">
                      {task.description}
                    </td>
                    <td className="py-1.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10.5px] font-semibold ${
                          task.status === 'WARN'
                            ? 'bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                            : task.status === 'RUNNING'
                            ? 'bg-sky-500/15 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        }`}
                      >
                        {task.status === 'WARN' ? (
                          <AlertCircle className="w-3 h-3" />
                        ) : task.status === 'RUNNING' ? (
                          <RefreshCw className="w-3 h-3" />
                        ) : (
                          <Check className="w-3 h-3" />
                        )}
                        <span>{task.status}</span>
                      </span>
                    </td>
                    <td className="py-1.5 pl-3 pr-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {task.cluster}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
