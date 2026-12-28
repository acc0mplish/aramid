export type PortalNavId =
  | 'home'
  | 'providers'
  | 'inventory'
  | 'tasks'
  | 'vmrc'
  | 'ceph'
  | 'backup'
  | 'templates'
  | 'routes'
  | 'network'
  | 'observability'
  | 'alerts'
  | 'slo'
  | 'reports'
  | 'logs'
  | 'kubernetes'
  | 'security'
  | 'migration'
  | 'portal'
  | 'settings';

export type ProviderFamily =
  | 'proxmox'
  | 'vcenter'
  | 'cloudstack'
  | 'kubernetes'
  | 'aliyun'
  | 'tencent'
  | 'openstack';

export type InventoryNodeType =
  | 'root'
  | 'datacenter'
  | 'cluster'
  | 'host'
  | 'vm'
  | 'container'
  | 'k8s_node'
  | 'network'
  | 'storage';

export type InventoryFilterTab =
  | 'all'
  | 'folders'
  | 'storage'
  | 'network'
  | 'clusters'
  | 'tags'
  | 'favorites';

export interface InventoryNode {
  id: string;
  name: string;
  type: InventoryNodeType;
  parentId: string | null;
  status: 'running' | 'warning' | 'stopped';
  providerFamily?: ProviderFamily;
  kind?: string;
  externalUrn?: string;
  managedState?: 'discovered' | 'imported' | 'managed';
  countBadge?: number;
  hasGpu?: boolean;
  tags?: string[];
  tagColors?: ('blue' | 'purple' | 'green')[];
  cpuPercent?: number;
  memoryGb?: number;
  ip?: string;
  hostName?: string;
  clusterName?: string;
  osLabel?: string;
  favorite?: boolean;
  linkedVmrcId?: string;
}

export interface PortalTask {
  id: string;
  startTime: string;
  endTime: string;
  host: string;
  user: string;
  description: string;
  status: 'OK' | 'RUNNING' | 'WARN';
  cluster: string;
}

export interface ProviderConnectionItem {
  uid: string;
  providerType: ProviderFamily;
  distribution?: string;
  name: string;
  endpoint: string;
  routeUid: string;
  networkZone: string;
  status: 'healthy' | 'degraded' | 'reserved';
  version: string;
  contextCount: number;
  resourceCount: number;
  capabilities: string[];
  credentialPurposes: string[];
  secretKeyId: string;
  lastSyncAt: string;
  syncStatus: 'complete' | 'partial' | 'idle';
  milestoneLabel: string;
}

export type DurableTaskStatus =
  | 'awaiting_approval'
  | 'queued'
  | 'running'
  | 'succeeded'
  | 'failed'
  | 'cancelled';

export type ApprovalStatus = 'not_required' | 'pending' | 'approved' | 'rejected';

export interface DurableTaskEvent {
  time: string;
  type: string;
  message: string;
}

export interface DurableTaskItem {
  uid: string;
  operation: string;
  operationLabel: string;
  resourceName: string;
  resourceUrn: string;
  providerType: ProviderFamily;
  riskLevel: 'low' | 'medium' | 'high';
  approvalStatus: ApprovalStatus;
  approver?: string;
  status: DurableTaskStatus;
  idempotencyKey: string;
  attemptCount: number;
  providerHandle: string;
  requester: string;
  createdAt: string;
  events: DurableTaskEvent[];
}

export function filterInventoryNodes(
  nodes: InventoryNode[],
  query: string,
  activeTag: string | null,
  filterTab: InventoryFilterTab,
  providerFilter: ProviderFamily | 'all' = 'all'
): InventoryNode[] {
  const q = query.trim().toLowerCase();

  const matchesDirect = (node: InventoryNode): boolean => {
    if (providerFilter !== 'all') {
      const nodeProvider = node.providerFamily ?? 'proxmox';
      if (nodeProvider !== providerFilter) return false;
    }
    if (filterTab === 'favorites' && !node.favorite && node.type !== 'root') {
      return false;
    }
    if (
      filterTab === 'clusters' &&
      node.type !== 'root' &&
      node.type !== 'datacenter' &&
      node.type !== 'cluster' &&
      node.type !== 'host'
    ) {
      return false;
    }
    if (filterTab === 'storage' && node.type !== 'storage' && node.type !== 'root') {
      return false;
    }
    if (filterTab === 'network' && node.type !== 'network' && node.type !== 'root') {
      return false;
    }
    if (filterTab === 'tags' && (!node.tags || node.tags.length === 0) && node.type === 'vm') {
      return false;
    }
    if (activeTag) {
      const hasTag = node.tags?.some((t) => t.toLowerCase() === activeTag.toLowerCase());
      if (!hasTag) return false;
    }
    if (q) {
      const inName = node.name.toLowerCase().includes(q);
      const inTag = node.tags?.some((t) => t.toLowerCase().includes(q)) ?? false;
      const inHost = node.hostName?.toLowerCase().includes(q) ?? false;
      const inIp = node.ip?.toLowerCase().includes(q) ?? false;
      const inKind = node.kind?.toLowerCase().includes(q) ?? false;
      return inName || inTag || inHost || inIp || inKind;
    }
    return true;
  };

  if (!q && !activeTag && filterTab === 'all' && providerFilter === 'all') {
    return nodes;
  }

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const includedIds = new Set<string>();

  for (const node of nodes) {
    if (matchesDirect(node)) {
      let cursor: InventoryNode | undefined = node;
      while (cursor) {
        includedIds.add(cursor.id);
        cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
      }
    }
  }

  return nodes.filter((n) => includedIds.has(n.id));
}

export function prependPortalTask(
  tasks: PortalTask[],
  entry: Omit<PortalTask, 'id'>
): PortalTask[] {
  const newTask: PortalTask = {
    ...entry,
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  return [newTask, ...tasks];
}

export function sortPortalTasks(
  tasks: PortalTask[],
  direction: 'desc' | 'asc'
): PortalTask[] {
  return [...tasks].sort((a, b) =>
    direction === 'desc'
      ? b.startTime.localeCompare(a.startTime)
      : a.startTime.localeCompare(b.startTime)
  );
}

export function resolveVmrcTargetId(
  node: InventoryNode,
  availableVmrcIds: string[]
): string {
  if (node.linkedVmrcId && availableVmrcIds.includes(node.linkedVmrcId)) {
    return node.linkedVmrcId;
  }
  const exact = availableVmrcIds.find(
    (id) => id.toLowerCase() === node.id.toLowerCase()
  );
  return exact ?? availableVmrcIds[0] ?? 'win10-x64';
}

export function approveOrRejectDurableTask(
  tasks: DurableTaskItem[],
  taskUid: string,
  decision: 'approved' | 'rejected',
  approver: string,
  timestamp: string
): DurableTaskItem[] {
  return tasks.map((task) => {
    if (task.uid !== taskUid || task.status !== 'awaiting_approval') {
      return task;
    }
    if (decision === 'approved') {
      return {
        ...task,
        approvalStatus: 'approved',
        approver,
        status: 'succeeded',
        attemptCount: task.attemptCount + 1,
        events: [
          ...task.events,
          {
            time: timestamp,
            type: 'approval_granted',
            message: `${approver} 승인 완료 → 워커 클레임 및 프로바이더 실행 성공`,
          },
        ],
      };
    }
    return {
      ...task,
      approvalStatus: 'rejected',
      approver,
      status: 'failed',
      events: [
        ...task.events,
        {
          time: timestamp,
          type: 'approval_rejected',
          message: `${approver} 승인 반려로 작업 종료`,
        },
      ],
    };
  });
}

export function enqueueDurableTask(
  tasks: DurableTaskItem[],
  draft: Omit<DurableTaskItem, 'uid' | 'attemptCount' | 'events'> & {
    initialEventMessage: string;
  }
): {
  tasks: DurableTaskItem[];
  outcome: 'created' | 'idempotency_replayed' | 'resource_busy';
  task: DurableTaskItem;
} {
  const existingByKey = tasks.find((t) => t.idempotencyKey === draft.idempotencyKey);
  if (existingByKey) {
    return { tasks, outcome: 'idempotency_replayed', task: existingByKey };
  }

  const activeConflict = tasks.find(
    (t) =>
      t.resourceUrn === draft.resourceUrn &&
      (t.status === 'queued' || t.status === 'running' || t.status === 'awaiting_approval')
  );
  if (activeConflict) {
    return { tasks, outcome: 'resource_busy', task: activeConflict };
  }

  const created: DurableTaskItem = {
    uid: `tsk-${Date.now().toString(36)}`,
    operation: draft.operation,
    operationLabel: draft.operationLabel,
    resourceName: draft.resourceName,
    resourceUrn: draft.resourceUrn,
    providerType: draft.providerType,
    riskLevel: draft.riskLevel,
    approvalStatus: draft.approvalStatus,
    approver: draft.approver,
    status: draft.status,
    idempotencyKey: draft.idempotencyKey,
    attemptCount: draft.status === 'awaiting_approval' ? 0 : 1,
    providerHandle: draft.providerHandle,
    requester: draft.requester,
    createdAt: draft.createdAt,
    events: [
      {
        time: draft.createdAt,
        type: draft.status === 'awaiting_approval' ? 'awaiting_approval' : 'task_enqueued',
        message: draft.initialEventMessage,
      },
    ],
  };

  return {
    tasks: [created, ...tasks],
    outcome: 'created',
    task: created,
  };
}
