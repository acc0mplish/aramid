import React, { useState, useEffect } from 'react';
import {
  Server,
  Wrench,
  SlidersHorizontal,
  Trash2,
  KeyRound,
  Layers,
  PieChart,
  PowerOff,
  Network,
  UserCheck,
  DatabaseBackup,
  AlertTriangle,
  ClipboardList,
  ArrowRight,
  Cpu,
  MemoryStick,
  HardDrive,
  Paperclip,
  Save,
  X,
  ShieldCheck,
  Clock,
  FileText,
  BookOpen,
} from 'lucide-react';
import {
  ALL_SUBMISSION_REQUEST_OPTIONS,
  INITIAL_PORTAL_DEPARTMENTS,
  SERVICE_DIRECTORY_ITEMS,
  type QuickRequestOption,
} from '../../data/userPortalData';
import {
  getRequestStatusLabel,
  type PortalAccountUser,
  type PortalPeerState,
  type QuickRequestType,
  type RequestAttachment,
  type RequestDraft,
  type SpecialRequestMeta,
  type UserServiceRequest,
  type UserVmResource,
} from '../../utils/userPortalState';
import type { ProviderFamily } from '../../utils/portalState';
import { TARGET_PLATFORMS } from '../UserPortalModals';

export function getSubmissionTypeIcon(type: QuickRequestType) {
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
    case 'service_register':
      return Layers;
    case 'resource_allocation':
      return PieChart;
    case 'service_retirement':
      return PowerOff;
    case 'network_access':
    case 'firewall_rule':
      return Network;
    case 'account_access':
      return UserCheck;
    case 'data_restore':
      return DatabaseBackup;
    case 'incident_response':
      return AlertTriangle;
    case 'general_operation':
      return ClipboardList;
    default:
      return FileText;
  }
}

/* ==================== 요청 제출 허브 (신청 → 요청 제출) ==================== */
export function RequestSubmitHubView({
  lang,
  draftsCount,
  isViewer,
  onSelectType,
  onOpenDrafts,
  onOpenCatalog,
}: {
  lang: 'ko' | 'en';
  draftsCount: number;
  isViewer: boolean;
  onSelectType: (type: QuickRequestType) => void;
  onOpenDrafts: () => void;
  onOpenCatalog: () => void;
}) {
  const groups: { id: QuickRequestOption['group']; titleKo: string; titleEn: string; subtitleKo: string }[] = [
    {
      id: 'infra',
      titleKo: '인프라 · 자원 프로비저닝',
      titleEn: 'Infrastructure & Resources',
      subtitleKo: '가상 서버 생성·변경·삭제 및 부서별 클러스터 자원 배정',
    },
    {
      id: 'service',
      titleKo: '서비스 라이프사이클 · 운영 작업',
      titleEn: 'Service Lifecycle & Operations',
      subtitleKo: '서비스 등록, 중단·정리, 수동 작업 및 일반 운영 지원',
    },
    {
      id: 'access_ops',
      titleKo: '접근 · 보안 · 데이터 복원 · 장애 대응',
      titleEn: 'Access, Security, Recovery & Incident',
      subtitleKo: '네트워크·계정·접속 권한, 백업 데이터 복원 및 긴급 장애 대응',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            {lang === 'ko' ? '요청 제출 (PS-04)' : 'Submit Request (PS-04)'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === 'ko'
              ? '신청할 요청 종류를 선택하면 전용 작성 화면이 열립니다. 작성 중 임시 저장과 파일 첨부를 지원합니다.'
              : 'Select a request type below to open its dedicated form with draft saving and attachments.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDrafts}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200"
          >
            임시 저장함 ({draftsCount})
          </button>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-blue-200 bg-blue-50/70 text-blue-700 hover:bg-blue-100/70 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300"
          >
            카탈로그에서 선택 →
          </button>
        </div>
      </div>

      {isViewer && (
        <div className="px-4 py-2.5 rounded-lg border text-xs bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-300">
          현재 조회자(viewer) 역할입니다. 각 신청서 양식은 미리 볼 수 있으며, 제출하려면 우측 상단에서 사용자·승인자·운영자·관리자 역할로 전환해 주세요.
        </div>
      )}

      <div className="space-y-5">
        {groups.map((grp) => {
          const items = ALL_SUBMISSION_REQUEST_OPTIONS.filter((o) => o.group === grp.id);
          return (
            <section key={grp.id} className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                  {lang === 'ko' ? grp.titleKo : grp.titleEn}
                </h2>
                <span className="text-[11.5px] text-slate-400 dark:text-slate-500">
                  {grp.subtitleKo}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map((opt) => {
                  const Icon = getSubmissionTypeIcon(opt.type);
                  return (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => onSelectType(opt.type)}
                      className="group p-4 rounded-xl border text-left transition-all bg-white border-slate-200/85 hover:border-blue-400/80 hover:shadow-xs dark:bg-[#13161d] dark:border-white/[0.07] dark:hover:border-blue-400/50 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="w-8 h-8 rounded-lg bg-blue-600/[0.08] text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 inline-flex items-center justify-center">
                            <Icon className="w-4 h-4" />
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 dark:text-slate-600 dark:group-hover:text-blue-400 transition-all" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                              {lang === 'ko' ? opt.labelKo : opt.labelEn}
                            </span>
                            {opt.isSpecial && (
                              <span className="text-[10.5px] font-medium text-amber-600 dark:text-amber-400">
                                특수
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {lang === 'ko' ? opt.descKo : opt.descEn}
                          </p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                        <span className="truncate">{opt.slaHint}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== 유형별 전용 인라인 신청서 ==================== */
export interface InlineSubmitPayload {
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
}

export function InlineRequestFormView({
  requestType,
  initialDraft,
  initialCatalogPreset,
  currentUser,
  peerState,
  resources,
  recentRequests,
  lang,
  isViewer,
  onSaveDraft,
  onSubmit,
  onOpenRequestDetail,
  onBackToHub,
}: {
  requestType: QuickRequestType;
  initialDraft?: RequestDraft | null;
  initialCatalogPreset?: {
    title: string;
    provider: ProviderFamily;
    os: string;
    vcpu: number;
    memoryGb: number;
    diskGb: number;
    detail: string;
  } | null;
  currentUser: PortalAccountUser;
  peerState: PortalPeerState;
  resources: UserVmResource[];
  recentRequests: UserServiceRequest[];
  lang: 'ko' | 'en';
  isViewer: boolean;
  onSaveDraft: (draft: Omit<RequestDraft, 'id' | 'savedAt'>) => void;
  onSubmit: (payload: InlineSubmitPayload) => void;
  onOpenRequestDetail: (requestId: string) => void;
  onBackToHub: () => void;
}) {
  const normalizedType: QuickRequestType =
    requestType === 'firewall_rule' ? 'network_access' : requestType;
  const option =
    ALL_SUBMISSION_REQUEST_OPTIONS.find((o) => o.type === normalizedType) ??
    ALL_SUBMISSION_REQUEST_OPTIONS[0];
  const TypeIcon = getSubmissionTypeIcon(normalizedType);

  const [title, setTitle] = useState(
    initialDraft?.title ?? initialCatalogPreset?.title ?? option.defaultTitle
  );
  const [department, setDepartment] = useState(
    initialDraft?.department ?? currentUser.departmentName
  );
  const [targetPlatform, setTargetPlatform] = useState<ProviderFamily>(
    (initialDraft?.targetPlatform as ProviderFamily) ??
      initialCatalogPreset?.provider ??
      'proxmox'
  );
  const [detail, setDetail] = useState(
    initialDraft?.detail ?? initialCatalogPreset?.detail ?? ''
  );

  // VM Create fields
  const [vmName, setVmName] = useState('app-dev-01');
  const [vmOs, setVmOs] = useState(initialCatalogPreset?.os ?? 'Ubuntu 24.04 LTS');
  const [vcpu, setVcpu] = useState(initialCatalogPreset?.vcpu ?? 4);
  const [memoryGb, setMemoryGb] = useState(initialCatalogPreset?.memoryGb ?? 16);
  const [diskGb, setDiskGb] = useState(initialCatalogPreset?.diskGb ?? 120);

  // Scale / Delete
  const [targetResource, setTargetResource] = useState(
    initialDraft?.specialMeta?.scaleTargetResource ??
      resources[0]?.name ??
      'dev-win10-workstation'
  );
  const [deleteBackupBefore, setDeleteBackupBefore] = useState(
    initialDraft?.specialMeta?.deleteBackupBefore ?? true
  );

  // Resource Allocation
  const [allocPool, setAllocPool] = useState(
    initialDraft?.specialMeta?.allocationPool ?? 'dev-klic-cloud (Proxmox HA)'
  );
  const [allocVcpu, setAllocVcpu] = useState(initialDraft?.specialMeta?.allocationVcpu ?? 32);
  const [allocMem, setAllocMem] = useState(initialDraft?.specialMeta?.allocationMemoryGb ?? 128);
  const [allocDisk, setAllocDisk] = useState(initialDraft?.specialMeta?.allocationDiskGb ?? 2048);

  // Access Grant
  const [accessChannel, setAccessChannel] = useState(
    initialDraft?.specialMeta?.accessChannel ?? 'VMRC 웹 콘솔 + 업무망 VPN'
  );
  const [accessDays, setAccessDays] = useState(
    initialDraft?.specialMeta?.accessDurationDays ?? 30
  );

  // Service Register
  const [svcEndpoint, setSvcEndpoint] = useState(
    initialDraft?.specialMeta?.serviceEndpoint ?? 'https://new-api.customer.internal'
  );
  const [svcTier, setSvcTier] = useState(
    initialDraft?.specialMeta?.serviceTier ?? '표준 (99.9%)'
  );

  // Service Retirement
  const [retireSvc, setRetireSvc] = useState(
    initialDraft?.specialMeta?.retirementServiceName ??
      SERVICE_DIRECTORY_ITEMS[SERVICE_DIRECTORY_ITEMS.length - 1]?.name ??
      'legacy-billing-v1'
  );

  // Network Access (Firewall ACL)
  const [fwDirection, setFwDirection] = useState<'INBOUND' | 'OUTBOUND'>(
    initialDraft?.specialMeta?.firewallDirection ?? 'INBOUND'
  );
  const [fwCidr, setFwCidr] = useState(
    initialDraft?.specialMeta?.firewallSourceCidr ?? '10.42.8.0/24'
  );
  const [fwDestCidr, setFwDestCidr] = useState(
    initialDraft?.specialMeta?.firewallDestCidr ?? '10.42.0.10/32'
  );
  const [fwProto, setFwProto] = useState<'TCP' | 'UDP' | 'ICMP'>(
    initialDraft?.specialMeta?.firewallProtocol ?? 'TCP'
  );
  const [fwPort, setFwPort] = useState(
    initialDraft?.specialMeta?.firewallDestPort ?? '443'
  );

  // Account Access
  const [acctSystem, setAcctSystem] = useState(
    initialDraft?.specialMeta?.accountTargetSystem ?? 'app-ubuntu-2404 / PostgreSQL Read-Replica'
  );
  const [acctPrivilege, setAcctPrivilege] = useState(
    initialDraft?.specialMeta?.accountPrivilege ?? '일반 SSH 사용자 (sudo 제한)'
  );
  const [acctDays, setAcctDays] = useState(
    initialDraft?.specialMeta?.accountDurationDays ?? 30
  );

  // Data Restore
  const [restoreBackupId, setRestoreBackupId] = useState(
    initialDraft?.specialMeta?.restoreBackupId ?? 'pbs-20261122-0200-inc'
  );
  const [restorePath, setRestorePath] = useState(
    initialDraft?.specialMeta?.restoreTargetPath ?? '/var/lib/app-data'
  );
  const [restorePolicy, setRestorePolicy] = useState<'new_path' | 'overwrite'>(
    initialDraft?.specialMeta?.restorePolicy ?? 'new_path'
  );

  // Incident Response
  const [incidentSeverity, setIncidentSeverity] = useState<'P1' | 'P2' | 'P3'>(
    initialDraft?.specialMeta?.incidentSeverity ?? 'P1'
  );
  const [incidentService, setIncidentService] = useState(
    initialDraft?.specialMeta?.incidentService ?? '고객 API 게이트웨이'
  );
  const [incidentStartedAt, setIncidentStartedAt] = useState(
    initialDraft?.specialMeta?.incidentStartedAt ?? '2026-11-23 10:15 KST'
  );

  // General Operation / Manual Task
  const [genOpCategory, setGenOpCategory] = useState(
    initialDraft?.specialMeta?.generalOpCategory ?? '설정 변경 · 모니터링 튜닝'
  );
  const [genOpWindow, setGenOpWindow] = useState(
    initialDraft?.specialMeta?.generalOpWindow ?? '업무 시간 내 (평일 14:00~17:00)'
  );

  // Attachments & validation
  const [attachments, setAttachments] = useState<RequestAttachment[]>(
    initialDraft?.attachments ?? []
  );
  const [attachmentInput, setAttachmentInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reset form defaults cleanly whenever the user switches sidebar request type or loads a draft/preset
  useEffect(() => {
    setTitle(initialDraft?.title ?? initialCatalogPreset?.title ?? option.defaultTitle);
    setDepartment(initialDraft?.department ?? currentUser.departmentName);
    setTargetPlatform(
      (initialDraft?.targetPlatform as ProviderFamily) ??
        initialCatalogPreset?.provider ??
        'proxmox'
    );
    setDetail(initialDraft?.detail ?? initialCatalogPreset?.detail ?? '');
    setAttachments(initialDraft?.attachments ?? []);
    if (initialCatalogPreset) {
      setVmOs(initialCatalogPreset.os);
      setVcpu(initialCatalogPreset.vcpu);
      setMemoryGb(initialCatalogPreset.memoryGb);
      setDiskGb(initialCatalogPreset.diskGb);
    }
    if (initialDraft?.specialMeta) {
      const m = initialDraft.specialMeta;
      if (m.firewallSourceCidr) setFwCidr(m.firewallSourceCidr);
      if (m.firewallDestCidr) setFwDestCidr(m.firewallDestCidr);
      if (m.firewallDestPort) setFwPort(m.firewallDestPort);
      if (m.firewallProtocol) setFwProto(m.firewallProtocol);
      if (m.firewallDirection) setFwDirection(m.firewallDirection);
      if (m.retirementServiceName) setRetireSvc(m.retirementServiceName);
      if (m.restoreBackupId) setRestoreBackupId(m.restoreBackupId);
      if (m.restoreTargetPath) setRestorePath(m.restoreTargetPath);
      if (m.allocationPool) setAllocPool(m.allocationPool);
      if (m.allocationVcpu) setAllocVcpu(m.allocationVcpu);
      if (m.allocationMemoryGb) setAllocMem(m.allocationMemoryGb);
      if (m.allocationDiskGb) setAllocDisk(m.allocationDiskGb);
      if (m.accountTargetSystem) setAcctSystem(m.accountTargetSystem);
      if (m.accountPrivilege) setAcctPrivilege(m.accountPrivilege);
      if (m.incidentSeverity) setIncidentSeverity(m.incidentSeverity);
      if (m.incidentService) setIncidentService(m.incidentService);
      if (m.generalOpCategory) setGenOpCategory(m.generalOpCategory);
      if (m.generalOpWindow) setGenOpWindow(m.generalOpWindow);
    }
    setError(null);
  }, [normalizedType, initialDraft?.id, initialCatalogPreset?.title]);

  // Resolve nearest approver path preview for the chosen department
  const deptObj = INITIAL_PORTAL_DEPARTMENTS.find((d) => d.name === department);
  const approvalPreview = (() => {
    const byId = new Map(INITIAL_PORTAL_DEPARTMENTS.map((d) => [d.id, d]));
    let cur = deptObj;
    const visited = new Set<string>();
    while (cur && !visited.has(cur.id)) {
      visited.add(cur.id);
      if (cur.approverUsernames.length > 0) {
        return {
          path: cur.name,
          approvers: cur.approverUsernames.join(', '),
          fallbackAdmin: false,
        };
      }
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }
    return {
      path: deptObj?.name ?? department,
      approvers: '관리자 (admin) 대체 승인',
      fallbackAdmin: true,
    };
  })();

  function handleAddAttachment() {
    const clean = attachmentInput.trim() || `${normalizedType}-spec-${attachments.length + 1}.pdf`;
    setAttachments((prev) => [
      ...prev,
      { id: `att-${Date.now()}`, name: clean, sizeKb: 164 + prev.length * 38 },
    ]);
    setAttachmentInput('');
  }

  function buildSpecialMeta(): SpecialRequestMeta | undefined {
    switch (normalizedType) {
      case 'resource_scale':
        return { scaleTargetResource: targetResource, allocationVcpu: vcpu, allocationMemoryGb: memoryGb, allocationDiskGb: diskGb };
      case 'resource_delete':
        return { scaleTargetResource: targetResource, deleteBackupBefore };
      case 'access_grant':
        return { accessChannel, accessDurationDays: accessDays };
      case 'service_register':
        return { serviceEndpoint: svcEndpoint, serviceTier: svcTier };
      case 'resource_allocation':
        return {
          allocationPool: allocPool,
          allocationVcpu: allocVcpu,
          allocationMemoryGb: allocMem,
          allocationDiskGb: allocDisk,
        };
      case 'service_retirement':
        return {
          retirementServiceName: retireSvc.trim() || 'legacy-service',
          retirementCleanupState: 'pending',
        };
      case 'network_access':
        return {
          firewallDirection: fwDirection,
          firewallSourceCidr: fwCidr.trim() || '10.42.8.0/24',
          firewallDestCidr: fwDestCidr.trim() || '10.42.0.10/32',
          firewallDestPort: fwPort.trim() || '443',
          firewallProtocol: fwProto,
          firewallAction: 'ALLOW',
        };
      case 'account_access':
        return {
          accountTargetSystem: acctSystem,
          accountPrivilege: acctPrivilege,
          accountDurationDays: acctDays,
        };
      case 'data_restore':
        return {
          restoreBackupId: restoreBackupId.trim() || 'pbs-latest',
          restoreTargetPath: restorePath.trim() || '/var/lib/data',
          restorePolicy,
        };
      case 'incident_response':
        return {
          incidentSeverity,
          incidentService,
          incidentStartedAt,
        };
      case 'manual_task':
      case 'general_operation':
        return {
          generalOpCategory: genOpCategory,
          generalOpWindow: genOpWindow,
        };
      default:
        return undefined;
    }
  }

  function buildAutoSummary(platformLabel: string): string {
    switch (normalizedType) {
      case 'vm_create':
        return `[${platformLabel}] ${vmName.trim()} (${vmOs}, ${vcpu} vCPU / ${memoryGb} GB RAM / ${diskGb} GB NVMe)`;
      case 'resource_scale':
        return `[자원 변경] ${targetResource} → ${vcpu} vCPU / ${memoryGb} GB RAM / ${diskGb} GB`;
      case 'resource_delete':
        return `[자원 삭제] ${targetResource} 반납 (삭제 전 백업: ${deleteBackupBefore ? '예' : '아니오'})`;
      case 'access_grant':
        return `[접속 권한] ${accessChannel} · 기간 ${accessDays}일`;
      case 'service_register':
        return `[서비스 등록] ${svcEndpoint} · 등급 ${svcTier}`;
      case 'resource_allocation':
        return `[자원 배정] ${allocPool} · ${allocVcpu} vCPU / ${allocMem} GB RAM / ${allocDisk} GB 스토리지 쿼터`;
      case 'service_retirement':
        return `[서비스 중단·정리] ${retireSvc} 종료 및 연관 자원 일괄 회수`;
      case 'network_access':
        return `[네트워크 접근] ${fwDirection} ${fwCidr} → ${fwDestCidr} (${fwProto}/${fwPort} ALLOW)`;
      case 'account_access':
        return `[계정 접근] ${acctSystem} · ${acctPrivilege} (${acctDays}일)`;
      case 'data_restore':
        return `[데이터 복원] ${restoreBackupId} → ${restorePath} (${restorePolicy === 'new_path' ? '신규 경로' : '덮어쓰기'})`;
      case 'incident_response':
        return `[장애 대응 · ${incidentSeverity}] ${incidentService} (발생: ${incidentStartedAt})`;
      case 'manual_task':
      case 'general_operation':
        return `[${option.labelKo}] ${genOpCategory} · 희망 창: ${genOpWindow}`;
      default:
        return `[${platformLabel}] ${option.categoryKo} 표준 절차 요청`;
    }
  }

  function handleSaveDraftClick() {
    onSaveDraft({
      type: normalizedType,
      title: title.trim() || `${option.labelKo} 임시 저장`,
      department: department.trim() || currentUser.departmentName,
      targetPlatform,
      detail: detail.trim(),
      attachments,
      specialMeta: buildSpecialMeta(),
    });
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isViewer) {
      setError('조회자(viewer) 역할은 신청을 제출할 수 없습니다. 우측 상단에서 역할을 전환해 주세요.');
      return;
    }
    if (!title.trim()) {
      setError('신청 제목을 입력해 주세요.');
      return;
    }
    if (normalizedType === 'vm_create' && !vmName.trim()) {
      setError('가상 서버 호스트명을 입력해 주세요.');
      return;
    }

    const platformObj =
      TARGET_PLATFORMS.find((p) => p.id === targetPlatform) ?? TARGET_PLATFORMS[0];

    onSubmit({
      type: normalizedType,
      title: title.trim(),
      department: department.trim() || currentUser.departmentName,
      targetPlatform,
      targetPlatformLabel: platformObj.label,
      attachments,
      specialMeta: buildSpecialMeta(),
      detail: detail.trim() || buildAutoSummary(platformObj.label),
      vmSpec:
        normalizedType === 'vm_create'
          ? { name: vmName.trim(), os: vmOs, vcpu, memoryGb, diskGb }
          : undefined,
    });
  }

  const matchingRecent = recentRequests
    .filter(
      (r) =>
        r.type === normalizedType ||
        (normalizedType === 'network_access' && r.type === 'firewall_rule')
    )
    .slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 inline-flex items-center justify-center shrink-0 mt-0.5">
            <TypeIcon className="w-4.5 h-4.5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white leading-tight">
                {lang === 'ko' ? option.labelKo : option.labelEn}
              </h1>
              {initialDraft && (
                <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                  · 임시 저장 이어서 작성 중
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'ko' ? option.descKo : option.descEn}
              {option.scopeHint ? ` · ${option.scopeHint}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToHub}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200"
        >
          전체 요청 유형 보기
        </button>
      </div>

      {/* 12-Col Form + Contextual Policy Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left 8 Cols: Main Form */}
        <form
          onSubmit={handleFormSubmit}
          className="xl:col-span-8 rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-4 text-xs"
        >
          {/* Common Title & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="inline-req-title"
                className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                신청 제목
              </label>
              <input
                id="inline-req-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError(null);
                }}
                className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="inline-req-dept"
                className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                요청 부서
              </label>
              <select
                id="inline-req-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100"
              >
                {INITIAL_PORTAL_DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Target Infrastructure Provider */}
          <div>
            <label
              htmlFor="inline-req-platform"
              className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              대상 인프라 프로바이더 (Aramid 실행 대상)
            </label>
            <select
              id="inline-req-platform"
              value={targetPlatform}
              onChange={(e) => setTargetPlatform(e.target.value as ProviderFamily)}
              className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100"
            >
              {TARGET_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* ===== TYPE-SPECIFIC DEDICATED FIELDS ===== */}
          {normalizedType === 'vm_create' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                가상 서버 사양 구성
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="inline-vm-host" className="block text-[11px] text-slate-500 mb-1">
                    호스트명
                  </label>
                  <input
                    id="inline-vm-host"
                    type="text"
                    value={vmName}
                    onChange={(e) => setVmName(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  />
                </div>
                <div>
                  <label htmlFor="inline-vm-os" className="block text-[11px] text-slate-500 mb-1">
                    운영체제 이미지
                  </label>
                  <select
                    id="inline-vm-os"
                    value={vmOs}
                    onChange={(e) => setVmOs(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  >
                    <option value="Ubuntu 24.04 LTS">Ubuntu 24.04 LTS</option>
                    <option value="Rocky Linux 9.4">Rocky Linux 9.4</option>
                    <option value="Windows 10 x64">Windows 10 x64</option>
                    <option value="Windows 11 24H2">Windows 11 24H2</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="inline-vm-cpu" className="flex items-center gap-1 text-[11px] text-slate-500 mb-1">
                    <Cpu className="w-3 h-3" /> vCPU
                  </label>
                  <select
                    id="inline-vm-cpu"
                    value={vcpu}
                    onChange={(e) => setVcpu(Number(e.target.value))}
                    className="w-full h-8 px-2 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  >
                    {[2, 4, 8, 16, 32].map((n) => (
                      <option key={n} value={n}>{n} vCPU</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="inline-vm-ram" className="flex items-center gap-1 text-[11px] text-slate-500 mb-1">
                    <MemoryStick className="w-3 h-3" /> 메모리
                  </label>
                  <select
                    id="inline-vm-ram"
                    value={memoryGb}
                    onChange={(e) => setMemoryGb(Number(e.target.value))}
                    className="w-full h-8 px-2 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  >
                    {[8, 16, 32, 64, 128].map((n) => (
                      <option key={n} value={n}>{n} GB</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="inline-vm-disk" className="flex items-center gap-1 text-[11px] text-slate-500 mb-1">
                    <HardDrive className="w-3 h-3" /> 디스크
                  </label>
                  <select
                    id="inline-vm-disk"
                    value={diskGb}
                    onChange={(e) => setDiskGb(Number(e.target.value))}
                    className="w-full h-8 px-2 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  >
                    {[80, 120, 256, 512, 1024].map((n) => (
                      <option key={n} value={n}>{n} GB</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'resource_scale' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                자원 변경 대상 및 목표 사양
              </div>
              <div>
                <label htmlFor="scale-target" className="block text-[11px] text-slate-500 mb-1">
                  대상 가상머신 / 자원명
                </label>
                <input
                  id="scale-target"
                  type="text"
                  value={targetResource}
                  onChange={(e) => setTargetResource(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">목표 vCPU</label>
                  <select value={vcpu} onChange={(e) => setVcpu(Number(e.target.value))} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    {[4, 8, 16, 32].map((n) => <option key={n} value={n}>{n} vCPU</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">목표 메모리</label>
                  <select value={memoryGb} onChange={(e) => setMemoryGb(Number(e.target.value))} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    {[16, 24, 32, 64, 128].map((n) => <option key={n} value={n}>{n} GB</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">목표 디스크</label>
                  <select value={diskGb} onChange={(e) => setDiskGb(Number(e.target.value))} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    {[120, 256, 512, 1024, 2048].map((n) => <option key={n} value={n}>{n} GB</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'resource_delete' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                자원 삭제 및 반납 대상
              </div>
              <div>
                <label htmlFor="delete-target" className="block text-[11px] text-slate-500 mb-1">
                  반납할 가상머신 / 스토리지 볼륨명
                </label>
                <input
                  id="delete-target"
                  type="text"
                  value={targetResource}
                  onChange={(e) => setTargetResource(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deleteBackupBefore}
                  onChange={(e) => setDeleteBackupBefore(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>삭제 전 최종 PBS 아카이브 스냅샷(30일 보관) 생성</span>
              </label>
            </div>
          )}

          {normalizedType === 'resource_allocation' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                자원 배정 풀 및 쿼터 명세
              </div>
              <div>
                <label htmlFor="alloc-pool" className="block text-[11px] text-slate-500 mb-1">
                  배정 대상 클러스터 / 리소스 풀
                </label>
                <input
                  id="alloc-pool"
                  type="text"
                  value={allocPool}
                  onChange={(e) => setAllocPool(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="alloc-cpu" className="block text-[11px] text-slate-500 mb-1">배정 vCPU</label>
                  <input id="alloc-cpu" type="number" min={4} step={4} value={allocVcpu} onChange={(e) => setAllocVcpu(Number(e.target.value))} className="w-full h-8 px-2.5 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="alloc-mem" className="block text-[11px] text-slate-500 mb-1">배정 메모리 (GB)</label>
                  <input id="alloc-mem" type="number" min={16} step={16} value={allocMem} onChange={(e) => setAllocMem(Number(e.target.value))} className="w-full h-8 px-2.5 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="alloc-disk" className="block text-[11px] text-slate-500 mb-1">배정 스토리지 (GB)</label>
                  <input id="alloc-disk" type="number" min={256} step={256} value={allocDisk} onChange={(e) => setAllocDisk(Number(e.target.value))} className="w-full h-8 px-2.5 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'access_grant' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                접속 경로 및 허용 기간
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="access-channel" className="block text-[11px] text-slate-500 mb-1">접속 채널</label>
                  <select id="access-channel" value={accessChannel} onChange={(e) => setAccessChannel(e.target.value)} className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="VMRC 웹 콘솔 + 업무망 VPN">VMRC 웹 콘솔 + 업무망 VPN</option>
                    <option value="Bastion 점프호스트 SSH">Bastion 점프호스트 SSH</option>
                    <option value="외부 협력사 임시 VPN">외부 협력사 임시 VPN</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="access-days" className="block text-[11px] text-slate-500 mb-1">허용 기간 (일)</label>
                  <select id="access-days" value={accessDays} onChange={(e) => setAccessDays(Number(e.target.value))} className="w-full h-8 px-2 rounded-md border tabular-nums bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value={7}>7일</option>
                    <option value={30}>30일</option>
                    <option value={90}>90일</option>
                    <option value={365}>상시 (1년 갱신)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'service_register' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                신규 서비스 메타데이터 및 SLO 등급
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="svc-ep" className="block text-[11px] text-slate-500 mb-1">서비스 엔드포인트 URL</label>
                  <input id="svc-ep" type="text" value={svcEndpoint} onChange={(e) => setSvcEndpoint(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="svc-tier" className="block text-[11px] text-slate-500 mb-1">SLO 목표 등급</label>
                  <select id="svc-tier" value={svcTier} onChange={(e) => setSvcTier(e.target.value)} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="핵심 (99.95%)">핵심 (99.95%)</option>
                    <option value="표준 (99.9%)">표준 (99.9%)</option>
                    <option value="개발/검증 (99.0%)">개발/검증 (99.0%)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'service_retirement' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-2.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                서비스 중단·정리 대상 (/retirement-*)
              </div>
              <div>
                <label htmlFor="inline-retire-svc" className="block text-[11px] text-slate-500 mb-1">
                  중단 대상 서비스명 (연결된 VM·DNS·방화벽·스토리지 일괄 회수)
                </label>
                <input
                  id="inline-retire-svc"
                  type="text"
                  value={retireSvc}
                  onChange={(e) => setRetireSvc(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                />
              </div>
            </div>
          )}

          {normalizedType === 'network_access' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                네트워크 접근 · 방화벽 ACL 명세 (portal.security:manage · /security-*)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="net-src" className="block text-[11px] text-slate-500 mb-1">출발지 CIDR / IP</label>
                  <input id="net-src" type="text" value={fwCidr} onChange={(e) => setFwCidr(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="net-dst" className="block text-[11px] text-slate-500 mb-1">목적지 CIDR / IP</label>
                  <input id="net-dst" type="text" value={fwDestCidr} onChange={(e) => setFwDestCidr(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="net-dir" className="block text-[11px] text-slate-500 mb-1">방향</label>
                  <select id="net-dir" value={fwDirection} onChange={(e) => setFwDirection(e.target.value as 'INBOUND' | 'OUTBOUND')} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="INBOUND">INBOUND</option>
                    <option value="OUTBOUND">OUTBOUND</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="net-proto" className="block text-[11px] text-slate-500 mb-1">프로토콜</label>
                  <select id="net-proto" value={fwProto} onChange={(e) => setFwProto(e.target.value as 'TCP' | 'UDP' | 'ICMP')} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="ICMP">ICMP</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="net-port" className="block text-[11px] text-slate-500 mb-1">포트</label>
                  <input id="net-port" type="text" value={fwPort} onChange={(e) => setFwPort(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'account_access' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                계정 접근 대상 및 권한 수준
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="acct-sys" className="block text-[11px] text-slate-500 mb-1">대상 서버 / DB / 클러스터</label>
                  <input id="acct-sys" type="text" value={acctSystem} onChange={(e) => setAcctSystem(e.target.value)} className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="acct-priv" className="block text-[11px] text-slate-500 mb-1">권한 유형</label>
                  <select id="acct-priv" value={acctPrivilege} onChange={(e) => setAcctPrivilege(e.target.value)} className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="일반 SSH 사용자 (sudo 제한)">일반 SSH 사용자 (sudo 제한)</option>
                    <option value="임시 sudo 권한 (감사 로그 기록)">임시 sudo 권한 (감사 로그 기록)</option>
                    <option value="DB Read-Only 계정">DB Read-Only 계정</option>
                    <option value="Kubernetes Namespace Edit">Kubernetes Namespace Edit</option>
                  </select>
                </div>
              </div>
              <div className="w-44">
                <label htmlFor="acct-days" className="block text-[11px] text-slate-500 mb-1">계정 유효 기간</label>
                <select id="acct-days" value={acctDays} onChange={(e) => setAcctDays(Number(e.target.value))} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                  <option value={7}>7일 (자동 만료)</option>
                  <option value={30}>30일 (자동 만료)</option>
                  <option value={90}>90일 (분기 검토)</option>
                </select>
              </div>
            </div>
          )}

          {normalizedType === 'data_restore' && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                데이터 복원 대상 (portal.backup:read · /restore-*)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="inline-restore-id" className="block text-[11px] text-slate-500 mb-1">백업 스냅샷 ID</label>
                  <input id="inline-restore-id" type="text" value={restoreBackupId} onChange={(e) => setRestoreBackupId(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="inline-restore-path" className="block text-[11px] text-slate-500 mb-1">복원 대상 경로</label>
                  <input id="inline-restore-path" type="text" value={restorePath} onChange={(e) => setRestorePath(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="inline-restore-policy" className="block text-[11px] text-slate-500 mb-1">복원 방식</label>
                  <select id="inline-restore-policy" value={restorePolicy} onChange={(e) => setRestorePolicy(e.target.value as 'new_path' | 'overwrite')} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="new_path">신규 경로 복원 (권장)</option>
                    <option value="overwrite">기존 경로 덮어쓰기</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {normalizedType === 'incident_response' && (
            <div className="rounded-lg border p-4 bg-rose-50/50 border-rose-200/80 dark:bg-rose-500/[0.06] dark:border-rose-500/20 space-y-3">
              <div className="font-semibold text-rose-800 dark:text-rose-300">
                장애 대응 긴급도 및 영향 범위
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="inc-sev" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">장애 등급</label>
                  <select id="inc-sev" value={incidentSeverity} onChange={(e) => setIncidentSeverity(e.target.value as 'P1' | 'P2' | 'P3')} className="w-full h-8 px-2 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="P1">P1 긴급 (서비스 중단)</option>
                    <option value="P2">P2 높음 (성능 저하)</option>
                    <option value="P3">P3 보통 (부분 이상)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inc-svc" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">영향 서비스 / 호스트</label>
                  <input id="inc-svc" type="text" value={incidentService} onChange={(e) => setIncidentService(e.target.value)} className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
                <div>
                  <label htmlFor="inc-time" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">최초 인지 시각</label>
                  <input id="inc-time" type="text" value={incidentStartedAt} onChange={(e) => setIncidentStartedAt(e.target.value)} className="w-full h-8 px-2.5 rounded-md border font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
              </div>
            </div>
          )}

          {(normalizedType === 'manual_task' || normalizedType === 'general_operation') && (
            <div className="rounded-lg border p-4 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                {normalizedType === 'manual_task' ? '수동 작업 분류 및 희망 작업 창' : '일반 운영 지원 항목 및 일정'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="gen-cat" className="block text-[11px] text-slate-500 mb-1">작업 세부 유형</label>
                  <select id="gen-cat" value={genOpCategory} onChange={(e) => setGenOpCategory(e.target.value)} className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15">
                    <option value="설정 변경 · 모니터링 튜닝">설정 변경 · 모니터링 튜닝</option>
                    <option value="보안 패치 · 커널 업데이트">보안 패치 · 커널 업데이트</option>
                    <option value="스냅샷 초기화 · 환경 정리">스냅샷 초기화 · 환경 정리</option>
                    <option value="로그 추출 · 감사 증적 지원">로그 추출 · 감사 증적 지원</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="gen-win" className="block text-[11px] text-slate-500 mb-1">희망 작업 시간대</label>
                  <input id="gen-win" type="text" value={genOpWindow} onChange={(e) => setGenOpWindow(e.target.value)} className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15" />
                </div>
              </div>
            </div>
          )}

          {/* Attachments */}
          <div className="space-y-1.5">
            <label className="block font-medium text-slate-700 dark:text-slate-300">
              첨부 파일 (/api/workflow/attachments · 최대 20MB)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={attachmentInput}
                onChange={(e) => setAttachmentInput(e.target.value)}
                placeholder="첨부 파일명 입력 (예: change-plan.pdf)"
                className="flex-1 h-8 px-2.5 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <button
                type="button"
                onClick={handleAddAttachment}
                className="inline-flex items-center gap-1 px-3 h-8 rounded-lg border font-medium border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>첨부 추가</span>
              </button>
            </div>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {attachments.map((att) => (
                  <span
                    key={att.id}
                    className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 rounded"
                  >
                    <Paperclip className="w-3 h-3 text-slate-400" />
                    <span className="font-mono">{att.name}</span>
                    <span className="text-slate-400">({att.sizeKb} KB)</span>
                    <button
                      type="button"
                      onClick={() => setAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                      aria-label={`${att.name} 제거`}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Detailed Description */}
          <div>
            <label
              htmlFor="inline-req-detail"
              className="block font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              상세 사유 및 요청 사항
            </label>
            <textarea
              id="inline-req-detail"
              rows={4}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="운영 담당자와 부서 승인자가 참고할 업무 목적, 일정, 네트워크·보안 요구 사항을 작성하세요."
              className="w-full p-3 rounded-lg border bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100 resize-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {error}
            </p>
          )}

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleSaveDraftClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06]"
            >
              <Save className="w-3.5 h-3.5" />
              <span>임시 저장</span>
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              <span>신청 제출</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Right 4 Cols: Contextual Approval Preview & Guidelines */}
        <div className="xl:col-span-4 space-y-4 text-xs">
          <div className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-2.5">
            <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              결재 · 실행 경로 미리보기
            </div>
            <ol className="space-y-2 text-slate-600 dark:text-slate-300">
              <li className="flex items-start justify-between gap-2">
                <span className="text-slate-400">1. 신청자</span>
                <span className="font-medium text-right text-slate-800 dark:text-slate-100">
                  {currentUser.username} ({department})
                </span>
              </li>
              <li className="flex items-start justify-between gap-2">
                <span className="text-slate-400">2. 부서 승인</span>
                <span className="font-medium text-right text-blue-700 dark:text-blue-400">
                  {approvalPreview.approvers}
                </span>
              </li>
              <li className="flex items-start justify-between gap-2">
                <span className="text-slate-400">3. 운영 접수</span>
                <span className="text-right text-slate-700 dark:text-slate-300">
                  운영자 → Aramid 실행 위임자
                </span>
              </li>
            </ol>
            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-400 leading-relaxed">
              {approvalPreview.fallbackAdmin
                ? '선택한 부서 경로에 승인자가 없어 관리자 대체 승인이 적용됩니다.'
                : `${approvalPreview.path} 기준 최근접 활성 승인자가 승인하며 본인 승인은 차단됩니다.`}
            </div>
          </div>

          <div className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-2">
            <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              처리 기준 안내
            </div>
            <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
              <div>• 예상 처리 기준: <strong>{option.slaHint ?? '표준 SLA 적용'}</strong></div>
              <div>• 미승인 자동 만료: <strong>{peerState.requestExpiryDays}일</strong></div>
              <div>• 실행 위임자: <span className="font-mono text-[11px]">{peerState.executionDelegate}</span></div>
            </div>
          </div>

          <div className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-2.5">
            <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-slate-500" />
              동일 유형 최근 요청
            </div>
            {matchingRecent.length === 0 ? (
              <p className="text-[11.5px] text-slate-400">
                아직 이 유형으로 등록된 요청이 없습니다.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {matchingRecent.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onOpenRequestDetail(r.id)}
                    className="w-full py-2 text-left hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">#{r.id}</span>
                      <span className="text-[11px] text-slate-400">{getRequestStatusLabel(r.status, lang)}</span>
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200 truncate mt-0.5">
                      {r.title}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
