import type {
  BaseRequestCounters,
  PortalAccountUser,
  PortalDepartment,
  PortalPeerState,
  PortalRoleDefinition,
  QuickRequestType,
  RequestDraft,
  RequestWorkLog,
  UserPortalEvent,
  UserServiceRequest,
  UserVmResource,
} from '../utils/userPortalState';

export const USER_PORTAL_BASE_COUNTERS: BaseRequestCounters = {
  total: 106,
  pendingDept: 14,
  pendingIntake: 13,
  inProgress: 13,
  completed: 26,
};

export const INITIAL_PORTAL_ROLES: PortalRoleDefinition[] = [
  {
    id: 'user',
    name: '사용자',
    summary: '신청, 내 요청·자원 조회, 전원, 보고서',
    locked: true,
    scopes: ['portal.request:submit', 'portal.request:read', 'portal.resource:read', 'portal.resource:power', 'portal.monitor:read'],
  },
  {
    id: 'approver',
    name: '부서 승인자',
    summary: 'user + 부서 요청 조회·승인, 작업 일지, 처리할 요청',
    locked: true,
    scopes: ['portal.request:submit', 'portal.request:read', 'portal.request:approve', 'portal.resource:read', 'portal.monitor:read'],
  },
  {
    id: 'operator',
    name: '운영자',
    summary: 'user + 지정된 요청 종류 접수·작업 (협조·일지·완료·정리 재시도)',
    locked: true,
    scopes: ['portal.request:submit', 'portal.request:read', 'portal.resource:read', 'portal.resource:power', 'portal.backup:read', 'portal.security:manage', 'portal.template:read'],
  },
  {
    id: 'viewer',
    name: '조회자',
    summary: '조회 전용 (신청·승인·전원 제어 불가)',
    locked: true,
    scopes: ['portal.request:read', 'portal.resource:read', 'portal.monitor:read'],
  },
  {
    id: 'admin',
    name: '관리자',
    summary: '전체 권한 (portal.admin 포함 · 사람·역할·메뉴·업무·사이트·Aramid 연결)',
    locked: true,
    scopes: ['portal.admin', 'portal.request:submit', 'portal.request:read', 'portal.request:approve', 'portal.resource:read', 'portal.resource:power', 'portal.monitor:read', 'portal.backup:read', 'portal.security:manage', 'portal.template:read'],
  },
];

export const INITIAL_PORTAL_DEPARTMENTS: PortalDepartment[] = [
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
    id: 'dept-platform',
    name: '플랫폼운영팀',
    parentId: 'dept-hq',
    approverUsernames: ['approver.park'],
    quotaVcpu: 96,
    quotaMemoryGb: 384,
    quotaDiskGb: 8192,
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
    id: 'dept-sec',
    name: '인프라보안팀',
    parentId: 'dept-hq',
    approverUsernames: ['approver.lee'],
    quotaVcpu: 48,
    quotaMemoryGb: 192,
    quotaDiskGb: 4096,
  },
  {
    id: 'dept-ai',
    name: 'AI인프라팀',
    parentId: 'dept-hq',
    approverUsernames: [], // 상위 부서(기술본부) 최근접 승인자 경로 테스트용
    quotaVcpu: 64,
    quotaMemoryGb: 256,
    quotaDiskGb: 6144,
  },
  {
    id: 'dept-tf',
    name: '신규TF팀',
    parentId: null, // 경로상 승인자 없음 → 관리자 대체 승인 테스트용
    approverUsernames: [],
    quotaVcpu: 32,
    quotaMemoryGb: 128,
    quotaDiskGb: 2048,
  },
];

export const INITIAL_PORTAL_USERS: PortalAccountUser[] = [
  {
    id: 'usr-admin',
    username: 'admin',
    displayName: '관리자 (admin)',
    email: 'admin@portal.customer.local',
    phone: '010-4001-0001',
    departmentId: 'dept-platform',
    departmentName: '플랫폼운영팀',
    roleId: 'admin',
    status: 'active',
    createdAt: '2026. 10. 01.',
  },
  {
    id: 'usr-approver',
    username: 'approver.park',
    displayName: '박부서 (부서 승인자)',
    email: 'park.approver@portal.customer.local',
    phone: '010-4001-1024',
    departmentId: 'dept-platform',
    departmentName: '플랫폼운영팀',
    roleId: 'approver',
    status: 'active',
    createdAt: '2026. 10. 05.',
  },
  {
    id: 'usr-operator',
    username: 'ops.choi',
    displayName: '최운영 (운영자)',
    email: 'choi.ops@portal.customer.local',
    phone: '010-4001-2048',
    departmentId: 'dept-platform',
    departmentName: '플랫폼운영팀',
    roleId: 'operator',
    status: 'active',
    createdAt: '2026. 10. 08.',
  },
  {
    id: 'usr-user',
    username: 'dev.han',
    displayName: '한개발 (사용자)',
    email: 'han.dev@portal.customer.local',
    phone: '010-4001-3310',
    departmentId: 'dept-cloud',
    departmentName: '클라우드개발팀',
    roleId: 'user',
    status: 'active',
    createdAt: '2026. 10. 15.',
  },
  {
    id: 'usr-viewer',
    username: 'audit.jung',
    displayName: '정감사 (조회자)',
    email: 'jung.audit@portal.customer.local',
    phone: '010-4001-4420',
    departmentId: 'dept-sec',
    departmentName: '인프라보안팀',
    roleId: 'viewer',
    status: 'active',
    createdAt: '2026. 10. 20.',
  },
  {
    id: 'usr-pending-1',
    username: 'new.yoon',
    displayName: '윤신규 (가입 승인 대기)',
    email: 'yoon.new@portal.customer.local',
    phone: '010-4001-7790',
    departmentId: 'dept-ai',
    departmentName: 'AI인프라팀',
    roleId: 'user',
    status: 'pending_signup',
    createdAt: '2026. 11. 22.',
  },
];

export const INITIAL_USER_REQUESTS: UserServiceRequest[] = [
  {
    id: '2026110046',
    category: '일반 운영 요청',
    type: 'manual_task',
    title: 'demo-120 테스트 환경 초기화',
    status: 'rejected',
    requestedAt: '2026. 11. 20. 01:57:03',
    requester: 'admin',
    requesterDisplayName: '관리자 (admin)',
    department: '플랫폼운영팀',
    departmentId: 'dept-platform',
    rejectReason: '야간 배치 작업 진행 중으로 초기화 불가 (주간 창 재신청 필요)',
    detail: '스테이징 테스트 클러스터 스냅샷 초기화 및 기존 볼륨 정리 요청',
  },
  {
    id: '2026110042',
    category: '일반 운영 요청',
    type: 'service_register',
    title: 'demo-115 모니터링 대상 추가',
    status: 'completed',
    requestedAt: '2026. 11. 18. 04:57:03',
    requester: 'admin',
    requesterDisplayName: '관리자 (admin)',
    department: '플랫폼운영팀',
    departmentId: 'dept-platform',
    serviceRequestId: 'psr-20261118-042',
    approvedBy: 'approver.park',
    acceptedBy: 'ops.choi',
    detail: 'Prometheus Node Exporter 타겟 4대 등록 및 Grafana 대시보드 연동 완료',
    workLogs: [
      {
        id: 'wl-42-1',
        requestId: '2026110042',
        requestTitle: 'demo-115 모니터링 대상 추가',
        author: 'ops.choi',
        summary: 'Prometheus scrape config 반영 및 알림 룰 검증 완료',
        createdAt: '2026. 11. 18. 06:12:40',
      },
    ],
  },
  {
    id: '2026110045',
    category: '방화벽 규칙 요청',
    type: 'firewall_rule',
    title: 'demo-119 로그 수집기 방화벽 허용 (TCP 3100)',
    status: 'pending_dept',
    requestedAt: '2026. 11. 19. 16:57:03',
    requester: 'dev.han',
    requesterDisplayName: '한개발 (사용자)',
    department: '클라우드개발팀',
    departmentId: 'dept-cloud',
    targetPlatform: 'Proxmox VE · klic-dj-lta3',
    detail: '클라우드개발팀 스테이징 서브넷에서 중앙 Loki 수집기(TCP 3100) 인바운드 허용 요청',
    attachments: [{ id: 'att-1', name: 'loki-firewall-matrix.pdf', sizeKb: 248 }],
    specialMeta: {
      firewallSourceCidr: '10.42.8.0/24',
      firewallDestPort: '3100',
      firewallProtocol: 'TCP',
      firewallAction: 'ALLOW',
    },
  },
  {
    id: '2026110041',
    category: '데이터 복원 요청',
    type: 'data_restore',
    title: 'demo-114 PBS 증분 백업 시점 복원',
    status: 'completed',
    requestedAt: '2026. 11. 17. 19:57:03',
    requester: 'admin',
    requesterDisplayName: '관리자 (admin)',
    department: '플랫폼운영팀',
    departmentId: 'dept-platform',
    serviceRequestId: 'psr-20261117-041',
    approvedBy: 'approver.park',
    acceptedBy: 'ops.choi',
    detail: 'Proxmox Backup Server 야간 스냅샷에서 /var/lib/app-archive 경로 복원 완료',
    specialMeta: {
      restoreBackupId: 'pbs-20261117-0200-inc',
      restoreTargetPath: '/var/lib/app-archive',
    },
  },
  {
    id: '2026110044',
    category: '접속 권한 요청',
    type: 'access_grant',
    title: 'demo-117 배포 일정 협의',
    status: 'cancelled',
    requestedAt: '2026. 11. 18. 22:57:03',
    requester: 'admin',
    requesterDisplayName: '관리자 (admin)',
    department: '클라우드개발팀',
    departmentId: 'dept-cloud',
    detail: '릴리즈 브랜치 배포 창 변경에 따른 요청자 자진 취소',
  },
  {
    id: '2026110040',
    category: '서비스 중단·정리',
    type: 'service_retirement',
    title: 'legacy-billing-v1 서비스 중단 및 자원 정리',
    status: 'in_progress',
    requestedAt: '2026. 11. 17. 11:20:14',
    requester: 'dev.han',
    requesterDisplayName: '한개발 (사용자)',
    department: '클라우드개발팀',
    departmentId: 'dept-cloud',
    serviceRequestId: 'psr-20261117-040',
    approvedBy: 'approver.park',
    acceptedBy: 'ops.choi',
    targetPlatform: 'VMware vCenter · 192.168.1.5',
    detail: '구버전 정산 API 서비스 종료 및 DNS·방화벽·스토리지 볼륨 일괄 정리',
    cooperations: [
      {
        id: 'coop-1',
        team: '인프라보안팀',
        summary: '기존 인바운드 방화벽 정책 비활성화 확인',
        status: 'done',
        updatedAt: '2026. 11. 18. 10:20:00',
      },
      {
        id: 'coop-2',
        team: '스토리지운영파트',
        summary: 'Ceph RBD 잔여 스냅샷 언마운트 및 회수',
        status: 'requested',
        updatedAt: '2026. 11. 19. 14:15:00',
      },
    ],
    workLogs: [
      {
        id: 'wl-40-1',
        requestId: '2026110040',
        requestTitle: 'legacy-billing-v1 서비스 중단 및 자원 정리',
        author: 'ops.choi',
        summary: '트래픽 드레인 완료, RBD 볼륨 정리 1차 시도에서 잠금 감지되어 재시도 대기',
        createdAt: '2026. 11. 19. 15:02:11',
      },
    ],
    specialMeta: {
      retirementServiceName: 'legacy-billing-v1',
      retirementCleanupState: 'failed',
    },
  },
  {
    id: '2026110039',
    category: '자원 변경 요청',
    type: 'resource_scale',
    title: 'gitlab-ce 메모리 16GB → 24GB 증설',
    status: 'pending_intake',
    requestedAt: '2026. 11. 16. 15:08:42',
    requester: 'dev.han',
    requesterDisplayName: '한개발 (사용자)',
    department: '클라우드개발팀',
    departmentId: 'dept-cloud',
    approvedBy: 'approver.park',
    targetPlatform: 'Proxmox VE · klic-dj-lta3',
    detail: 'CI 파이프라인 동시 실행 증가에 따른 메모리 핫플러그 증설 요청 (부서 승인 완료)',
  },
];

export const INITIAL_REQUEST_DRAFTS: RequestDraft[] = [
  {
    id: 'draft-101',
    type: 'vm_create',
    title: '스테이징 분석 배치 서버 (임시)',
    department: '클라우드개발팀',
    targetPlatform: 'proxmox',
    detail: '월말 정산 분석용 Ubuntu 24.04 VM 초안 (부서 검토 후 제출 예정)',
    savedAt: '2026. 11. 22. 14:20:11',
    attachments: [{ id: 'att-d1', name: 'capacity-plan-q4.xlsx', sizeKb: 142 }],
  },
];

export const INITIAL_WORK_LOGS: RequestWorkLog[] = [
  {
    id: 'wl-40-1',
    requestId: '2026110040',
    requestTitle: 'legacy-billing-v1 서비스 중단 및 자원 정리',
    author: 'ops.choi',
    summary: '트래픽 드레인 완료, RBD 볼륨 정리 1차 시도에서 잠금 감지되어 재시도 대기',
    createdAt: '2026. 11. 19. 15:02:11',
  },
  {
    id: 'wl-42-1',
    requestId: '2026110042',
    requestTitle: 'demo-115 모니터링 대상 추가',
    author: 'ops.choi',
    summary: 'Prometheus scrape config 반영 및 알림 룰 검증 완료',
    createdAt: '2026. 11. 18. 06:12:40',
  },
];

export const SAMPLE_PROVISIONED_VMS: UserVmResource[] = [
  {
    id: 'uvm-win10',
    name: 'dev-win10-workstation',
    os: 'Windows 10 x64',
    vcpu: 8,
    memoryGb: 12,
    diskGb: 256,
    cpuUsagePct: 22,
    memUsagePct: 58,
    ip: '192.168.1.56',
    status: 'running',
    createdAt: '2026. 11. 18.',
    linkedVmrcId: 'win10-x64',
    platform: 'Proxmox VE · klic-dj-lta3',
    serviceName: '사내 개발 VDI',
  },
  {
    id: 'uvm-ubuntu',
    name: 'app-ubuntu-2404',
    os: 'Ubuntu 24.04 LTS',
    vcpu: 4,
    memoryGb: 8,
    diskGb: 80,
    cpuUsagePct: 14,
    memUsagePct: 36,
    ip: '10.42.0.10',
    status: 'running',
    createdAt: '2026. 11. 19.',
    linkedVmrcId: 'ubuntu-2404',
    platform: 'VMware vCenter · 192.168.1.5',
    serviceName: '고객 API 게이트웨이',
  },
];

export const INITIAL_USER_EVENTS: UserPortalEvent[] = [];

export interface QuickRequestOption {
  type: QuickRequestType;
  labelKo: string;
  labelEn: string;
  descKo: string;
  descEn: string;
  categoryKo: string;
  defaultTitle: string;
  group: 'infra' | 'service' | 'access_ops';
  scopeHint?: string;
  slaHint?: string;
  isSpecial?: boolean;
}

export const QUICK_REQUEST_OPTIONS: QuickRequestOption[] = [
  {
    type: 'vm_create',
    labelKo: '가상 서버',
    labelEn: 'Virtual Server',
    descKo: '신규 VM 인스턴스 생성',
    descEn: 'Provision new VM instance',
    categoryKo: '가상 서버',
    defaultTitle: '신규 개발용 가상 서버 생성',
    group: 'infra',
    scopeHint: 'portal.request:submit · portal.template:read',
    slaHint: '승인 후 평균 15분 내 배포',
  },
  {
    type: 'manual_task',
    labelKo: '수동 작업',
    labelEn: 'Manual Task',
    descKo: '운영·점검 작업 의뢰',
    descEn: 'Request operator task',
    categoryKo: '수동 작업',
    defaultTitle: '클러스터 정기 점검 수동 작업 요청',
    group: 'service',
    scopeHint: 'portal.request:submit',
    slaHint: '운영자 접수 후 일정 협의',
  },
  {
    type: 'resource_scale',
    labelKo: '자원 변경',
    labelEn: 'Resize Resource',
    descKo: 'CPU·메모리·디스크 증설',
    descEn: 'Scale CPU, RAM or disk',
    categoryKo: '자원 변경',
    defaultTitle: '가상 서버 CPU·메모리 증설 요청',
    group: 'infra',
    scopeHint: 'portal.request:submit · portal.resource:read',
    slaHint: '핫플러그 시 무중단 반영',
  },
  {
    type: 'resource_delete',
    labelKo: '자원 삭제',
    labelEn: 'Delete Resource',
    descKo: '미사용 인스턴스 반납',
    descEn: 'Retire unused VM resources',
    categoryKo: '자원 삭제',
    defaultTitle: '테스트 만료 가상 서버 반납 및 삭제',
    group: 'infra',
    scopeHint: 'portal.request:submit · portal.resource:read',
    slaHint: '최종 스냅샷 확인 후 삭제',
  },
  {
    type: 'access_grant',
    labelKo: '접속 권한 요청',
    labelEn: 'Access Grant',
    descKo: 'VMRC·VPN·점프호스트 접속',
    descEn: 'Request VMRC, VPN or jump access',
    categoryKo: '접속 권한 요청',
    defaultTitle: 'VMRC 콘솔 및 VPN 접속 권한 신청',
    group: 'access_ops',
    scopeHint: 'portal.security:manage',
    slaHint: '부서 승인 후 즉시 적용',
  },
  {
    type: 'service_register',
    labelKo: '서비스 등록',
    labelEn: 'Register Service',
    descKo: '도메인·모니터링·SLO 연동',
    descEn: 'Register endpoint & SLO alerts',
    categoryKo: '서비스 등록',
    defaultTitle: '신규 API 서비스 및 모니터링 등록',
    group: 'service',
    scopeHint: 'portal.request:submit · portal.monitor:read',
    slaHint: '서비스 목록 자동 반영',
  },
];

export const EXTENDED_REQUEST_OPTIONS: QuickRequestOption[] = [
  {
    type: 'resource_allocation',
    labelKo: '자원 배정',
    labelEn: 'Resource Allocation',
    descKo: '부서 쿼터·클러스터 풀 배정',
    descEn: 'Allocate department quota & pool',
    categoryKo: '자원 배정',
    defaultTitle: '프로젝트 클러스터 자원 쿼터 배정 신청',
    group: 'infra',
    scopeHint: 'portal.request:submit',
    slaHint: '한도 검토 후 1영업일 내 반영',
  },
  {
    type: 'service_retirement',
    labelKo: '서비스 중단·정리',
    labelEn: 'Service Retirement',
    descKo: '서비스 종료 및 연관 자원 회수',
    descEn: 'Retire service & cleanup resources',
    categoryKo: '서비스 중단·정리',
    defaultTitle: '만료 서비스 중단 및 잔여 자원 정리',
    group: 'service',
    scopeHint: 'portal.request:submit · /retirement-*',
    slaHint: '정리 실패 시 retry-cleanup 지원',
    isSpecial: true,
  },
  {
    type: 'network_access',
    labelKo: '네트워크 접근 요청',
    labelEn: 'Network Access',
    descKo: '방화벽 ACL·포트·VLAN 허용',
    descEn: 'Firewall ACL, port & VLAN access',
    categoryKo: '네트워크 접근 요청',
    defaultTitle: '업무망 서비스 포트 네트워크 접근(방화벽) 신청',
    group: 'access_ops',
    scopeHint: 'portal.security:manage · /security-*',
    slaHint: '보안 검토 후 정책 반영',
    isSpecial: true,
  },
  {
    type: 'account_access',
    labelKo: '계정 접근 요청',
    labelEn: 'Account Access',
    descKo: 'OS·DB·K8s 계정 및 권한 부여',
    descEn: 'OS, DB or K8s account & privilege',
    categoryKo: '계정 접근 요청',
    defaultTitle: '스테이징 서버 SSH·DB 계정 접근 권한 신청',
    group: 'access_ops',
    scopeHint: 'portal.security:manage',
    slaHint: '만료 기간 자동 회수 정책 적용',
  },
  {
    type: 'data_restore',
    labelKo: '데이터 복원 요청',
    labelEn: 'Data Restore',
    descKo: 'PBS 백업 스냅샷·파일 복원',
    descEn: 'Restore from backup snapshot',
    categoryKo: '데이터 복원 요청',
    defaultTitle: 'PBS 백업 스냅샷 특정 경로 데이터 복원 요청',
    group: 'access_ops',
    scopeHint: 'portal.backup:read · /restore-*',
    slaHint: '무결성 검증 후 지정 경로 복원',
    isSpecial: true,
  },
  {
    type: 'incident_response',
    labelKo: '장애 대응 요청',
    labelEn: 'Incident Response',
    descKo: '서비스 이상·성능 저하 긴급 지원',
    descEn: 'Urgent incident & outage response',
    categoryKo: '장애 대응 요청',
    defaultTitle: '프로덕션 서비스 응답 지연 긴급 장애 대응 요청',
    group: 'access_ops',
    scopeHint: 'portal.monitor:read · 긴급 알림 연동',
    slaHint: 'P1 긴급 15분 이내 운영자 응답',
  },
  {
    type: 'general_operation',
    labelKo: '일반 운영 요청',
    labelEn: 'General Operation',
    descKo: '설정 변경·패치·운영 지원 문의',
    descEn: 'Config change, patching & ops support',
    categoryKo: '일반 운영 요청',
    defaultTitle: '운영 환경 설정 변경 및 로그 보관 주기 조정',
    group: 'service',
    scopeHint: 'portal.request:submit',
    slaHint: '영업시간 내 순차 접수',
  },
];

export const ALL_SUBMISSION_REQUEST_OPTIONS: QuickRequestOption[] = [
  ...QUICK_REQUEST_OPTIONS,
  ...EXTENDED_REQUEST_OPTIONS,
];

export const SPECIAL_REQUEST_OPTIONS: QuickRequestOption[] = EXTENDED_REQUEST_OPTIONS.filter(
  (o) => o.isSpecial
);

export interface CatalogItem {
  id: string;
  name: string;
  provider: 'proxmox' | 'vcenter' | 'cloudstack' | 'kubernetes';
  providerLabel: string;
  os: string;
  vcpu: number;
  memoryGb: number;
  diskGb: number;
  slaTarget: string;
  approvalPolicy: string;
  description: string;
}

export const ARAMID_SYNCED_CATALOG: CatalogItem[] = [
  {
    id: 'cat-web-std',
    name: '표준 웹/API 서버 (Ubuntu 24.04)',
    provider: 'proxmox',
    providerLabel: 'Proxmox VE · klic-dj-lta3',
    os: 'Ubuntu 24.04 LTS',
    vcpu: 4,
    memoryGb: 16,
    diskGb: 120,
    slaTarget: '15분 이내 자동 배포',
    approvalPolicy: '부서 승인 → 운영자 접수',
    description: 'Docker·Node·Go 서비스용 기본 클라우드 이미지. 자동 모니터링 에이전트 포함.',
  },
  {
    id: 'cat-win-vdi',
    name: '업무용 Windows 워크스테이션',
    provider: 'vcenter',
    providerLabel: 'VMware vCenter · 192.168.1.5',
    os: 'Windows 11 24H2',
    vcpu: 8,
    memoryGb: 16,
    diskGb: 256,
    slaTarget: '20분 이내 배포',
    approvalPolicy: '부서 승인 → VMRC 권한 연동',
    description: '보안망 VMRC 원격 콘솔 접속에 최적화된 Windows 개발·운영 단말.',
  },
  {
    id: 'cat-cs-ha',
    name: '고성능 DB/캐시 인스턴스 (Rocky 9)',
    provider: 'cloudstack',
    providerLabel: 'Apache CloudStack · kr-zone-01',
    os: 'Rocky Linux 9.4',
    vcpu: 8,
    memoryGb: 32,
    diskGb: 512,
    slaTarget: '30분 이내 배포',
    approvalPolicy: '부서 승인 → 보안/운영 검증',
    description: 'NVMe Ceph RBD 볼륨과 야간 증분 백업 정책이 기본 바인딩된 DB 전용 규격.',
  },
  {
    id: 'cat-k8s-ns',
    name: 'Kubernetes 네임스페이스 워크로드',
    provider: 'kubernetes',
    providerLabel: 'Kubernetes / K3s · dev-klic-cloud',
    os: 'Container Runtime (containerd)',
    vcpu: 4,
    memoryGb: 8,
    diskGb: 80,
    slaTarget: '10분 이내 할당',
    approvalPolicy: '부서 승인 → 자동 쿼터 적용',
    description: 'LimitRange·ResourceQuota·NetworkPolicy가 사전 적용된 팀 전용 네임스페이스.',
  },
];

export interface ServiceDirectoryEntry {
  id: string;
  name: string;
  ownerDept: string;
  ownerUser: string;
  endpoint: string;
  tier: '핵심 (99.95%)' | '표준 (99.9%)' | '개발/검증 (99.0%)';
  status: '운영 중' | '정리 진행 중' | '점검 예정';
  linkedVms: number;
  uptime30d: string;
}

export const SERVICE_DIRECTORY_ITEMS: ServiceDirectoryEntry[] = [
  {
    id: 'svc-api-gw',
    name: '고객 API 게이트웨이',
    ownerDept: '클라우드개발팀',
    ownerUser: 'dev.han',
    endpoint: 'https://api.customer.internal',
    tier: '핵심 (99.95%)',
    status: '운영 중',
    linkedVms: 4,
    uptime30d: '99.98%',
  },
  {
    id: 'svc-dev-vdi',
    name: '사내 개발 VDI',
    ownerDept: '플랫폼운영팀',
    ownerUser: 'admin',
    endpoint: 'vmrc://vdi.customer.internal',
    tier: '표준 (99.9%)',
    status: '운영 중',
    linkedVms: 6,
    uptime30d: '99.94%',
  },
  {
    id: 'svc-loki-log',
    name: '통합 감사 로그 수집기',
    ownerDept: '인프라보안팀',
    ownerUser: 'audit.jung',
    endpoint: 'https://logs.customer.internal:3100',
    tier: '핵심 (99.95%)',
    status: '운영 중',
    linkedVms: 3,
    uptime30d: '99.99%',
  },
  {
    id: 'svc-legacy-bill',
    name: 'legacy-billing-v1',
    ownerDept: '클라우드개발팀',
    ownerUser: 'dev.han',
    endpoint: 'https://billing-v1.customer.internal',
    tier: '개발/검증 (99.0%)',
    status: '정리 진행 중',
    linkedVms: 2,
    uptime30d: '98.40%',
  },
];

export const INITIAL_PEER_STATE: PortalPeerState = {
  status: 'connected',
  aramidAddress: 'https://aramid-core.klic.internal:8443',
  canonicalHost: 'portal.customer.internal',
  peerFingerprint: 'ed25519:SHA256:klic-peer-gen4-a81c',
  tokenGeneration: 4,
  lastSignedContactAt: '2026. 11. 23. 04:28:12',
  tlsObservation: 'TLS 1.3 · CN=aramid-core.klic.internal (관찰 기록 전용 · 신뢰 판단 미사용)',
  executionDelegate: 'platform_admin (portal:manage + inventory.vms)',
  issuedPairingCode: null,
  issuedPairingExpiresAt: null,
  siteBrandName: 'Aramid Portal',
  siteNoticeBanner: '정기 백업 윈도우: 매일 02:00~04:00 KST (무중단 스냅샷)',
  requestExpiryDays: 14,
  notificationTarget: 'ops-notify@customer.internal · Webhook(#aramid-ops)',
};

export const INITIAL_MAIL_OUTBOX = [
  {
    id: 'mail-901',
    recipient: 'approver.park@portal.customer.local',
    subject: '[승인 요청] #2026110045 demo-119 로그 수집기 방화벽 허용',
    template: 'WORKFLOW_DEPT_APPROVAL',
    status: '발송 완료',
    sentAt: '2026. 11. 19. 16:57:10',
  },
  {
    id: 'mail-902',
    recipient: 'ops.choi@portal.customer.local',
    subject: '[접수 대기] #2026110039 gitlab-ce 메모리 16GB → 24GB 증설',
    template: 'WORKFLOW_OPERATOR_INTAKE',
    status: '발송 완료',
    sentAt: '2026. 11. 16. 16:12:04',
  },
  {
    id: 'mail-903',
    recipient: 'dev.han@portal.customer.local',
    subject: '[정리 주의] #2026110040 legacy-billing-v1 볼륨 정리 재시도 필요',
    template: 'WORKFLOW_CLEANUP_RETRY',
    status: '재발송 대기',
    sentAt: '2026. 11. 19. 15:05:00',
  },
];

export const INITIAL_WORKFLOW_CODES = [
  { group: 'REQ_URGENCY', code: 'P1_URGENT', label: '긴급 (15분 응답)', active: true },
  { group: 'REQ_URGENCY', code: 'P2_NORMAL', label: '일반 (업무시간 내)', active: true },
  { group: 'SECURITY_ZONE', code: 'ZONE_DMZ', label: '외부 DMZ 구간', active: true },
  { group: 'SECURITY_ZONE', code: 'ZONE_INTERNAL', label: '내부 업무망', active: true },
  { group: 'ATTACH_POLICY', code: 'MAX_20MB', label: '첨부 최대 20MB · PDF/XLSX/PNG', active: true },
];
