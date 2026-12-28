import React, { useState, useRef, useEffect } from 'react';
import {
  Cpu,
  MemoryStick,
  HardDrive,
  Server,
  Wrench,
  SlidersHorizontal,
  Trash2,
  KeyRound,
  Layers,
  ArrowRight,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Slash,
  PlayCircle,
  Search,
  Sun,
  Moon,
  MonitorPlay,
  CalendarClock,
  Bell,
  BellRing,
  Menu,
  ChevronRight,
  Download,
  Power,
  ChevronDown,
  UserCheck,
  LogIn,
  UserCog,
} from 'lucide-react';
import {
  USER_PORTAL_BASE_COUNTERS,
  INITIAL_USER_REQUESTS,
  INITIAL_USER_EVENTS,
  QUICK_REQUEST_OPTIONS,
  SPECIAL_REQUEST_OPTIONS,
  ALL_SUBMISSION_REQUEST_OPTIONS,
  SAMPLE_PROVISIONED_VMS,
  INITIAL_PORTAL_DEPARTMENTS,
  INITIAL_PORTAL_ROLES,
  INITIAL_PORTAL_USERS,
  INITIAL_REQUEST_DRAFTS,
  INITIAL_WORK_LOGS,
  type CatalogItem,
} from '../data/userPortalData';
import {
  canChangeUserRole,
  computeRequestSummary,
  computeResourceUsage,
  evaluateDepartmentApproval,
  filterUserRequests,
  generateNextRequestId,
  getRequestStatusLabel,
  redeemPairingCode,
  requestTypeToSubId,
  subIdToRequestType,
  toggleUserVmPower,
  type PortalAccountUser,
  type PortalPeerState,
  type PortalRoleDefinition,
  type PortalRoleId,
  type QuickRequestType,
  type RequestAttachment,
  type RequestDraft,
  type RequestStatus,
  type RequestWorkLog,
  type SpecialRequestMeta,
  type UserPortalEvent,
  type UserPortalTopNav,
  type UserServiceRequest,
  type UserVmResource,
} from '../utils/userPortalState';
import type {
  DurableTaskItem,
  PortalTask,
  ProviderFamily,
} from '../utils/portalState';
import {
  AuthPreviewModal,
  QuickRequestModal,
  RequestDetailModal,
} from './UserPortalModals';
import {
  AccountProfileView,
  AnalyticsSubView,
  CatalogView,
  DraftsView,
  GuidanceView,
  ResourceEventsView,
  ServiceCatalogGuideView,
  ServiceDirectoryView,
} from './user-portal/PortalSubViews';
import {
  AdminAramidPairingView,
  AdminMenuView,
  AdminPeopleView,
  AdminRolesView,
  AdminSiteSettingsView,
  AdminWorkflowConfigView,
  OpsActionQueueView,
  OpsWorkLogsView,
} from './user-portal/PortalOpsAdminViews';
import {
  InlineRequestFormView,
  RequestSubmitHubView,
} from './user-portal/RequestSubmissionView';
import {
  PortalHierarchySidebar,
  PortalMobileHierarchyDrawer,
} from './user-portal/PortalHierarchySidebar';
import {
  getFirstVisibleSubId,
  getVisibleGroupsForMajor,
  getVisibleMajorsForRole,
  resolveNavBreadcrumb,
} from '../utils/userPortalNav';
import {
  AccountNotificationPrefsView,
  AccountSshAndSessionsView,
  AdminMailOutboxView,
  AdminTemplatesPackagesView,
  DepartmentApprovalsView,
  ResourceAccessGrantsView,
  ResourceBackupsView,
} from './user-portal/PortalLifecycleViews';

interface UserPortalViewProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenVmInVmrc: (vmrcId: string, label: string) => void;
  onRecordAdminTask: (entry: Omit<PortalTask, 'id'>) => void;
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
  peerState: PortalPeerState;
  onUpdatePeerState: React.Dispatch<React.SetStateAction<PortalPeerState>>;
  tabLabel?: string;
}



function formatNowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}. ${pad(now.getMonth() + 1)}. ${pad(
    now.getDate()
  )}. ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function AramidPortalMark() {
  return (
    <span className="w-7 h-7 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-[13px] inline-flex items-center justify-center tracking-tight shrink-0 shadow-2xs">
      A
    </span>
  );
}

function RequestStatusText({
  status,
  lang,
}: {
  status: RequestStatus;
  lang: 'ko' | 'en';
}) {
  const label = getRequestStatusLabel(status, lang);
  switch (status) {
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
      );
    case 'pending_dept':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
      );
    case 'pending_intake':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sky-700 dark:text-sky-400 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
      );
    case 'in_progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
          <PlayCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
          <Slash className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
      );
  }
}

function getQuickRequestIcon(type: QuickRequestType) {
  switch (type) {
    case 'vm_create':
      return Server;
    case 'manual_task':
      return Wrench;
    case 'resource_scale':
      return SlidersHorizontal;
    case 'resource_delete':
      return Trash2;
    case 'access_grant':
      return KeyRound;
    default:
      return Layers;
  }
}

export function UserPortalView({
  theme,
  onToggleTheme,
  onOpenVmInVmrc,
  onRecordAdminTask,
  onEnqueueDurableTask,
  peerState,
  onUpdatePeerState,
}: UserPortalViewProps) {
  const [lang, setLang] = useState<'ko' | 'en'>('ko');
  const [activeTopNav, setActiveTopNav] = useState<UserPortalTopNav>('home');
  const [activeSubId, setActiveSubId] = useState<string>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Accounts, Roles & Persona Switcher (§3)
  const [users, setUsers] = useState<PortalAccountUser[]>(INITIAL_PORTAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>('usr-admin');
  const [roles, setRoles] = useState<PortalRoleDefinition[]>(INITIAL_PORTAL_ROLES);
  const [hiddenMenus, setHiddenMenus] = useState<Record<string, boolean>>({});
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [portalNotifications, setPortalNotifications] = useState([
    {
      id: 'pn-1',
      title: '부서 승인 대기 · #2026110045',
      detail: 'demo-119 로그 수집기 방화벽 허용 (TCP 3100)',
      time: '12분 전',
      unread: true,
      targetNav: 'requests' as UserPortalTopNav,
      targetSub: 'approvals',
    },
    {
      id: 'pn-2',
      title: '방화벽 권한 만료 임박 (D-5)',
      detail: '10.10.20.0/24 → 10.10.30.14 : TCP 3100',
      time: '1시간 전',
      unread: true,
      targetNav: 'resources' as UserPortalTopNav,
      targetSub: 'access-grants',
    },
    {
      id: 'pn-3',
      title: '요청 반려 사유 등록 · #2026110046',
      detail: 'demo-120 테스트 환경 초기화 — 재제출 가능',
      time: '어제',
      unread: false,
      targetNav: 'requests' as UserPortalTopNav,
      targetSub: 'all',
    },
  ]);
  const [authPreviewOpen, setAuthPreviewOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Core Workflow State (PS-03..PS-10)
  const [requests, setRequests] = useState<UserServiceRequest[]>(INITIAL_USER_REQUESTS);
  const [drafts, setDrafts] = useState<RequestDraft[]>(INITIAL_REQUEST_DRAFTS);
  const [workLogs, setWorkLogs] = useState<RequestWorkLog[]>(INITIAL_WORK_LOGS);
  const [resources, setResources] = useState<UserVmResource[]>([]);
  const [events, setEvents] = useState<UserPortalEvent[]>(INITIAL_USER_EVENTS);

  const [requestStatusFilter, setRequestStatusFilter] = useState<RequestStatus | 'all'>('all');
  const [requestQuery, setRequestQuery] = useState('');

  // Modals
  const [quickModalType, setQuickModalType] = useState<QuickRequestType | null>(null);
  const [resumingDraft, setResumingDraft] = useState<RequestDraft | null>(null);
  const [catalogPreset, setCatalogPreset] = useState<{
    title: string;
    provider: ProviderFamily;
    os: string;
    vcpu: number;
    memoryGb: number;
    diskGb: number;
    detail: string;
  } | null>(null);
  const [detailRequestId, setDetailRequestId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) ?? users[0];
  const currentRoleDef = roles.find((r) => r.id === currentUser.roleId) ?? roles[0];
  const isViewer = currentUser.roleId === 'viewer';
  const unreadNotifCount = portalNotifications.filter((n) => n.unread).length;

  // Ensure active route remains accessible when switching roles
  useEffect(() => {
    const allowedMajors = getVisibleMajorsForRole(currentUser.roleId);
    if (!allowedMajors.some((m) => m.id === activeTopNav)) {
      setActiveTopNav('home');
      setActiveSubId('overview');
      return;
    }
    const visibleLeaves = getVisibleGroupsForMajor(
      activeTopNav,
      hiddenMenus,
      currentUser.roleId
    ).flatMap((g) => g.items.map((i) => i.id));
    if (visibleLeaves.length > 0 && !visibleLeaves.includes(activeSubId)) {
      setActiveSubId(visibleLeaves[0]);
    }
  }, [currentUser.roleId, activeTopNav, activeSubId, hiddenMenus]);

  const summary = computeRequestSummary(
    USER_PORTAL_BASE_COUNTERS,
    INITIAL_USER_REQUESTS,
    requests
  );
  const usage = computeResourceUsage(resources);

  const baseFilteredRequests = filterUserRequests(requests, requestStatusFilter, requestQuery);
  const displayedRequests =
    activeSubId === 'my-requests'
      ? baseFilteredRequests.filter((r) => r.requester === currentUser.username)
      : baseFilteredRequests;

  const activeDetailRequest = detailRequestId
    ? requests.find((r) => r.id === detailRequestId) ?? null
    : null;

  const pendingActionCount = requests.filter(
    (r) =>
      r.status === 'pending_dept' ||
      r.status === 'pending_intake' ||
      r.status === 'in_progress'
  ).length;
  const pendingDeptApprovalCount = requests.filter((r) => r.status === 'pending_dept').length;

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  function pushEvent(title: string, detail: string, tone: 'info' | 'success' | 'warn' = 'info') {
    const ts = formatNowTimestamp();
    setEvents((prev) => [{ id: `evt-${Date.now()}-${Math.random()}`, time: ts, title, detail, tone }, ...prev]);
  }

  function handleSelectTopNav(nav: UserPortalTopNav) {
    setActiveTopNav(nav);
    const nextSubId = getFirstVisibleSubId(nav, hiddenMenus, currentUser.roleId);
    setActiveSubId(nextSubId);
    if (nav === 'requests') {
      setRequestStatusFilter('all');
    }
    setSidebarCollapsed(false);
    setMobileMenuOpen(false);
  }

  function handleSelectHierarchyLeaf(nav: UserPortalTopNav, subId: string) {
    setActiveTopNav(nav);
    setActiveSubId(subId);
    if (subId.startsWith('req-')) {
      setResumingDraft(null);
      setCatalogPreset(null);
    }
    if (nav === 'requests' && (subId === 'all' || subId === 'my-requests')) {
      setRequestStatusFilter('all');
    }
  }

  function handleJumpToRequests(status: RequestStatus | 'all') {
    setActiveTopNav('requests');
    setRequestStatusFilter(status);
    setActiveSubId('all');
  }

  function openNewRequestModal(type: QuickRequestType) {
    if (isViewer) {
      showToast('조회자(viewer) 역할은 신규 신청 권한이 없습니다. 우측 상단에서 역할을 전환해 보세요.');
      return;
    }
    setResumingDraft(null);
    setCatalogPreset(null);
    setQuickModalType(type);
  }

  function handleSaveDraft(draftInput: Omit<RequestDraft, 'id' | 'savedAt'>) {
    const ts = formatNowTimestamp();
    const saved: RequestDraft = {
      ...draftInput,
      id: resumingDraft?.id ?? `draft-${Date.now()}`,
      savedAt: ts,
    };
    setDrafts((prev) => [saved, ...prev.filter((d) => d.id !== saved.id)]);
    setQuickModalType(null);
    setResumingDraft(null);
    setCatalogPreset(null);
    showToast(`‘${saved.title}’ 초안이 임시 저장함에 보관되었습니다.`);
  }

  function handleSubmitQuickRequest(payload: {
    type: QuickRequestType;
    title: string;
    department: string;
    targetPlatform: ProviderFamily;
    targetPlatformLabel: string;
    detail: string;
    attachments: RequestAttachment[];
    specialMeta?: SpecialRequestMeta;
    vmSpec?: {
      name: string;
      os: string;
      vcpu: number;
      memoryGb: number;
      diskGb: number;
    };
  }) {
    const nextId = generateNextRequestId(requests);
    const ts = formatNowTimestamp();
    const opt = ALL_SUBMISSION_REQUEST_OPTIONS.find(
      (o) =>
        o.type === payload.type ||
        (payload.type === 'firewall_rule' && o.type === 'network_access')
    );
    const deptObj = INITIAL_PORTAL_DEPARTMENTS.find((d) => d.name === payload.department);

    const newReq: UserServiceRequest = {
      id: nextId,
      category: opt?.categoryKo ?? '일반 운영 요청',
      type: payload.type,
      title: payload.title,
      status: 'pending_dept',
      requestedAt: ts,
      requester: currentUser.username,
      requesterDisplayName: currentUser.displayName,
      department: payload.department,
      departmentId: deptObj?.id,
      targetPlatform: payload.targetPlatformLabel,
      detail: payload.detail,
      attachments: payload.attachments,
      specialMeta: payload.specialMeta,
    };

    setRequests((prev) => [newReq, ...prev]);
    if (resumingDraft) {
      setDrafts((prev) => prev.filter((d) => d.id !== resumingDraft.id));
    }

    pushEvent(
      `[#${nextId}] ${payload.title}`,
      `${payload.department} · ${payload.targetPlatformLabel} · 부서 승인 대기 등록`,
      'info'
    );

    if (payload.type === 'vm_create' && payload.vmSpec) {
      const vmSpec = payload.vmSpec;
      const newVm: UserVmResource = {
        id: `uvm-${Date.now()}`,
        name: vmSpec.name,
        os: vmSpec.os,
        vcpu: vmSpec.vcpu,
        memoryGb: vmSpec.memoryGb,
        diskGb: vmSpec.diskGb,
        cpuUsagePct: 12,
        memUsagePct: 28,
        ip: `10.42.8.${20 + resources.length}`,
        status: 'running',
        createdAt: ts.slice(0, 12),
        platform: payload.targetPlatformLabel,
        linkedVmrcId: vmSpec.os.toLowerCase().includes('windows 11')
          ? 'win11'
          : vmSpec.os.toLowerCase().includes('windows')
          ? 'win10-x64'
          : 'ubuntu-2404',
      };
      setResources((prev) => [newVm, ...prev]);
    }

    onRecordAdminTask({
      startTime: ts,
      endTime: ts,
      host: 'aramid-portal',
      user: `${currentUser.username} (portal)`,
      description: `사용자 포탈 신청 접수 (#${nextId}) · [${payload.targetPlatform.toUpperCase()}] ${payload.title}`,
      status: 'OK',
      cluster: 'dev-klic-cloud',
    });

    if (onEnqueueDurableTask) {
      const targetName = payload.vmSpec?.name ?? payload.title;
      onEnqueueDurableTask({
        operation: `${payload.targetPlatform}.portal.${payload.type}`,
        operationLabel: `포탈 신청 · ${opt?.labelKo ?? '서비스'} (#${nextId})`,
        resourceName: targetName,
        resourceUrn: `urn:${payload.targetPlatform}:portal-req:${nextId}`,
        providerType: payload.targetPlatform,
        riskLevel:
          payload.type === 'resource_delete' || payload.type === 'service_retirement'
            ? 'high'
            : 'medium',
        requiresApproval: true,
        idempotencyKey: `idem-portal-${nextId}`,
        providerHandle: `portal-req-${nextId}`,
        requester: `${currentUser.username} (${payload.department})`,
        initialEventMessage: `Aramid Portal #${nextId} 접수 → KLIC Aramid 관리자 승인 대기열 등록`,
      });
    }

    setQuickModalType(null);
    setResumingDraft(null);
    setCatalogPreset(null);
    showToast(
      `요청 #${nextId}이(가) 부서 승인 대기 상태로 접수되어 KLIC Aramid와 연동되었습니다.`
    );
  }

  /* ==================== PS-07 / PS-08 / PS-09 Workflow Handlers ==================== */
  function handleDepartmentApprove(requestId: string) {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    const evalRes = evaluateDepartmentApproval(req, currentUser, INITIAL_PORTAL_DEPARTMENTS);
    if (!evalRes.allowed) {
      showToast(evalRes.reason);
      return;
    }
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'pending_intake', approvedBy: currentUser.username }
          : r
      )
    );
    pushEvent(
      `[#${requestId}] 부서 승인 완료 (접수 대기)`,
      `${currentUser.displayName} 승인 · 운영자 접수 대기열로 이관됨`,
      'success'
    );
    showToast(`요청 #${requestId} 부서 승인이 완료되어 운영자 접수 대기로 이동했습니다.`);
  }

  function handleDepartmentReject(requestId: string, reason: string) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'rejected', rejectReason: reason, approvedBy: currentUser.username }
          : r
      )
    );
    pushEvent(`[#${requestId}] 부서 반려`, `사유: ${reason}`, 'warn');
    showToast(`요청 #${requestId}이(가) 반려되었습니다.`);
  }

  function handleOperatorAccept(requestId: string) {
    const ts = formatNowTimestamp();
    const psrId = `psr-${requestId.slice(-6)}`;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'in_progress',
              acceptedBy: currentUser.username,
              serviceRequestId: psrId,
            }
          : r
      )
    );
    onRecordAdminTask({
      startTime: ts,
      endTime: ts,
      host: 'aramid-portal',
      user: `${currentUser.username} (operator)`,
      description: `운영자 접수 및 Aramid 서비스 요청 연결 (${psrId} ← #${requestId})`,
      status: 'OK',
      cluster: 'portal_service_requests',
    });
    pushEvent(
      `[#${requestId}] 운영자 접수 · ${psrId} 연결`,
      `${currentUser.displayName} 접수 완료 · Aramid 실행 위임자 연동`,
      'info'
    );
    showToast(`요청 #${requestId}이(가) 접수되어 Aramid 서비스 요청(${psrId})과 연결되었습니다.`);
  }

  function handleAddCooperation(requestId: string, team: string, summaryText: string) {
    const ts = formatNowTimestamp();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              cooperations: [
                ...(r.cooperations ?? []),
                { id: `coop-${Date.now()}`, team, summary: summaryText, status: 'requested', updatedAt: ts },
              ],
            }
          : r
      )
    );
    showToast(`${team}에 협조 작업이 등록되었습니다.`);
  }

  function handleToggleCooperationDone(requestId: string, coopId: string) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              cooperations: (r.cooperations ?? []).map((c) =>
                c.id === coopId ? { ...c, status: c.status === 'done' ? 'requested' : 'done' } : c
              ),
            }
          : r
      )
    );
  }

  function handleAddWorkLog(requestId: string, summaryText: string) {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;
    const ts = formatNowTimestamp();
    const entry: RequestWorkLog = {
      id: `wl-${Date.now()}`,
      requestId,
      requestTitle: req.title,
      author: currentUser.username,
      summary: summaryText,
      createdAt: ts,
    };
    setWorkLogs((prev) => [entry, ...prev]);
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, workLogs: [entry, ...(r.workLogs ?? [])] } : r
      )
    );
    showToast(`#${requestId} 작업 일지가 기록되었습니다.`);
  }

  function handleCompleteRequest(requestId: string) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'completed',
              specialMeta: r.specialMeta?.retirementServiceName
                ? { ...r.specialMeta, retirementCleanupState: 'cleaned' }
                : r.specialMeta,
            }
          : r
      )
    );
    pushEvent(`[#${requestId}] 작업 완료`, `${currentUser.displayName} 완료 처리`, 'success');
    setDetailRequestId(null);
    showToast(`요청 #${requestId} 처리가 완료되었습니다.`);
  }

  function handleRetryCleanup(requestId: string) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId && r.specialMeta
          ? {
              ...r,
              specialMeta: { ...r.specialMeta, retirementCleanupState: 'cleaned' },
            }
          : r
      )
    );
    handleAddWorkLog(requestId, '정리 재시도(retry-cleanup) 실행 완료 — 잔여 RBD 볼륨 및 정책 회수 확인');
    pushEvent(`[#${requestId}] 정리 재시도 성공`, '잔여 스토리지 볼륨 및 정책 정리 완료', 'success');
  }

  function handleCancelRequest(requestId: string) {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'cancelled' } : r))
    );
    pushEvent(`[#${requestId}] 요청 취소`, `${currentUser.username} 자진 취소`, 'warn');
    setDetailRequestId(null);
    showToast(`요청 #${requestId}이(가) 취소되었습니다.`);
  }

  function handleResubmitRequest(requestId: string) {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'pending_dept', rejectReason: undefined } : r
      )
    );
    pushEvent(`[#${requestId}] 요청 재제출`, '부서 승인 대기열로 재등록', 'info');
    setDetailRequestId(null);
    showToast(`요청 #${requestId}이(가) 재제출되었습니다.`);
  }

  function handleSyncExistingVms() {
    if (resources.length > 0) return;
    setResources(SAMPLE_PROVISIONED_VMS);
    pushEvent(
      '기존 VMRC 할당 자원 2대 동기화 완료',
      'dev-win10-workstation, app-ubuntu-2404 연결됨',
      'success'
    );
    showToast('할당된 VMRC 가상머신 2대를 불러왔습니다.');
  }

  function handleToggleVmPower(vmId: string) {
    if (isViewer) {
      showToast('조회자(viewer) 역할은 전원 제어 권한(portal.resource:power)이 없습니다.');
      return;
    }
    const target = resources.find((v) => v.id === vmId);
    if (!target) return;
    const nextAction = target.status === 'running' ? '중지' : '시작';
    setResources((prev) => toggleUserVmPower(prev, vmId));
    pushEvent(
      `가상머신 ${nextAction} · ${target.name}`,
      `${currentUser.username} 전원 제어 (portal.resource:power)`,
      nextAction === '시작' ? 'success' : 'warn'
    );
    showToast(`${target.name} 전원 ${nextAction} 명령이 반영되었습니다.`);
  }

  const breadcrumb = resolveNavBreadcrumb(activeTopNav, activeSubId, lang);

  return (
    <div
      data-testid="user-portal-view"
      className="h-full w-full flex flex-col overflow-hidden bg-[#f3f5fa] text-slate-900 dark:bg-[#0b0d12] dark:text-slate-100"
    >
      {/* Top Bar — Brand + 3-Tier Breadcrumb + Utility Controls */}
      <header className="h-13 px-4 lg:px-6 flex items-center justify-between gap-4 border-b bg-white border-slate-200/85 dark:bg-[#101319] dark:border-white/[0.07] shrink-0 z-30">
        {/* Left: Brand Wordmark + Current 대분류 / 중분류 / 소분류 Breadcrumb */}
        <div className="flex items-center gap-3.5 min-w-0 h-full">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="사용자 포탈 사이드 메뉴 열기"
              className="md:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectTopNav('home')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
            >
              <AramidPortalMark />
              <span className="text-[14.5px] font-bold tracking-tight text-slate-900 dark:text-white">
                {peerState.siteBrandName}
              </span>
            </button>
          </div>

          <span
            aria-hidden="true"
            className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-white/10 shrink-0"
          />

          <nav
            aria-label="현재 위치 경로"
            data-testid="portal-breadcrumb"
            className="hidden sm:flex items-center gap-1.5 text-[12.5px] min-w-0"
          >
            <button
              type="button"
              onClick={() => handleSelectTopNav(activeTopNav)}
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              {breadcrumb.majorLabel}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
            <span className="text-slate-500 dark:text-slate-400 truncate max-w-[160px] lg:max-w-[220px]">
              {breadcrumb.midLabel}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
            <span className="font-semibold text-slate-900 dark:text-white truncate">
              {breadcrumb.leafLabel}
            </span>
          </nav>
        </div>

        {/* Right: Notification Center + Language Switch + Theme Switch + Account & Role Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Header Notification Center */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="포탈 알림함"
              aria-expanded={notifOpen}
              className="relative h-7 w-7 rounded-md inline-flex items-center justify-center text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold inline-flex items-center justify-center">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-80 rounded-xl border shadow-xl bg-white border-slate-200 text-slate-800 dark:bg-[#161a22] dark:border-white/10 dark:text-slate-100 overflow-hidden z-50 text-xs">
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/[0.07] flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    알림함 ({unreadNotifCount}건 읽지 않음)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPortalNotifications((prev) =>
                        prev.map((n) => ({ ...n, unread: false }))
                      );
                    }}
                    className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    모두 읽음
                  </button>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-72 overflow-y-auto no-scrollbar">
                  {portalNotifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setPortalNotifications((prev) =>
                          prev.map((item) =>
                            item.id === n.id ? { ...item, unread: false } : item
                          )
                        );
                        setNotifOpen(false);
                        const allowedTargetSub =
                          n.targetSub === 'approvals' &&
                          currentUser.roleId !== 'approver' &&
                          currentUser.roleId !== 'admin'
                            ? 'all'
                            : n.targetSub;
                        handleSelectHierarchyLeaf(n.targetNav, allowedTargetSub);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors flex items-start gap-2.5 ${
                        n.unread ? 'bg-blue-50/40 dark:bg-blue-500/[0.06]' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                          n.unread ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">
                          {n.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {n.detail}
                        </div>
                        <div className="text-[10.5px] text-slate-400 mt-0.5">{n.time}</div>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="px-3.5 py-2 border-t border-slate-100 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.02] flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      handleSelectHierarchyLeaf('home', 'notification-prefs');
                    }}
                    className="text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    알림 수신 설정 →
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'ko' ? 'en' : 'ko'))}
            aria-label="언어 전환"
            className="h-7 px-2 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap"
          >
            {lang === 'ko' ? 'EN' : 'KO'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="h-7 px-2.5 rounded-md border inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap bg-slate-50 border-slate-200/90 text-slate-700 hover:bg-slate-100 dark:bg-[#171b23] dark:border-white/[0.08] dark:text-slate-200 dark:hover:bg-[#1f2530]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>{lang === 'ko' ? '라이트 모드' : 'Light'}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600" />
                <span>{lang === 'ko' ? '다크 모드' : 'Dark'}</span>
              </>
            )}
          </button>

          <span className="h-4 w-px bg-slate-200 dark:bg-white/10 hidden sm:block" />

          {/* Account & Role Switcher Menu */}
          <div ref={accountRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              aria-expanded={accountMenuOpen}
              aria-label="계정 및 역할 전환 메뉴"
              className="flex items-center gap-2 pl-0.5 pr-1.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0 uppercase">
                {currentUser.username.slice(0, 2)}
              </span>
              <div className="hidden sm:block leading-tight text-left">
                <div className="text-[12px] font-semibold text-slate-900 dark:text-white">
                  {currentUser.username}
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  {currentRoleDef.name}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {accountMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1.5 w-64 rounded-xl border shadow-xl bg-white border-slate-200 text-slate-800 dark:bg-[#161a22] dark:border-white/10 dark:text-slate-100 overflow-hidden z-50 text-xs"
              >
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/[0.07]">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {currentUser.displayName}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {currentUser.departmentName} · {currentUser.roleId}
                  </div>
                </div>

                <div className="p-1.5 space-y-0.5 border-b border-slate-100 dark:border-white/[0.07]">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setActiveTopNav('home');
                      setActiveSubId('account');
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <UserCog className="w-3.5 h-3.5 text-slate-400" />
                    <span>나의 정보 · 암호 변경 (PS-02)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setAuthPreviewOpen(true);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <LogIn className="w-3.5 h-3.5 text-slate-400" />
                    <span>로그인 · 가입 · 초대 화면 (PS-01)</span>
                  </button>
                </div>

                <div className="p-1.5">
                  <div className="px-2.5 py-1 text-[10.5px] font-semibold text-slate-400">
                    역할별 승인·권한 시뮬레이션 전환 (§3)
                  </div>
                  {users
                    .filter((u) => u.status === 'active')
                    .map((u) => {
                      const active = u.id === currentUser.id;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCurrentUserId(u.id);
                            setAccountMenuOpen(false);
                            showToast(`현재 포털 세션이 ‘${u.displayName}’(${u.roleId}) 계정으로 전환되었습니다.`);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left ${
                            active
                              ? 'bg-blue-600/10 text-blue-700 font-semibold dark:bg-blue-500/15 dark:text-blue-300'
                              : 'hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <span className="truncate">{u.displayName}</span>
                          {active && <UserCheck className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Split: 3-Tier Floating 대분류 Rail + 중분류/소분류 Sidebar + Content Viewport */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <PortalHierarchySidebar
          activeTopNav={activeTopNav}
          activeSubId={activeSubId}
          lang={lang}
          roleId={currentUser.roleId}
          hiddenMenus={hiddenMenus}
          draftsCount={drafts.length}
          pendingActionCount={pendingActionCount}
          pendingDeptApprovalCount={pendingDeptApprovalCount}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onSelectMajor={handleSelectTopNav}
          onSelectLeaf={handleSelectHierarchyLeaf}
          onOpenVmrc={() => onOpenVmInVmrc('win10-x64', 'Aramid 사용자 포탈')}
        />

        <PortalMobileHierarchyDrawer
          open={mobileMenuOpen}
          brandName={peerState.siteBrandName}
          activeTopNav={activeTopNav}
          activeSubId={activeSubId}
          lang={lang}
          roleId={currentUser.roleId}
          hiddenMenus={hiddenMenus}
          onClose={() => setMobileMenuOpen(false)}
          onSelectMajor={handleSelectTopNav}
          onSelectLeaf={handleSelectHierarchyLeaf}
        />

        {/* Right Scrollable Main Area (Hidden Scrollbar) */}
        <main className="flex-1 min-w-0 min-h-0 overflow-y-auto no-scrollbar flex flex-col">
          <div className="flex-1 w-full max-w-[1380px] mx-auto px-5 lg:px-6 py-4 space-y-4">
            {/* Quiet Toast Feedback */}
            {toastMsg && (
              <div
                role="status"
                aria-live="polite"
                className="px-4 py-2.5 rounded-lg border text-xs font-medium bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/12 dark:border-emerald-500/25 dark:text-emerald-300"
              >
                {toastMsg}
              </div>
            )}

            {/* ==================== HOME / OVERVIEW (PS-03) ==================== */}
            {activeTopNav === 'home' && activeSubId === 'overview' && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-[22px] font-bold tracking-tight text-slate-950 dark:text-white leading-tight">
                      {lang === 'ko' ? '개요' : 'Overview'}
                    </h1>
                    <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1">
                      {lang === 'ko'
                        ? `무엇이 필요하신가요, ${currentUser.username}님?`
                        : `What can we help you provision today, ${currentUser.username}?`}
                      {peerState.siteNoticeBanner && (
                        <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                          · {peerState.siteNoticeBanner}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {pendingActionCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTopNav('operations');
                          setActiveSubId('todo');
                        }}
                        className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200 whitespace-nowrap"
                      >
                        처리할 요청 {pendingActionCount}건
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openNewRequestModal('vm_create')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{lang === 'ko' ? '새 서비스 신청' : 'New Request'}</span>
                    </button>
                  </div>
                </div>

                {/* 5-Column Request KPI Strip */}
                <section
                  aria-label="전체 요청 요약 지표"
                  className="rounded-xl border bg-white border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden"
                >
                  <div className="px-5 pt-3.5 pb-2 flex items-center justify-between">
                    <h2 className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-300">
                      {lang === 'ko' ? '전체 요청' : 'All Requests'}
                    </h2>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      {lang === 'ko'
                        ? '항목을 클릭해 상태별 내역 필터링'
                        : 'Click any metric to filter requests'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-white/[0.06] border-t border-slate-100 dark:border-white/[0.06]">
                    {(
                      [
                        { key: 'all' as const, value: summary.total, ko: '전체 요청', en: 'Total', accent: 'text-blue-600 dark:text-blue-400' },
                        { key: 'pending_dept' as const, value: summary.pendingDept, ko: '부서 승인 대기', en: 'Dept Approval', accent: 'text-amber-600 dark:text-amber-400' },
                        { key: 'pending_intake' as const, value: summary.pendingIntake, ko: '접수 대기', en: 'Pending Intake', accent: 'text-sky-600 dark:text-sky-400' },
                        { key: 'in_progress' as const, value: summary.inProgress, ko: '작업 중', en: 'In Progress', accent: 'text-indigo-600 dark:text-indigo-400' },
                        { key: 'completed' as const, value: summary.completed, ko: '완료', en: 'Completed', accent: 'text-emerald-600 dark:text-emerald-400' },
                      ]
                    ).map((kpi) => (
                      <button
                        key={kpi.key}
                        type="button"
                        onClick={() => handleJumpToRequests(kpi.key)}
                        className="group py-3 px-4 text-left sm:text-center hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <div className={`text-[26px] font-bold tracking-tight tabular-nums leading-none ${kpi.accent}`}>
                          {kpi.value}
                        </div>
                        <div className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 mt-1.5 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
                          {lang === 'ko' ? kpi.ko : kpi.en}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Main 12-Column Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                  {/* Left 7 Columns */}
                  <div className="xl:col-span-7 space-y-4">
                    {/* 최근 요청 Card */}
                    <section className="rounded-xl border bg-white border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                        <h2 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                          {lang === 'ko' ? '최근 요청' : 'Recent Requests'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleJumpToRequests('all')}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap"
                        >
                          <span>{lang === 'ko' ? '모든 요청 보기' : 'View all'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="overflow-x-auto no-scrollbar">
                        <table className="w-full text-left text-[12px] tabular-nums">
                          <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
                            <tr>
                              <th className="py-2 pl-4 pr-2 font-medium whitespace-nowrap">요청 번호</th>
                              <th className="py-2 px-2 font-medium whitespace-nowrap">종류</th>
                              <th className="py-2 px-2 font-medium">제목</th>
                              <th className="py-2 px-2 font-medium whitespace-nowrap">상태</th>
                              <th className="py-2 pl-2 pr-4 font-medium text-right whitespace-nowrap">신청일</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                            {requests.slice(0, 5).map((req) => (
                              <tr key={req.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.025] transition-colors">
                                <td className="py-2 pl-4 pr-2 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setDetailRequestId(req.id)}
                                    className="font-mono text-[11.5px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                                  >
                                    {req.id}
                                  </button>
                                </td>
                                <td className="py-2 px-2 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                  {req.category}
                                </td>
                                <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-100 max-w-[180px] truncate">
                                  <button
                                    type="button"
                                    onClick={() => setDetailRequestId(req.id)}
                                    className="hover:text-blue-600 dark:hover:text-blue-400 text-left truncate max-w-full"
                                  >
                                    {req.title}
                                  </button>
                                </td>
                                <td className="py-2 px-2 whitespace-nowrap">
                                  <RequestStatusText status={req.status} lang={lang} />
                                </td>
                                <td className="py-2 pl-2 pr-4 text-right font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                  {req.requestedAt}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>

                    {/* 내 가상머신 Card */}
                    <section className="rounded-xl border bg-white border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
                      <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                            {lang === 'ko' ? '내 가상머신' : 'My Virtual Machines'}
                          </h2>
                          <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                            {resources.length}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectTopNav('resources')}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap"
                        >
                          <span>{lang === 'ko' ? '자원 목록 보기' : 'View resources'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {resources.length === 0 ? (
                        <div className="px-6 py-7 flex flex-col items-center justify-center text-center">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 dark:bg-white/[0.05] dark:text-slate-500 flex items-center justify-center mb-2.5">
                            <Server className="w-5 h-5" />
                          </div>
                          <p className="text-[13.5px] font-semibold text-slate-800 dark:text-slate-200">
                            {lang === 'ko' ? '아직 자원이 없습니다.' : 'No virtual machines yet.'}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                            {lang === 'ko'
                              ? '우측 빠른 신청에서 가상 서버를 신청하거나 기존 VMRC 할당 자원을 연동할 수 있습니다.'
                              : 'Provision a new server from Quick Request or sync your existing VMRC assignments.'}
                          </p>
                          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openNewRequestModal('vm_create')}
                              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                            >
                              {lang === 'ko' ? '가상 서버 신청하기' : 'Provision VM'}
                            </button>
                            <button
                              type="button"
                              onClick={handleSyncExistingVms}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05] transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>{lang === 'ko' ? '기존 VMRC 자원 불러오기' : 'Sync VMRC Assets'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                          {resources.map((vm) => (
                            <div
                              key={vm.id}
                              className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                                    {vm.name}
                                  </span>
                                  <span
                                    className={`text-[11.5px] font-medium ${
                                      vm.status === 'running'
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    {vm.status === 'running' ? '실행 중' : '중지됨'}
                                  </span>
                                </div>
                                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                                  {vm.platform ? `${vm.platform} · ` : ''}
                                  {vm.os} · {vm.vcpu} vCPU · {vm.memoryGb} GB RAM · {vm.diskGb} GB ·{' '}
                                  <span className="font-mono">{vm.ip}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleVmPower(vm.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                >
                                  <Power className="w-3.5 h-3.5" />
                                  <span>{vm.status === 'running' ? '중지' : '시작'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenVmInVmrc(vm.linkedVmrcId, `사용자 포탈 / ${vm.name}`)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-100/80 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25 transition-colors whitespace-nowrap"
                                >
                                  <MonitorPlay className="w-3.5 h-3.5" />
                                  <span>VMRC 콘솔</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* Right 5 Columns */}
                  <div className="xl:col-span-5 space-y-4">
                    {/* 사용량과 한도 Card */}
                    <section className="rounded-xl border p-4 bg-white border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#13161d] dark:border-white/[0.07]">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                          {lang === 'ko' ? '사용량과 한도' : 'Usage & Quotas'}
                        </h2>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {lang === 'ko' ? 'Aramid 동기화 한도' : 'Aramid Synced Quotas'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
                        {[
                          { icon: Cpu, label: lang === 'ko' ? 'CPU 코어' : 'CPU Cores', value: usage.vcpu, pct: Math.min(100, usage.vcpu * 4) },
                          { icon: MemoryStick, label: lang === 'ko' ? '메모리 (GB)' : 'Memory (GB)', value: usage.memoryGb, pct: Math.min(100, usage.memoryGb * 1.2) },
                          { icon: HardDrive, label: lang === 'ko' ? '디스크 (GB)' : 'Disk (GB)', value: usage.diskGb, pct: Math.min(100, usage.diskGb * 0.12) },
                          { icon: Server, label: lang === 'ko' ? '가상머신' : 'Virtual Machines', value: usage.vmCount, pct: Math.min(100, usage.vmCount * 14) },
                        ].map((q) => {
                          const QIcon = q.icon;
                          return (
                            <div key={q.label} className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-[12px]">
                                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                                  <QIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                                  <span>{q.label}</span>
                                </span>
                                <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                                  {q.value}{' '}
                                  <span className="font-normal text-slate-400 dark:text-slate-500">
                                    / {lang === 'ko' ? '제한 없음' : 'Unlimited'}
                                  </span>
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-blue-600 dark:bg-blue-400 transition-all duration-300"
                                  style={{ width: `${q.value === 0 ? 0 : Math.max(8, q.pct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* 빠른 신청 Card (6 Tiles + Special Request Link) */}
                    <section className="rounded-xl border p-4 bg-white border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#13161d] dark:border-white/[0.07]">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                          {lang === 'ko' ? '빠른 신청' : 'Quick Request'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTopNav('requests');
                            setActiveSubId('catalog');
                          }}
                          className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                        >
                          카탈로그 보기 →
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {QUICK_REQUEST_OPTIONS.map((opt) => {
                          const OptIcon = getQuickRequestIcon(opt.type);
                          return (
                            <button
                              key={opt.type}
                              type="button"
                              onClick={() => openNewRequestModal(opt.type)}
                              className="group p-2.5 rounded-lg border text-left transition-all border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-blue-400/70 hover:shadow-xs dark:border-white/[0.07] dark:bg-[#0f1218] dark:hover:bg-[#171c26] dark:hover:border-blue-400/50"
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="w-6.5 h-6.5 rounded-md bg-blue-600/[0.08] text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 inline-flex items-center justify-center">
                                  <OptIcon className="w-3.5 h-3.5" />
                                </span>
                                <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 dark:text-slate-600 dark:group-hover:text-blue-400 transition-all" />
                              </div>
                              <div className="text-[12px] font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
                                {lang === 'ko' ? opt.labelKo : opt.labelEn}
                              </div>
                              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                {lang === 'ko' ? opt.descKo : opt.descEn}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* PS-09 Special Request Quick Strip */}
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-400">특수 요청 (PS-09):</span>
                        <div className="flex flex-wrap items-center gap-2.5">
                          {SPECIAL_REQUEST_OPTIONS.map((sp) => (
                            <button
                              key={sp.type}
                              type="button"
                              onClick={() => openNewRequestModal(sp.type)}
                              className="font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                            >
                              {sp.labelKo}
                            </button>
                          ))}
                        </div>
                      </div>
                    </section>

                    {/* 이벤트 Card */}
                    <section className="rounded-xl border bg-white border-slate-200/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
                        <h2 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                          {lang === 'ko' ? '이벤트' : 'Events'}
                        </h2>
                        {events.length > 0 && (
                          <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                            {events.length}건
                          </span>
                        )}
                      </div>

                      {events.length === 0 ? (
                        <div className="px-5 py-6 flex flex-col items-center justify-center text-center">
                          <CalendarClock className="w-5 h-5 text-slate-300 dark:text-slate-600 mb-2" />
                          <p className="text-[13px] font-medium text-slate-600 dark:text-slate-400">
                            {lang === 'ko' ? '표시할 이벤트가 없습니다.' : 'No recent events to display.'}
                          </p>
                          <p className="text-[11.5px] text-slate-400 dark:text-slate-500 mt-1">
                            {lang === 'ko'
                              ? '서비스 신청이나 상태 변경이 발생하면 실시간으로 기록됩니다.'
                              : 'Service requests and status updates will appear here.'}
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100 dark:divide-white/[0.05] max-h-56 overflow-y-auto no-scrollbar">
                          {events.map((ev) => (
                            <div key={ev.id} className="px-5 py-3 flex items-start gap-3">
                              <BellRing
                                className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                                  ev.tone === 'success'
                                    ? 'text-emerald-500'
                                    : ev.tone === 'warn'
                                    ? 'text-amber-500'
                                    : 'text-blue-500'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-[12.5px] font-medium text-slate-900 dark:text-slate-100 truncate">
                                  {ev.title}
                                </div>
                                <div className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
                                  {ev.detail}
                                </div>
                                <div className="text-[10.5px] font-mono text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
                                  {ev.time}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                </div>
              </>
            )}

            {/* ==================== HOME / 나의 정보 (PS-02) ==================== */}
            {activeTopNav === 'home' && activeSubId === 'account' && (
              <AccountProfileView
                currentUser={currentUser}
                canonicalHost={peerState.canonicalHost}
                onOpenAuthPreview={() => setAuthPreviewOpen(true)}
                onUpdateProfile={(patch) => {
                  setUsers((prev) =>
                    prev.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u))
                  );
                  showToast('나의 정보(연락처·이메일)가 저장되었습니다.');
                }}
              />
            )}

            {activeTopNav === 'home' && activeSubId === 'ssh-sessions' && (
              <AccountSshAndSessionsView
                username={currentUser.username}
                onToast={showToast}
              />
            )}

            {activeTopNav === 'home' && activeSubId === 'notification-prefs' && (
              <AccountNotificationPrefsView onToast={showToast} />
            )}

            {/* ==================== REQUESTS / 부서 승인함 (PS-07) ==================== */}
            {activeTopNav === 'requests' && activeSubId === 'approvals' && (
              <DepartmentApprovalsView
                requests={requests}
                currentUser={currentUser}
                departments={INITIAL_PORTAL_DEPARTMENTS}
                onApprove={handleDepartmentApprove}
                onReject={handleDepartmentReject}
                onOpenDetail={(id) => setDetailRequestId(id)}
              />
            )}

            {/* ==================== REQUESTS (PS-04, PS-05, PS-06, PS-07) ==================== */}
            {activeTopNav === 'requests' && (activeSubId === 'all' || activeSubId === 'my-requests') && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
                      {activeSubId === 'my-requests' ? '내 요청 (PS-06)' : '전체 워크플로 요청 (PS-06 · PS-07)'}
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      요청 번호를 클릭해 부서 승인·사유 반려, 운영자 접수·협조·작업 일지, 재제출·취소를 처리할 수 있습니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewRequestModal('vm_create')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>새 요청 작성</span>
                  </button>
                </div>

                {/* Filter Bar + Search */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#14171f]">
                    {(
                      [
                        { id: 'all' as const, label: '전체' },
                        { id: 'pending_dept' as const, label: '부서 승인 대기' },
                        { id: 'pending_intake' as const, label: '접수 대기' },
                        { id: 'in_progress' as const, label: '작업 중' },
                        { id: 'completed' as const, label: '완료' },
                        { id: 'rejected' as const, label: '반려' },
                        { id: 'cancelled' as const, label: '취소됨' },
                      ]
                    ).map((f) => {
                      const active = requestStatusFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setRequestStatusFilter(f.id)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#232836] dark:text-white'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={requestQuery}
                      onChange={(e) => setRequestQuery(e.target.value)}
                      placeholder="요청 번호, 제목, 부서, 신청자 검색..."
                      aria-label="요청 내역 검색"
                      className="w-full h-8 pl-8 pr-3 rounded-lg border text-xs bg-white border-slate-200 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#13161d] dark:border-white/10 dark:text-slate-100"
                    />
                  </div>
                </div>

                {/* Full Requests Table */}
                <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
                  <div className="overflow-x-auto no-scrollbar">
                    <table className="w-full text-left text-[12.5px] tabular-nums">
                      <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
                        <tr>
                          <th className="py-2.5 pl-5 pr-3 font-medium">요청 번호</th>
                          <th className="py-2.5 px-3 font-medium">종류</th>
                          <th className="py-2.5 px-3 font-medium">제목</th>
                          <th className="py-2.5 px-3 font-medium">신청자 · 부서</th>
                          <th className="py-2.5 px-3 font-medium">상태</th>
                          <th className="py-2.5 pl-3 pr-5 font-medium text-right">신청일</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                        {displayedRequests.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                              선택한 조건에 해당하는 요청 내역이 없습니다.
                            </td>
                          </tr>
                        ) : (
                          displayedRequests.map((req) => (
                            <tr key={req.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.025]">
                              <td className="py-2.5 pl-5 pr-3">
                                <button
                                  type="button"
                                  onClick={() => setDetailRequestId(req.id)}
                                  className="font-mono text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                                >
                                  {req.id}
                                </button>
                              </td>
                              <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                {req.category}
                              </td>
                              <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                                <button
                                  type="button"
                                  onClick={() => setDetailRequestId(req.id)}
                                  className="hover:text-blue-600 dark:hover:text-blue-400 text-left"
                                >
                                  {req.title}
                                </button>
                                {req.serviceRequestId && (
                                  <span className="ml-2 font-mono text-[10.5px] text-slate-400">
                                    {req.serviceRequestId}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {req.requester} · {req.department}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <RequestStatusText status={req.status} lang={lang} />
                              </td>
                              <td className="py-2.5 pl-3 pr-5 text-right font-mono text-[11.5px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                {req.requestedAt}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTopNav === 'requests' && activeSubId === 'submit-hub' && (
              <RequestSubmitHubView
                lang={lang}
                draftsCount={drafts.length}
                isViewer={isViewer}
                onSelectType={(type) => {
                  setResumingDraft(null);
                  setCatalogPreset(null);
                  setActiveSubId(requestTypeToSubId(type));
                }}
                onOpenDrafts={() => setActiveSubId('drafts')}
                onOpenCatalog={() => setActiveSubId('catalog')}
              />
            )}

            {activeTopNav === 'requests' && subIdToRequestType(activeSubId) && (
              <InlineRequestFormView
                requestType={subIdToRequestType(activeSubId)!}
                initialDraft={resumingDraft}
                initialCatalogPreset={catalogPreset}
                currentUser={currentUser}
                peerState={peerState}
                resources={resources}
                recentRequests={requests}
                lang={lang}
                isViewer={isViewer}
                onSaveDraft={(draftInput) => {
                  handleSaveDraft(draftInput);
                }}
                onSubmit={(payload) => {
                  handleSubmitQuickRequest(payload);
                  setActiveSubId('all');
                }}
                onOpenRequestDetail={(id) => setDetailRequestId(id)}
                onBackToHub={() => setActiveSubId('submit-hub')}
              />
            )}

            {activeTopNav === 'requests' && activeSubId === 'catalog' && (
              <CatalogView
                peerState={peerState}
                onSelectCatalog={(item: CatalogItem) => {
                  setResumingDraft(null);
                  setCatalogPreset({
                    title: `[카탈로그] ${item.name} 생성 신청`,
                    provider: item.provider,
                    os: item.os,
                    vcpu: item.vcpu,
                    memoryGb: item.memoryGb,
                    diskGb: item.diskGb,
                    detail: `${item.name} 표준 카탈로그(${item.providerLabel}) 기반 신규 프로비저닝 요청`,
                  });
                  setActiveSubId('req-vm_create');
                }}
              />
            )}

            {activeTopNav === 'requests' && activeSubId === 'drafts' && (
              <DraftsView
                drafts={drafts}
                onCreateNew={() => {
                  setResumingDraft(null);
                  setCatalogPreset(null);
                  setActiveSubId('submit-hub');
                }}
                onDeleteDraft={(id) => {
                  setDrafts((prev) => prev.filter((d) => d.id !== id));
                  showToast('임시 저장 초안을 삭제했습니다.');
                }}
                onResumeDraft={(draft) => {
                  setCatalogPreset(null);
                  setResumingDraft(draft);
                  setActiveSubId(requestTypeToSubId(draft.type));
                }}
              />
            )}

            {activeTopNav === 'requests' && activeSubId === 'guidance' && (
              <GuidanceView
                peerState={peerState}
                onStartRequest={() => setActiveSubId('submit-hub')}
              />
            )}

            {/* ==================== RESOURCES (PS-10, PS-11) ==================== */}
            {activeTopNav === 'resources' && activeSubId === 'my-vms' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
                      내 자원 · 전원 및 지표 (PS-10)
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      소유 가상머신의 실시간 CPU·메모리 지표 확인, 전원 시작/중지(portal.resource:power) 및 VMRC 원격 콘솔을 지원합니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {resources.length === 0 && (
                      <button
                        type="button"
                        onClick={handleSyncExistingVms}
                        className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200"
                      >
                        기존 VMRC 자원 불러오기
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openNewRequestModal('vm_create')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>가상 서버 신청</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[
                    { label: '할당 vCPU', value: `${usage.vcpu} 코어`, sub: '한도: 제한 없음' },
                    { label: '할당 메모리', value: `${usage.memoryGb} GB`, sub: '한도: 제한 없음' },
                    { label: '할당 디스크', value: `${usage.diskGb} GB`, sub: 'NVMe 스토리지' },
                    { label: '운영 가상머신', value: `${usage.vmCount} 대`, sub: '전원 제어 · VMRC 지원' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07]"
                    >
                      <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                      <div className="text-xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                        {item.value}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{item.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
                  {resources.length === 0 ? (
                    <div className="py-14 text-center space-y-2">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        아직 자원이 없습니다.
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        상단의 ‘가상 서버 신청’ 또는 ‘기존 VMRC 자원 불러오기’를 눌러 자원을 구성해 보세요.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                      {resources.map((vm) => (
                        <div key={vm.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-white">{vm.name}</span>
                              <span
                                className={`text-xs font-medium ${
                                  vm.status === 'running'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {vm.status === 'running' ? '실행 중' : '중지됨'}
                              </span>
                              {vm.serviceName && (
                                <span className="text-[11px] text-slate-400">· {vm.serviceName}</span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {vm.platform ? `${vm.platform} · ` : ''}
                              {vm.os} · {vm.vcpu} vCPU · {vm.memoryGb} GB RAM · {vm.diskGb} GB ·{' '}
                              <span className="font-mono">{vm.ip}</span>
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                              실시간 지표: CPU {vm.cpuUsagePct ?? 0}% · 메모리 {vm.memUsagePct ?? 0}%
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleVmPower(vm.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                            >
                              <Power className="w-3.5 h-3.5" />
                              <span>{vm.status === 'running' ? '전원 중지' : '전원 시작'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenVmInVmrc(vm.linkedVmrcId, `사용자 포탈 / ${vm.name}`)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              <MonitorPlay className="w-3.5 h-3.5" />
                              <span>VMRC 콘솔 접속</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTopNav === 'resources' && activeSubId === 'backups' && (
              <ResourceBackupsView
                onJumpToRestore={() => handleSelectHierarchyLeaf('requests', 'req-data_restore')}
                onToast={showToast}
              />
            )}

            {activeTopNav === 'resources' && activeSubId === 'access-grants' && (
              <ResourceAccessGrantsView
                onJumpToNetworkRequest={() =>
                  handleSelectHierarchyLeaf('requests', 'req-network_access')
                }
                onToast={showToast}
              />
            )}

            {activeTopNav === 'resources' && activeSubId === 'events' && (
              <ResourceEventsView events={events} />
            )}

            {activeTopNav === 'resources' && activeSubId === 'service-directory' && (
              <ServiceDirectoryView
                onRequestRegister={() => openNewRequestModal('service_register')}
                onRequestRetirement={(svcName) => {
                  setResumingDraft({
                    id: `retire-${Date.now()}`,
                    type: 'service_retirement',
                    title: `${svcName} 서비스 중단 및 자원 정리`,
                    department: currentUser.departmentName,
                    targetPlatform: 'proxmox',
                    detail: `${svcName} 서비스 종료 및 연계된 가상머신·방화벽·스토리지 자원 정리 신청`,
                    savedAt: formatNowTimestamp(),
                    attachments: [],
                    specialMeta: {
                      retirementServiceName: svcName,
                      retirementCleanupState: 'pending',
                    },
                  });
                  setQuickModalType('service_retirement');
                }}
              />
            )}

            {activeTopNav === 'resources' && activeSubId === 'service-guide' && (
              <ServiceCatalogGuideView />
            )}

            {/* ==================== ANALYTICS (PS-12) ==================== */}
            {activeTopNav === 'analytics' && (
              <AnalyticsSubView
                subId={activeSubId}
                summary={summary}
                onDownloadReport={(fmt) =>
                  showToast(`월간 운영 보고서 (${fmt}) 생성이 완료되어 다운로드를 시작합니다.`)
                }
              />
            )}

            {/* ==================== OPERATIONS (PS-07, PS-08, 공지·SLA) ==================== */}
            {activeTopNav === 'operations' && activeSubId === 'todo' && (
              <OpsActionQueueView
                requests={requests}
                currentUser={currentUser}
                departments={INITIAL_PORTAL_DEPARTMENTS}
                onOpenRequest={(id) => setDetailRequestId(id)}
                onDepartmentApprove={handleDepartmentApprove}
                onOperatorAccept={handleOperatorAccept}
                onRetryCleanup={handleRetryCleanup}
              />
            )}

            {activeTopNav === 'operations' && activeSubId === 'work-logs' && (
              <OpsWorkLogsView
                workLogs={workLogs}
                requests={requests}
                onAddWorkLog={handleAddWorkLog}
              />
            )}

            {activeTopNav === 'operations' && activeSubId === 'notices' && (
              <div className="space-y-4">
                <div>
                  <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
                    운영 공지 및 서비스 처리 기준 (SLA)
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    정기 유지보수 윈도우와 요청 유형별 표준 처리 기준입니다.
                  </p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">정기 점검 및 운영 공지</h2>
                    <dl className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {[
                        ['정기 증분 백업 (PBS)', '매일 02:00 ~ 04:00 KST (무중단 스냅샷)'],
                        ['Aramid Peer 서명 접촉 감시', '15분 초과 미응답 시 unreachable 자동 전환'],
                        ['포털 버전 태그 정책', 'version/portal/<X.Y.Z> · Compose portal profile 배포'],
                        ['긴급 장애 데스크', '24×7 운영 · 내선 4001 / ops-desk@aramid'],
                      ].map(([k, v]) => (
                        <div key={k} className="py-2.5 flex justify-between gap-4">
                          <dt className="font-medium text-slate-700 dark:text-slate-300">{k}</dt>
                          <dd className="text-slate-500 dark:text-slate-400 text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">요청 유형별 처리 SLA</h2>
                    <dl className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {[
                        ['가상 서버 신규 생성', '부서 승인 후 15분 이내 자동 프로비저닝'],
                        ['방화벽 규칙 (/security-*)', '보안 검토 완료 후 1시간 이내 적용'],
                        ['서비스 중단·정리 (/retirement-*)', '협조 완료 후 자원 회수 및 실패 시 정리 재시도'],
                        ['데이터 복원 (/restore-*)', 'PBS 스냅샷 무결성 검증 후 2시간 이내 복원'],
                      ].map(([k, v]) => (
                        <div key={k} className="py-2.5 flex justify-between gap-4">
                          <dt className="font-medium text-slate-700 dark:text-slate-300">{k}</dt>
                          <dd className="text-slate-500 dark:text-slate-400 text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== ADMIN (PS-13, PS-14, PS-15) ==================== */}
            {activeTopNav === 'admin' && activeSubId === 'people' && (
              <AdminPeopleView
                departments={INITIAL_PORTAL_DEPARTMENTS}
                users={users}
                roles={roles}
                onApproveSignup={(userId) => {
                  setUsers((prev) =>
                    prev.map((u) => (u.id === userId ? { ...u, status: 'active' } : u))
                  );
                  showToast('가입 신청이 승인되어 계정이 활성화되었습니다.');
                }}
                onRejectSignup={(userId) => {
                  setUsers((prev) => prev.filter((u) => u.id !== userId));
                  showToast('가입 신청을 반려했습니다.');
                }}
                onInviteUser={(email, deptId, roleId) => {
                  const dept = INITIAL_PORTAL_DEPARTMENTS.find((d) => d.id === deptId);
                  const uname = email.split('@')[0] || `user${users.length + 1}`;
                  setUsers((prev) => [
                    ...prev,
                    {
                      id: `usr-${Date.now()}`,
                      username: uname,
                      displayName: `${uname} (초대됨)`,
                      email,
                      phone: '-',
                      departmentId: deptId,
                      departmentName: dept?.name ?? '플랫폼운영팀',
                      roleId,
                      status: 'invited',
                      createdAt: formatNowTimestamp().slice(0, 12),
                    },
                  ]);
                  showToast(`${email} 주소로 포털 초대 링크를 발송했습니다.`);
                }}
                onChangeRole={(userId, nextRoleId) => {
                  const check = canChangeUserRole(users, userId, nextRoleId);
                  if (!check.allowed) {
                    showToast(check.reason ?? '역할 변경이 제한되었습니다.');
                    return;
                  }
                  setUsers((prev) =>
                    prev.map((u) => (u.id === userId ? { ...u, roleId: nextRoleId } : u))
                  );
                  showToast(`사용자 역할이 '${nextRoleId}'(으)로 변경되었습니다.`);
                }}
              />
            )}

            {activeTopNav === 'admin' && activeSubId === 'roles' && (
              <AdminRolesView
                roles={roles}
                onAddCustomRole={(role) => {
                  if (roles.some((r) => r.id === role.id)) {
                    showToast('동일한 역할 ID가 이미 존재합니다.');
                    return;
                  }
                  setRoles((prev) => [...prev, { ...role, locked: false }]);
                  showToast(`사용자 정의 역할 ‘${role.name}’(${role.id})이 추가되었습니다.`);
                }}
              />
            )}

            {activeTopNav === 'admin' && activeSubId === 'menu' && (
              <AdminMenuView
                hiddenMenus={hiddenMenus}
                onToggleMenu={(menuKey) => {
                  setHiddenMenus((prev) => ({ ...prev, [menuKey]: !prev[menuKey] }));
                  showToast('포털 메뉴 노출 설정이 즉시 반영되었습니다.');
                }}
              />
            )}

            {activeTopNav === 'admin' && activeSubId === 'workflow' && (
              <AdminWorkflowConfigView
                onResendMail={(mailId) => showToast(`메일(${mailId}) 재발송이 완료되었습니다.`)}
              />
            )}

            {activeTopNav === 'admin' && activeSubId === 'templates-pkg' && (
              <AdminTemplatesPackagesView onToast={showToast} />
            )}

            {activeTopNav === 'admin' && activeSubId === 'mail-outbox' && (
              <AdminMailOutboxView onToast={showToast} />
            )}

            {activeTopNav === 'admin' && activeSubId === 'site' && (
              <AdminSiteSettingsView
                peerState={peerState}
                onSaveSiteSettings={(patch) => {
                  onUpdatePeerState((prev) => ({ ...prev, ...patch }));
                  showToast('사이트 설정 및 공지 배너가 저장되었습니다.');
                }}
              />
            )}

            {activeTopNav === 'admin' && activeSubId === 'pairing' && (
              <AdminAramidPairingView
                peerState={peerState}
                onRedeemCode={(addr, code) => {
                  const res = redeemPairingCode(peerState, addr, code, formatNowTimestamp());
                  onUpdatePeerState(res.state);
                  showToast(res.message);
                  if (res.ok) {
                    pushEvent('Aramid Peer 연결 완료', res.message, 'success');
                  }
                }}
                onReleasePeer={() => {
                  onUpdatePeerState((prev) => ({
                    ...prev,
                    status: 'released',
                  }));
                  pushEvent('Aramid Peer 연결 해제 (released)', 'Ed25519 키 세대 해제됨', 'warn');
                  showToast('Aramid와의 peer 연결이 해제(released)되었습니다.');
                }}
                onPingPeer={() => {
                  const ts = formatNowTimestamp();
                  onUpdatePeerState((prev) => ({
                    ...prev,
                    status: prev.status === 'connected' ? 'connected' : prev.status,
                    lastSignedContactAt: ts,
                  }));
                  showToast(`Authorization: AramidPeer v=1 서명 접촉 확인 완료 (${ts})`);
                }}
              />
            )}
          </div>

          {/* Quiet Footer matching Aramid Portal Reference */}
          <footer className="mt-auto border-t border-slate-200/80 dark:border-white/[0.07] px-5 lg:px-7 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
            <span>Aramid · 별도 계정으로 운영됩니다</span>
            <span>{peerState.siteBrandName} · {currentRoleDef.name}</span>
            <span>운영 안내는 사이트 관리자에게 문의하세요.</span>
          </footer>
        </main>
      </div>

      {/* Quick / Workflow Request Modal (PS-04 & PS-09) */}
      {quickModalType && (
        <QuickRequestModal
          initialType={quickModalType}
          initialDraft={resumingDraft}
          initialCatalogPreset={catalogPreset}
          defaultDepartment={currentUser.departmentName}
          lang={lang}
          onClose={() => {
            setQuickModalType(null);
            setResumingDraft(null);
            setCatalogPreset(null);
          }}
          onSaveDraft={handleSaveDraft}
          onSubmit={handleSubmitQuickRequest}
        />
      )}

      {/* Request Detail Modal (PS-06, PS-07, PS-08, PS-09) */}
      {activeDetailRequest && (
        <RequestDetailModal
          request={activeDetailRequest}
          currentUser={currentUser}
          departments={INITIAL_PORTAL_DEPARTMENTS}
          lang={lang}
          onClose={() => setDetailRequestId(null)}
          onDepartmentApprove={handleDepartmentApprove}
          onDepartmentReject={handleDepartmentReject}
          onOperatorAccept={handleOperatorAccept}
          onAddCooperation={handleAddCooperation}
          onToggleCooperationDone={handleToggleCooperationDone}
          onAddWorkLog={handleAddWorkLog}
          onCompleteRequest={handleCompleteRequest}
          onRetryCleanup={handleRetryCleanup}
          onCancelRequest={handleCancelRequest}
          onResubmitRequest={handleResubmitRequest}
        />
      )}

      {/* PS-01 Auth / Signup / Invite Preview Modal */}
      {authPreviewOpen && (
        <AuthPreviewModal
          canonicalHost={peerState.canonicalHost}
          onClose={() => setAuthPreviewOpen(false)}
          onSubmitSignup={(payload) => {
            const dept = INITIAL_PORTAL_DEPARTMENTS.find((d) => d.name === payload.department);
            setUsers((prev) => [
              ...prev,
              {
                id: `usr-${Date.now()}`,
                username: payload.username,
                displayName: `${payload.displayName} (가입 대기)`,
                email: payload.email,
                phone: '-',
                departmentId: dept?.id ?? 'dept-cloud',
                departmentName: payload.department,
                roleId: 'user',
                status: 'pending_signup',
                createdAt: formatNowTimestamp().slice(0, 12),
              },
            ]);
          }}
        />
      )}
    </div>
  );
}
