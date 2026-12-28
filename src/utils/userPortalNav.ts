import type { PortalRoleId, UserPortalTopNav } from './userPortalState';

export type NavIconKey =
  | 'home'
  | 'requests'
  | 'resources'
  | 'analytics'
  | 'operations'
  | 'admin'
  | 'dashboard'
  | 'account'
  | 'inbox'
  | 'infra'
  | 'service'
  | 'security'
  | 'catalog'
  | 'compute'
  | 'directory'
  | 'metrics'
  | 'reports'
  | 'queue'
  | 'notice'
  | 'org'
  | 'workflow';

export interface PortalLeafNavItem {
  id: string;
  ko: string;
  en: string;
  menuKey?: string;
  allowedRoles?: PortalRoleId[];
}

export interface PortalMidCategory {
  id: string;
  icon: NavIconKey;
  ko: string;
  en: string;
  descKo: string;
  descEn: string;
  allowedRoles?: PortalRoleId[];
  items: PortalLeafNavItem[];
}

export interface PortalMajorCategory {
  id: UserPortalTopNav;
  icon: NavIconKey;
  shortKo: string;
  shortEn: string;
  titleKo: string;
  titleEn: string;
  allowedRoles?: PortalRoleId[];
  groups: PortalMidCategory[];
}

export const PORTAL_NAV_TREE: PortalMajorCategory[] = [
  {
    id: 'home',
    icon: 'home',
    shortKo: '홈',
    shortEn: 'Home',
    titleKo: '홈 · 대시보드',
    titleEn: 'Home · Dashboard',
    groups: [
      {
        id: 'home-dashboard',
        icon: 'dashboard',
        ko: '포털 개요',
        en: 'Portal Overview',
        descKo: '요청 KPI · 최근 내역 · 빠른 신청',
        descEn: 'Request KPIs, recent items & quick submit',
        items: [{ id: 'overview', ko: '개요', en: 'Overview' }],
      },
      {
        id: 'home-account',
        icon: 'account',
        ko: '계정 · 보안',
        en: 'Account & Session',
        descKo: '내 정보 · SSH 키 · 접속 이력 · 알림',
        descEn: 'Profile, SSH keys, sessions & alerts',
        items: [
          { id: 'account', ko: '나의 정보', en: 'My Profile' },
          { id: 'ssh-sessions', ko: 'SSH 키 · 접속 이력', en: 'SSH Keys & Sessions' },
          { id: 'notification-prefs', ko: '알림 수신 설정', en: 'Notification Settings' },
        ],
      },
    ],
  },
  {
    id: 'requests',
    icon: 'requests',
    shortKo: '신청',
    shortEn: 'Requests',
    titleKo: '신청 · 워크플로',
    titleEn: 'Requests · Workflow',
    groups: [
      {
        id: 'req-status',
        icon: 'inbox',
        ko: '요청 현황 · 보관함',
        en: 'Request History & Inbox',
        descKo: '전체·내 요청 · 부서 승인함 · 임시 저장',
        descEn: 'Track requests, dept approvals & drafts',
        items: [
          { id: 'all', ko: '전체 요청', en: 'All Requests' },
          { id: 'my-requests', ko: '내 요청', en: 'My Requests' },
          {
            id: 'approvals',
            ko: '부서 승인함',
            en: 'Dept Approvals',
            allowedRoles: ['approver', 'admin'],
          },
          { id: 'drafts', ko: '임시 저장', en: 'Drafts' },
        ],
      },
      {
        id: 'req-infra',
        icon: 'infra',
        ko: '인프라 · 자원 신청',
        en: 'Infra & Compute Requests',
        descKo: '가상 서버 생성·변경·삭제 및 배정',
        descEn: 'VM creation, resize, delete & quota',
        items: [
          { id: 'submit-hub', ko: '요청 제출', en: 'Submit Request' },
          { id: 'req-vm_create', ko: '가상 서버', en: 'Virtual Server' },
          { id: 'req-resource_scale', ko: '자원 변경', en: 'Resize Resource' },
          { id: 'req-resource_delete', ko: '자원 삭제', en: 'Delete Resource' },
          { id: 'req-resource_allocation', ko: '자원 배정', en: 'Resource Allocation' },
        ],
      },
      {
        id: 'req-service',
        icon: 'service',
        ko: '서비스 · 운영 신청',
        en: 'Service & Operations',
        descKo: '수동 작업·서비스 등록·중단·운영',
        descEn: 'Manual tasks, service lifecycle & ops',
        items: [
          { id: 'req-manual_task', ko: '수동 작업', en: 'Manual Task' },
          { id: 'req-service_register', ko: '서비스 등록', en: 'Register Service' },
          { id: 'req-service_retirement', ko: '서비스 중단·정리', en: 'Service Retirement' },
          { id: 'req-general_operation', ko: '일반 운영 요청', en: 'General Operation' },
        ],
      },
      {
        id: 'req-access',
        icon: 'security',
        ko: '접근 · 보안 · 복원',
        en: 'Access, Security & Recovery',
        descKo: '접속·네트워크·계정·복원·장애 대응',
        descEn: 'Access grants, firewall, restore & P1',
        items: [
          { id: 'req-access_grant', ko: '접속 권한 요청', en: 'Access Grant' },
          { id: 'req-network_access', ko: '네트워크 접근 요청', en: 'Network Access' },
          { id: 'req-account_access', ko: '계정 접근 요청', en: 'Account Access' },
          { id: 'req-data_restore', ko: '데이터 복원 요청', en: 'Data Restore' },
          { id: 'req-incident_response', ko: '장애 대응 요청', en: 'Incident Response' },
        ],
      },
      {
        id: 'req-guide',
        icon: 'catalog',
        ko: '카탈로그 · 안내',
        en: 'Catalog & Guidance',
        descKo: 'Aramid 표준 규격 및 신청 절차',
        descEn: 'Synced catalog presets & policies',
        items: [
          { id: 'catalog', ko: '카탈로그', en: 'Catalog', menuKey: 'catalog' },
          { id: 'guidance', ko: '신청 안내', en: 'Guidance' },
        ],
      },
    ],
  },
  {
    id: 'resources',
    icon: 'resources',
    shortKo: '자원',
    shortEn: 'Resources',
    titleKo: '자원 · 서비스',
    titleEn: 'Resources · Services',
    groups: [
      {
        id: 'res-compute',
        icon: 'compute',
        ko: '내 컴퓨트 · 수명주기',
        en: 'Compute & Lifecycle',
        descKo: '소유 VM · 백업 스냅샷 · 접속 권한 · 이벤트',
        descEn: 'VMs, backups, access grants & events',
        items: [
          { id: 'my-vms', ko: '내 자원', en: 'My Resources' },
          { id: 'backups', ko: '백업 · 스냅샷 현황', en: 'Backups & Snapshots' },
          { id: 'access-grants', ko: '내 접속 · 방화벽 권한', en: 'Access & Firewall Grants' },
          { id: 'events', ko: '이벤트', en: 'Events' },
        ],
      },
      {
        id: 'res-services',
        icon: 'directory',
        ko: '서비스 디렉터리',
        en: 'Service Directory',
        descKo: '등록 서비스 현황 및 제공 범위',
        descEn: 'Registered services & Aramid scopes',
        items: [
          { id: 'service-directory', ko: '서비스 목록', en: 'Services', menuKey: 'service-directory' },
          { id: 'service-guide', ko: '서비스 제공 범위', en: 'Service Scope' },
        ],
      },
    ],
  },
  {
    id: 'analytics',
    icon: 'analytics',
    shortKo: '통계',
    shortEn: 'Analytics',
    titleKo: '통계 · 리포트',
    titleEn: 'Analytics · Reports',
    groups: [
      {
        id: 'ana-metrics',
        icon: 'metrics',
        ko: '요청 · 가동률 지표',
        en: 'Metrics & SLO',
        descKo: '요청·부서별 할당량 및 30일 SLO',
        descEn: 'Request distribution, quotas & SLO',
        items: [
          { id: 'request-trend', ko: '요청 · 자원 통계', en: 'Requests & Quotas' },
          { id: 'slo', ko: '가동률 · SLO', en: 'Uptime & SLO' },
        ],
      },
      {
        id: 'ana-reports',
        icon: 'reports',
        ko: '보고서 · 만족도',
        en: 'Reports & Feedback',
        descKo: '정기 월간 보고서 및 서비스 만족도',
        descEn: 'Monthly exports & user satisfaction',
        items: [
          { id: 'reports', ko: '보고서', en: 'Reports' },
          { id: 'satisfaction', ko: '만족도', en: 'Satisfaction', menuKey: 'satisfaction' },
        ],
      },
    ],
  },
  {
    id: 'operations',
    icon: 'operations',
    shortKo: '운영',
    shortEn: 'Operations',
    titleKo: '운영 · 처리',
    titleEn: 'Operations · Queue',
    allowedRoles: ['approver', 'operator', 'admin'],
    groups: [
      {
        id: 'ops-queue',
        icon: 'queue',
        ko: '승인 · 운영 처리',
        en: 'Approvals & Intake',
        descKo: '부서 승인·운영자 접수·작업 일지',
        descEn: 'Dept approval, intake & work logs',
        items: [
          { id: 'todo', ko: '처리할 것', en: 'Action Queue' },
          { id: 'work-logs', ko: '작업 일지', en: 'Work Logs', menuKey: 'work-logs' },
        ],
      },
      {
        id: 'ops-policy',
        icon: 'notice',
        ko: '공지 · SLA 정책',
        en: 'Notices & SLA',
        descKo: '정기 점검 일정 및 응답 기준 안내',
        descEn: 'Maintenance windows & SLA targets',
        items: [{ id: 'notices', ko: '운영 공지 · SLA', en: 'Notices & SLA' }],
      },
    ],
  },
  {
    id: 'admin',
    icon: 'admin',
    shortKo: '관리',
    shortEn: 'Admin',
    titleKo: '관리 · 설정',
    titleEn: 'Admin · Settings',
    allowedRoles: ['admin'],
    groups: [
      {
        id: 'adm-org',
        icon: 'org',
        ko: '조직 · 권한 · 메뉴',
        en: 'Org, Roles & Menus',
        descKo: '부서·가입 승인·역할·사이드바 노출',
        descEn: 'Departments, users, roles & menu visibility',
        items: [
          { id: 'people', ko: '부서 · 사람', en: 'Departments & Users' },
          { id: 'roles', ko: '권한 목록', en: 'Roles' },
          { id: 'menu', ko: '메뉴 설정', en: 'Menu Config' },
        ],
      },
      {
        id: 'adm-sys',
        icon: 'workflow',
        ko: '업무 · 메일 · Aramid 연결',
        en: 'Workflow, Mail & Pairing',
        descKo: '코드·서식·템플릿·메일 발송·연결',
        descEn: 'Codes, forms, packages, outbox & pairing',
        items: [
          { id: 'workflow', ko: '코드 · 요청 서식', en: 'Codes & Request Forms' },
          { id: 'templates-pkg', ko: '템플릿 · 패키지', en: 'Templates & Packages' },
          { id: 'mail-outbox', ko: '메일 발송함', en: 'Mail Outbox' },
          { id: 'site', ko: '사이트 설정', en: 'Site Settings' },
          { id: 'pairing', ko: 'Aramid 연결', en: 'Aramid Pairing' },
        ],
      },
    ],
  },
];

function isRoleAllowed(allowedRoles: PortalRoleId[] | undefined, roleId?: PortalRoleId): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  if (!roleId) return true;
  return allowedRoles.includes(roleId);
}

export function getVisibleMajorsForRole(roleId?: PortalRoleId): PortalMajorCategory[] {
  return PORTAL_NAV_TREE.filter((major) => isRoleAllowed(major.allowedRoles, roleId));
}

export function getVisibleGroupsForMajor(
  majorId: UserPortalTopNav,
  hiddenMenus: Record<string, boolean>,
  roleId?: PortalRoleId
): PortalMidCategory[] {
  const major = PORTAL_NAV_TREE.find((m) => m.id === majorId) ?? PORTAL_NAV_TREE[0];
  return major.groups
    .filter((group) => isRoleAllowed(group.allowedRoles, roleId))
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          (!item.menuKey || !hiddenMenus[item.menuKey]) &&
          isRoleAllowed(item.allowedRoles, roleId)
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function getFirstVisibleSubId(
  majorId: UserPortalTopNav,
  hiddenMenus: Record<string, boolean>,
  roleId?: PortalRoleId
): string {
  const visibleGroups = getVisibleGroupsForMajor(majorId, hiddenMenus, roleId);
  return visibleGroups[0]?.items[0]?.id ?? 'overview';
}

export function findGroupIdForSubId(
  majorId: UserPortalTopNav,
  subId: string,
  hiddenMenus: Record<string, boolean>,
  roleId?: PortalRoleId
): string | null {
  const visibleGroups = getVisibleGroupsForMajor(majorId, hiddenMenus, roleId);
  const found = visibleGroups.find((g) => g.items.some((i) => i.id === subId));
  return found?.id ?? visibleGroups[0]?.id ?? null;
}

export function resolveNavBreadcrumb(
  majorId: UserPortalTopNav,
  subId: string,
  lang: 'ko' | 'en' = 'ko'
): { majorLabel: string; midLabel: string; leafLabel: string } {
  const major = PORTAL_NAV_TREE.find((m) => m.id === majorId) ?? PORTAL_NAV_TREE[0];
  for (const grp of major.groups) {
    const leaf = grp.items.find((i) => i.id === subId);
    if (leaf) {
      return {
        majorLabel: lang === 'ko' ? major.shortKo : major.shortEn,
        midLabel: lang === 'ko' ? grp.ko : grp.en,
        leafLabel: lang === 'ko' ? leaf.ko : leaf.en,
      };
    }
  }
  const firstGrp = major.groups[0];
  const firstLeaf = firstGrp.items[0];
  return {
    majorLabel: lang === 'ko' ? major.shortKo : major.shortEn,
    midLabel: lang === 'ko' ? firstGrp.ko : firstGrp.en,
    leafLabel: lang === 'ko' ? firstLeaf.ko : firstLeaf.en,
  };
}
