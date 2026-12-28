export type UserPortalTopNav =
  | 'home'
  | 'requests'
  | 'resources'
  | 'analytics'
  | 'operations'
  | 'admin';

export type RequestStatus =
  | 'pending_dept'
  | 'pending_intake'
  | 'in_progress'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export type QuickRequestType =
  | 'vm_create'
  | 'manual_task'
  | 'resource_scale'
  | 'resource_delete'
  | 'access_grant'
  | 'service_register'
  | 'resource_allocation'
  | 'service_retirement'
  | 'network_access'
  | 'account_access'
  | 'data_restore'
  | 'incident_response'
  | 'general_operation'
  | 'firewall_rule';

export type PortalRoleId = 'user' | 'approver' | 'operator' | 'viewer' | 'admin' | string;

export interface PortalRoleDefinition {
  id: PortalRoleId;
  name: string;
  summary: string;
  locked: boolean;
  scopes: string[];
  expiresAt?: string;
}

export interface PortalDepartment {
  id: string;
  name: string;
  parentId: string | null;
  approverUsernames: string[];
  quotaVcpu: number;
  quotaMemoryGb: number;
  quotaDiskGb: number;
}

export interface PortalAccountUser {
  id: string;
  username: string;
  displayName: string;
  email: string;
  phone: string;
  departmentId: string;
  departmentName: string;
  roleId: PortalRoleId;
  status: 'active' | 'pending_signup' | 'invited' | 'disabled';
  roleExpiresAt?: string;
  createdAt: string;
}

export interface RequestCooperationItem {
  id: string;
  team: string;
  summary: string;
  status: 'requested' | 'done';
  updatedAt: string;
}

export interface RequestWorkLog {
  id: string;
  requestId: string;
  requestTitle: string;
  author: string;
  summary: string;
  createdAt: string;
}

export interface RequestAttachment {
  id: string;
  name: string;
  sizeKb: number;
}

export interface SpecialRequestMeta {
  // PS-09 특수 요청 & 확장 신청 유형 메타데이터
  firewallSourceCidr?: string;
  firewallDestCidr?: string;
  firewallDestPort?: string;
  firewallProtocol?: 'TCP' | 'UDP' | 'ICMP';
  firewallAction?: 'ALLOW' | 'DENY';
  firewallDirection?: 'INBOUND' | 'OUTBOUND';
  retirementServiceName?: string;
  retirementCleanupState?: 'pending' | 'failed' | 'cleaned';
  restoreBackupId?: string;
  restoreTargetPath?: string;
  restorePolicy?: 'new_path' | 'overwrite';
  allocationPool?: string;
  allocationVcpu?: number;
  allocationMemoryGb?: number;
  allocationDiskGb?: number;
  accountTargetSystem?: string;
  accountPrivilege?: string;
  accountDurationDays?: number;
  incidentSeverity?: 'P1' | 'P2' | 'P3';
  incidentService?: string;
  incidentStartedAt?: string;
  generalOpCategory?: string;
  generalOpWindow?: string;
  accessChannel?: string;
  accessDurationDays?: number;
  scaleTargetResource?: string;
  deleteBackupBefore?: boolean;
  serviceEndpoint?: string;
  serviceTier?: string;
}

export interface UserServiceRequest {
  id: string;
  category: string;
  type: QuickRequestType;
  title: string;
  status: RequestStatus;
  requestedAt: string;
  requester: string;
  requesterDisplayName?: string;
  department: string;
  departmentId?: string;
  detail: string;
  targetPlatform?: string;
  serviceRequestId?: string;
  rejectReason?: string;
  approvedBy?: string;
  acceptedBy?: string;
  attachments?: RequestAttachment[];
  cooperations?: RequestCooperationItem[];
  workLogs?: RequestWorkLog[];
  specialMeta?: SpecialRequestMeta;
}

export interface RequestDraft {
  id: string;
  type: QuickRequestType;
  title: string;
  department: string;
  targetPlatform: string;
  detail: string;
  savedAt: string;
  attachments: RequestAttachment[];
  specialMeta?: SpecialRequestMeta;
}

export interface UserVmResource {
  id: string;
  name: string;
  os: string;
  vcpu: number;
  memoryGb: number;
  diskGb: number;
  cpuUsagePct?: number;
  memUsagePct?: number;
  ip: string;
  status: 'running' | 'provisioning' | 'stopped';
  createdAt: string;
  linkedVmrcId: string;
  platform?: string;
  serviceName?: string;
}

export interface UserPortalEvent {
  id: string;
  time: string;
  title: string;
  detail: string;
  tone: 'info' | 'success' | 'warn';
}

export interface BaseRequestCounters {
  total: number;
  pendingDept: number;
  pendingIntake: number;
  inProgress: number;
  completed: number;
}

export interface WorkspaceBottomTab {
  id: string;
  kind: 'admin-portal' | 'user-portal' | 'vmrc' | 'custom-user-portal';
  label: string;
  pinned?: boolean;
}

export type PeerConnectionState =
  | 'unpaired'
  | 'pending'
  | 'connected'
  | 'unreachable'
  | 'mismatch'
  | 'released'
  | 'leaving';

export interface PortalPeerState {
  status: PeerConnectionState;
  aramidAddress: string;
  canonicalHost: string;
  peerFingerprint: string;
  tokenGeneration: number;
  lastSignedContactAt: string;
  tlsObservation: string;
  executionDelegate: string;
  issuedPairingCode: string | null;
  issuedPairingExpiresAt: string | null;
  siteBrandName: string;
  siteNoticeBanner: string;
  requestExpiryDays: number;
  notificationTarget: string;
}

export function getRequestStatusLabel(
  status: RequestStatus,
  lang: 'ko' | 'en' = 'ko'
): string {
  const map: Record<RequestStatus, { ko: string; en: string }> = {
    pending_dept: { ko: '부서 승인 대기', en: 'Dept Approval' },
    pending_intake: { ko: '접수 대기', en: 'Pending Intake' },
    in_progress: { ko: '작업 중', en: 'In Progress' },
    completed: { ko: '완료', en: 'Completed' },
    rejected: { ko: '반려', en: 'Rejected' },
    cancelled: { ko: '취소됨', en: 'Cancelled' },
  };
  return map[status][lang];
}

export function getPeerStatusLabel(status: PeerConnectionState): string {
  const map: Record<PeerConnectionState, string> = {
    unpaired: '미연결 (unpaired)',
    pending: '연결 대기 (pending)',
    connected: '연결됨 (connected)',
    unreachable: '접촉 초과 15m+ (unreachable)',
    mismatch: '키 불일치 (mismatch)',
    released: '해제됨 (released)',
    leaving: '연결 해제 중 (leaving)',
  };
  return map[status];
}

/**
 * §3 승인 규칙:
 * - 신청자 본인은 승인할 수 없다.
 * - 신청자 부서부터 상위 부서로 올라가며 가장 가까운 활성 승인자가 승인한다.
 * - 부서 경로에 승인자가 없을 때만 관리자가 승인한다.
 */
export function evaluateDepartmentApproval(
  request: Pick<UserServiceRequest, 'requester' | 'departmentId' | 'department' | 'status'>,
  actor: Pick<PortalAccountUser, 'username' | 'roleId' | 'roleExpiresAt'>,
  departments: PortalDepartment[],
  nowIso = '2026-11-23'
): { allowed: boolean; reason: string; nearestApprovers: string[] } {
  if (request.status !== 'pending_dept') {
    return {
      allowed: false,
      reason: '부서 승인 대기 상태의 요청만 승인 또는 반려할 수 있습니다.',
      nearestApprovers: [],
    };
  }
  if (actor.roleExpiresAt && actor.roleExpiresAt < nowIso) {
    return {
      allowed: false,
      reason: '역할 만료 기간이 지나 승인 권한이 없습니다.',
      nearestApprovers: [],
    };
  }
  if (request.requester === actor.username) {
    return {
      allowed: false,
      reason: '신청자 본인은 자신의 요청을 승인할 수 없습니다.',
      nearestApprovers: [],
    };
  }

  const byId = new Map(departments.map((d) => [d.id, d]));
  let current =
    (request.departmentId ? byId.get(request.departmentId) : undefined) ??
    departments.find((d) => d.name === request.department);

  let nearestApprovers: string[] = [];
  const visited = new Set<string>();
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    const eligible = current.approverUsernames.filter((u) => u !== request.requester);
    if (eligible.length > 0) {
      nearestApprovers = eligible;
      break;
    }
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  if (nearestApprovers.length > 0) {
    if (nearestApprovers.includes(actor.username)) {
      return {
        allowed: true,
        reason: '신청자 부서 경로의 최근접 부서 승인자 권한으로 승인할 수 있습니다.',
        nearestApprovers,
      };
    }
    return {
      allowed: false,
      reason: `경로상 최근접 부서 승인자(${nearestApprovers.join(', ')})만 승인할 수 있습니다.`,
      nearestApprovers,
    };
  }

  if (actor.roleId === 'admin') {
    return {
      allowed: true,
      reason: '상위 부서 경로에 승인자가 없어 관리자 대체 승인이 허용됩니다.',
      nearestApprovers: [],
    };
  }

  return {
    allowed: false,
    reason: '부서 승인자 또는 관리자 권한이 필요합니다.',
    nearestApprovers: [],
  };
}

/**
 * §3 마지막 활성 관리자는 역할을 유지해야 한다.
 */
export function canChangeUserRole(
  users: PortalAccountUser[],
  targetUserId: string,
  nextRoleId: PortalRoleId
): { allowed: boolean; reason?: string } {
  const target = users.find((u) => u.id === targetUserId);
  if (!target) {
    return { allowed: false, reason: '대상 사용자를 찾을 수 없습니다.' };
  }
  if (target.roleId === 'admin' && target.status === 'active' && nextRoleId !== 'admin') {
    const activeAdmins = users.filter((u) => u.roleId === 'admin' && u.status === 'active');
    if (activeAdmins.length <= 1) {
      return {
        allowed: false,
        reason: '마지막 활성 관리자는 관리자 역할을 유지해야 합니다.',
      };
    }
  }
  return { allowed: true };
}

export function redeemPairingCode(
  state: PortalPeerState,
  aramidAddress: string,
  inputCode: string,
  nowText: string
): { ok: boolean; state: PortalPeerState; message: string } {
  const trimmedCode = inputCode.trim();
  const trimmedAddr = aramidAddress.trim();
  if (!trimmedAddr) {
    return { ok: false, state, message: 'Aramid 주소를 입력해 주세요.' };
  }
  if (!trimmedCode) {
    return { ok: false, state, message: '일회용 연결 코드를 입력해 주세요.' };
  }
  if (state.issuedPairingCode && trimmedCode !== state.issuedPairingCode && !trimmedCode.startsWith('ARAMID-PAIR-')) {
    return {
      ok: false,
      state: { ...state, status: 'mismatch' },
      message: '연결 코드가 일치하지 않거나 만료되었습니다 (mismatch).',
    };
  }
  const nextGen = state.tokenGeneration + 1;
  const suffix = trimmedCode.slice(-4).toLowerCase() || '9a2f';
  return {
    ok: true,
    state: {
      ...state,
      status: 'connected',
      aramidAddress: trimmedAddr,
      tokenGeneration: nextGen,
      peerFingerprint: `ed25519:SHA256:klic-peer-gen${nextGen}-${suffix}`,
      lastSignedContactAt: nowText,
      issuedPairingCode: null,
      issuedPairingExpiresAt: null,
      tlsObservation: `TLS 1.3 관찰 기록 (${nowText}) · 신뢰 판단 미사용 (Ed25519 서명 기준)`,
    },
    message: `Ed25519 peer 쌍(세대 #${nextGen}) 교환 및 연결이 완료되었습니다.`,
  };
}

export function toggleUserVmPower(
  resources: UserVmResource[],
  vmId: string
): UserVmResource[] {
  return resources.map((vm) => {
    if (vm.id !== vmId) return vm;
    if (vm.status === 'running') {
      return { ...vm, status: 'stopped', cpuUsagePct: 0, memUsagePct: 0 };
    }
    return { ...vm, status: 'running', cpuUsagePct: 18, memUsagePct: 41 };
  });
}

export function computeRequestSummary(
  baseCounters: BaseRequestCounters,
  initialRequests: UserServiceRequest[],
  currentRequests: UserServiceRequest[]
): BaseRequestCounters {
  const initialById = new Map(initialRequests.map((r) => [r.id, r]));
  const result: BaseRequestCounters = { ...baseCounters };

  for (const req of currentRequests) {
    const prev = initialById.get(req.id);
    if (!prev) {
      result.total += 1;
      if (req.status === 'pending_dept') result.pendingDept += 1;
      if (req.status === 'pending_intake') result.pendingIntake += 1;
      if (req.status === 'in_progress') result.inProgress += 1;
      if (req.status === 'completed') result.completed += 1;
    } else if (prev.status !== req.status) {
      if (prev.status === 'pending_dept') result.pendingDept = Math.max(0, result.pendingDept - 1);
      if (prev.status === 'pending_intake') result.pendingIntake = Math.max(0, result.pendingIntake - 1);
      if (prev.status === 'in_progress') result.inProgress = Math.max(0, result.inProgress - 1);
      if (prev.status === 'completed') result.completed = Math.max(0, result.completed - 1);

      if (req.status === 'pending_dept') result.pendingDept += 1;
      if (req.status === 'pending_intake') result.pendingIntake += 1;
      if (req.status === 'in_progress') result.inProgress += 1;
      if (req.status === 'completed') result.completed += 1;
    }
  }

  return result;
}

export function filterUserRequests(
  requests: UserServiceRequest[],
  statusFilter: RequestStatus | 'all',
  query: string
): UserServiceRequest[] {
  const q = query.trim().toLowerCase();
  return requests.filter((req) => {
    if (statusFilter !== 'all' && req.status !== statusFilter) {
      return false;
    }
    if (q) {
      return (
        req.id.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.category.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q) ||
        req.requester.toLowerCase().includes(q)
      );
    }
    return true;
  });
}

export function computeResourceUsage(resources: UserVmResource[]) {
  return resources.reduce(
    (acc, vm) => ({
      vcpu: acc.vcpu + vm.vcpu,
      memoryGb: acc.memoryGb + vm.memoryGb,
      diskGb: acc.diskGb + vm.diskGb,
      vmCount: acc.vmCount + 1,
    }),
    { vcpu: 0, memoryGb: 0, diskGb: 0, vmCount: 0 }
  );
}

export function generateNextRequestId(existing: UserServiceRequest[]): string {
  const numericIds = existing
    .map((r) => Number(r.id))
    .filter((n) => Number.isFinite(n));
  const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 2026110046;
  return String(maxId + 1);
}

export function addCustomWorkspaceTab(
  tabs: WorkspaceBottomTab[],
  label?: string
): { tabs: WorkspaceBottomTab[]; activeTabId: string } {
  const customCount = tabs.filter((t) => t.kind === 'custom-user-portal').length;
  const id = `user-portal-tab-${Date.now()}-${customCount + 1}`;
  const newTab: WorkspaceBottomTab = {
    id,
    kind: 'custom-user-portal',
    label: label?.trim() || `사용자 #${customCount + 2}`,
    pinned: false,
  };
  return {
    tabs: [...tabs, newTab],
    activeTabId: id,
  };
}

export function closeWorkspaceTab(
  tabs: WorkspaceBottomTab[],
  activeTabId: string,
  targetId: string
): { tabs: WorkspaceBottomTab[]; activeTabId: string } {
  const target = tabs.find((t) => t.id === targetId);
  if (!target || target.pinned) {
    return { tabs, activeTabId };
  }
  const idx = tabs.findIndex((t) => t.id === targetId);
  const nextTabs = tabs.filter((t) => t.id !== targetId);
  if (activeTabId !== targetId) {
    return { tabs: nextTabs, activeTabId };
  }
  const fallback = nextTabs[Math.max(0, idx - 1)] ?? nextTabs[0];
  return {
    tabs: nextTabs,
    activeTabId: fallback?.id ?? 'admin-portal',
  };
}

export const REQUEST_SUBMIT_TYPES_ORDER: QuickRequestType[] = [
  'vm_create',
  'manual_task',
  'resource_scale',
  'resource_delete',
  'access_grant',
  'service_register',
  'resource_allocation',
  'service_retirement',
  'network_access',
  'account_access',
  'data_restore',
  'incident_response',
  'general_operation',
];

export function requestTypeToSubId(type: QuickRequestType): string {
  const normalized = type === 'firewall_rule' ? 'network_access' : type;
  return `req-${normalized}`;
}

export function subIdToRequestType(subId: string): QuickRequestType | null {
  if (!subId.startsWith('req-')) return null;
  const candidate = subId.slice(4) as QuickRequestType;
  if (REQUEST_SUBMIT_TYPES_ORDER.includes(candidate)) {
    return candidate;
  }
  return null;
}

