import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRequestSummary,
  filterUserRequests,
  computeResourceUsage,
  generateNextRequestId,
  addCustomWorkspaceTab,
  closeWorkspaceTab,
  evaluateDepartmentApproval,
  canChangeUserRole,
  redeemPairingCode,
  toggleUserVmPower,
  type PortalAccountUser,
  type PortalDepartment,
  type PortalPeerState,
  type UserServiceRequest,
  type WorkspaceBottomTab,
} from './userPortalState';

const BASE_COUNTERS = {
  total: 106,
  pendingDept: 14,
  pendingIntake: 13,
  inProgress: 13,
  completed: 26,
};

const INITIAL_REQUESTS: UserServiceRequest[] = [
  {
    id: '2026110046',
    category: '일반 운영 요청',
    type: 'manual_task',
    title: 'demo-120 테스트 환경 초기화',
    status: 'rejected',
    requestedAt: '2026. 11. 20. 01:57:03',
    requester: 'admin',
    department: '플랫폼운영팀',
    detail: '테스트 클러스터 초기화',
  },
  {
    id: '2026110045',
    category: '장애 대응 요청',
    type: 'manual_task',
    title: 'demo-119 로그 보관 기간 변경',
    status: 'pending_dept',
    requestedAt: '2026. 11. 19. 16:57:03',
    requester: 'dev.han',
    department: '클라우드개발팀',
    departmentId: 'dept-cloud',
    detail: '로그 보관 기간 90일로 연장',
  },
];

const DEPARTMENTS: PortalDepartment[] = [
  {
    id: 'dept-hq',
    name: '기술본부',
    parentId: null,
    approverUsernames: ['director.kim'],
    quotaVcpu: 256,
    quotaMemoryGb: 1024,
    quotaDiskGb: 20480,
  },
  {
    id: 'dept-cloud',
    name: '클라우드개발팀',
    parentId: 'dept-hq',
    approverUsernames: ['approver.park'],
    quotaVcpu: 64,
    quotaMemoryGb: 256,
    quotaDiskGb: 4096,
  },
  {
    id: 'dept-ai',
    name: 'AI인프라팀',
    parentId: 'dept-hq',
    approverUsernames: [],
    quotaVcpu: 64,
    quotaMemoryGb: 256,
    quotaDiskGb: 4096,
  },
  {
    id: 'dept-tf',
    name: '신규TF팀',
    parentId: null,
    approverUsernames: [],
    quotaVcpu: 32,
    quotaMemoryGb: 128,
    quotaDiskGb: 2048,
  },
];

test('computeRequestSummary tracks new requests and status transitions accurately', () => {
  const added: UserServiceRequest = {
    id: '2026110047',
    category: '가상 서버 신청',
    type: 'vm_create',
    title: '신규 API 서버 배포',
    status: 'pending_dept',
    requestedAt: '2026. 11. 22. 10:00:00',
    requester: 'admin',
    department: '클라우드개발팀',
    detail: '8 vCPU / 16 GB',
  };

  const approvedList = [
    added,
    INITIAL_REQUESTS[0],
    { ...INITIAL_REQUESTS[1], status: 'completed' as const },
  ];

  const summary = computeRequestSummary(BASE_COUNTERS, INITIAL_REQUESTS, approvedList);
  assert.equal(summary.total, 107);
  assert.equal(summary.pendingDept, 14);
  assert.equal(summary.completed, 27);
});

test('filterUserRequests filters by status and search text', () => {
  const byStatus = filterUserRequests(INITIAL_REQUESTS, 'pending_dept', '');
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].id, '2026110045');

  const byQuery = filterUserRequests(INITIAL_REQUESTS, 'all', 'demo-120');
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, '2026110046');
});

test('computeResourceUsage and generateNextRequestId calculate values deterministically', () => {
  const usage = computeResourceUsage([
    {
      id: 'uvm-1',
      name: 'api-prod-01',
      os: 'Ubuntu 24.04 LTS',
      vcpu: 4,
      memoryGb: 16,
      diskGb: 120,
      ip: '10.42.4.11',
      status: 'running',
      createdAt: '2026. 11. 22.',
      linkedVmrcId: 'ubuntu-2404',
    },
    {
      id: 'uvm-2',
      name: 'win-dev-02',
      os: 'Windows 10 x64',
      vcpu: 8,
      memoryGb: 32,
      diskGb: 256,
      ip: '10.42.4.12',
      status: 'running',
      createdAt: '2026. 11. 22.',
      linkedVmrcId: 'win10-x64',
    },
  ]);

  assert.deepEqual(usage, { vcpu: 12, memoryGb: 48, diskGb: 376, vmCount: 2 });
  assert.equal(generateNextRequestId(INITIAL_REQUESTS), '2026110047');
});

test('addCustomWorkspaceTab and closeWorkspaceTab protect pinned tabs and manage focus', () => {
  const initialTabs: WorkspaceBottomTab[] = [
    { id: 'admin-portal', kind: 'admin-portal', label: '관리자 포탈', pinned: true },
    { id: 'user-portal', kind: 'user-portal', label: '사용자 포탈', pinned: true },
  ];

  const added = addCustomWorkspaceTab(initialTabs);
  assert.equal(added.tabs.length, 3);
  assert.equal(added.activeTabId, added.tabs[2].id);

  const pinnedAttempt = closeWorkspaceTab(added.tabs, added.activeTabId, 'admin-portal');
  assert.equal(pinnedAttempt.tabs.length, 3);

  const closed = closeWorkspaceTab(added.tabs, added.activeTabId, added.tabs[2].id);
  assert.equal(closed.tabs.length, 2);
  assert.equal(closed.activeTabId, 'user-portal');
});

test('evaluateDepartmentApproval blocks self-approval, resolves nearest approver, and restricts admin fallback', () => {
  // 1. Self-approval blocked
  const selfAttempt = evaluateDepartmentApproval(
    INITIAL_REQUESTS[1],
    { username: 'dev.han', roleId: 'approver' },
    DEPARTMENTS
  );
  assert.equal(selfAttempt.allowed, false);

  // 2. Nearest approver in dept-cloud (approver.park) allowed
  const nearestAllowed = evaluateDepartmentApproval(
    INITIAL_REQUESTS[1],
    { username: 'approver.park', roleId: 'approver' },
    DEPARTMENTS
  );
  assert.equal(nearestAllowed.allowed, true);

  // 3. Admin blocked when an approver exists on department path
  const adminBlocked = evaluateDepartmentApproval(
    INITIAL_REQUESTS[1],
    { username: 'admin', roleId: 'admin' },
    DEPARTMENTS
  );
  assert.equal(adminBlocked.allowed, false);

  // 4. Walks up to parent department (dept-ai -> dept-hq -> director.kim)
  const parentAllowed = evaluateDepartmentApproval(
    { requester: 'dev.han', department: 'AI인프라팀', departmentId: 'dept-ai', status: 'pending_dept' },
    { username: 'director.kim', roleId: 'approver' },
    DEPARTMENTS
  );
  assert.equal(parentAllowed.allowed, true);

  // 5. Admin allowed ONLY when no approver exists along path (dept-tf)
  const adminFallback = evaluateDepartmentApproval(
    { requester: 'dev.han', department: '신규TF팀', departmentId: 'dept-tf', status: 'pending_dept' },
    { username: 'admin', roleId: 'admin' },
    DEPARTMENTS
  );
  assert.equal(adminFallback.allowed, true);

  // 6. Expired role denied
  const expiredRole = evaluateDepartmentApproval(
    INITIAL_REQUESTS[1],
    { username: 'approver.park', roleId: 'approver', roleExpiresAt: '2026-11-01' },
    DEPARTMENTS,
    '2026-11-23'
  );
  assert.equal(expiredRole.allowed, false);
});

test('canChangeUserRole protects last active admin and toggleUserVmPower updates VM power state', () => {
  const users: PortalAccountUser[] = [
    {
      id: 'u1',
      username: 'admin',
      displayName: '관리자',
      email: 'admin@local',
      phone: '010',
      departmentId: 'dept-hq',
      departmentName: '기술본부',
      roleId: 'admin',
      status: 'active',
      createdAt: '2026. 10. 01.',
    },
    {
      id: 'u2',
      username: 'dev.han',
      displayName: '한개발',
      email: 'han@local',
      phone: '010',
      departmentId: 'dept-cloud',
      departmentName: '클라우드개발팀',
      roleId: 'user',
      status: 'active',
      createdAt: '2026. 10. 15.',
    },
  ];
  assert.equal(canChangeUserRole(users, 'u1', 'user').allowed, false);
  assert.equal(canChangeUserRole(users, 'u2', 'operator').allowed, true);

  const toggled = toggleUserVmPower(
    [
      {
        id: 'vm-1',
        name: 'app-01',
        os: 'Ubuntu',
        vcpu: 4,
        memoryGb: 8,
        diskGb: 80,
        cpuUsagePct: 24,
        memUsagePct: 50,
        ip: '10.0.0.10',
        status: 'running',
        createdAt: '2026. 11. 22.',
        linkedVmrcId: 'ubuntu-2404',
      },
    ],
    'vm-1'
  );
  assert.equal(toggled[0].status, 'stopped');
  assert.equal(toggled[0].cpuUsagePct, 0);
});

test('redeemPairingCode validates one-time code and rotates Ed25519 peer generation', () => {
  const basePeer: PortalPeerState = {
    status: 'released',
    aramidAddress: 'https://aramid-core.klic.internal:8443',
    canonicalHost: 'portal.customer.internal',
    peerFingerprint: 'ed25519:old',
    tokenGeneration: 4,
    lastSignedContactAt: '2026. 11. 22. 00:00:00',
    tlsObservation: '관찰 기록',
    executionDelegate: 'platform_admin',
    issuedPairingCode: 'ARAMID-PAIR-7788',
    issuedPairingExpiresAt: '10분 후',
    siteBrandName: 'Aramid Portal',
    siteNoticeBanner: '',
    requestExpiryDays: 14,
    notificationTarget: 'ops@local',
  };

  const mismatch = redeemPairingCode(basePeer, basePeer.aramidAddress, 'WRONG-CODE', '2026. 11. 23.');
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.state.status, 'mismatch');

  const ok = redeemPairingCode(basePeer, basePeer.aramidAddress, 'ARAMID-PAIR-7788', '2026. 11. 23.');
  assert.equal(ok.ok, true);
  assert.equal(ok.state.status, 'connected');
  assert.equal(ok.state.tokenGeneration, 5);
  assert.equal(ok.state.issuedPairingCode, null);
});

test('requestTypeToSubId and subIdToRequestType cover all 13 sidebar request submission types', async () => {
  const { REQUEST_SUBMIT_TYPES_ORDER, requestTypeToSubId, subIdToRequestType } = await import(
    './userPortalState'
  );
  assert.equal(REQUEST_SUBMIT_TYPES_ORDER.length, 13);
  for (const t of REQUEST_SUBMIT_TYPES_ORDER) {
    const subId = requestTypeToSubId(t);
    assert.equal(subIdToRequestType(subId), t);
  }
  assert.equal(requestTypeToSubId('firewall_rule'), 'req-network_access');
  assert.equal(subIdToRequestType('drafts'), null);
  assert.equal(subIdToRequestType('catalog'), null);
});

