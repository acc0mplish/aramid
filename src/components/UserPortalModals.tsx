import React, { useState } from 'react';
import {
  X,
  Server,
  CheckCircle2,
  Ban,
  Clock,
  Cpu,
  HardDrive,
  MemoryStick,
  Paperclip,
  Save,
  ShieldAlert,
  RotateCcw,
  Wrench,
  Users,
  FileText,
  Lock,
  UserPlus,
  MailCheck,
} from 'lucide-react';
import {
  ALL_SUBMISSION_REQUEST_OPTIONS,
  type QuickRequestOption,
} from '../data/userPortalData';
import {
  evaluateDepartmentApproval,
  getRequestStatusLabel,
  type PortalAccountUser,
  type PortalDepartment,
  type QuickRequestType,
  type RequestAttachment,
  type RequestDraft,
  type RequestStatus,
  type SpecialRequestMeta,
  type UserServiceRequest,
} from '../utils/userPortalState';
import type { ProviderFamily } from '../utils/portalState';

export const TARGET_PLATFORMS: {
  id: ProviderFamily;
  label: string;
}[] = [
  { id: 'proxmox', label: 'Proxmox VE · klic-dj-lta3' },
  { id: 'vcenter', label: 'VMware vCenter · 192.168.1.5' },
  { id: 'cloudstack', label: 'Apache CloudStack · kr-zone-01' },
  { id: 'kubernetes', label: 'Kubernetes / K3s · dev-klic-cloud' },
  { id: 'aliyun', label: 'Aliyun Cloud · kr-seoul' },
  { id: 'tencent', label: 'Tencent Cloud · ap-seoul' },
];

const ALL_REQUEST_OPTIONS: QuickRequestOption[] = ALL_SUBMISSION_REQUEST_OPTIONS;

interface QuickRequestModalProps {
  initialType: QuickRequestType;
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
  defaultDepartment: string;
  lang: 'ko' | 'en';
  onClose: () => void;
  onSaveDraft?: (draft: Omit<RequestDraft, 'id' | 'savedAt'>) => void;
  onSubmit: (payload: {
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
  }) => void;
}

export function QuickRequestModal({
  initialType,
  initialDraft,
  initialCatalogPreset,
  defaultDepartment,
  lang,
  onClose,
  onSaveDraft,
  onSubmit,
}: QuickRequestModalProps) {
  const [selectedType, setSelectedType] = useState<QuickRequestType>(
    initialDraft?.type ?? initialType
  );
  const currentOption: QuickRequestOption =
    ALL_REQUEST_OPTIONS.find((o) => o.type === selectedType) ?? ALL_REQUEST_OPTIONS[0];

  const [title, setTitle] = useState(
    initialDraft?.title ?? initialCatalogPreset?.title ?? currentOption.defaultTitle
  );
  const [department, setDepartment] = useState(
    initialDraft?.department ?? defaultDepartment
  );
  const [targetPlatform, setTargetPlatform] = useState<ProviderFamily>(
    (initialDraft?.targetPlatform as ProviderFamily) ??
      initialCatalogPreset?.provider ??
      'proxmox'
  );
  const [detail, setDetail] = useState(
    initialDraft?.detail ?? initialCatalogPreset?.detail ?? ''
  );
  const [vmName, setVmName] = useState('app-dev-01');
  const [vmOs, setVmOs] = useState(initialCatalogPreset?.os ?? 'Ubuntu 24.04 LTS');
  const [vcpu, setVcpu] = useState(initialCatalogPreset?.vcpu ?? 4);
  const [memoryGb, setMemoryGb] = useState(initialCatalogPreset?.memoryGb ?? 16);
  const [diskGb, setDiskGb] = useState(initialCatalogPreset?.diskGb ?? 120);

  // PS-09 special request fields
  const [fwCidr, setFwCidr] = useState(
    initialDraft?.specialMeta?.firewallSourceCidr ?? '10.42.8.0/24'
  );
  const [fwPort, setFwPort] = useState(
    initialDraft?.specialMeta?.firewallDestPort ?? '443'
  );
  const [fwProto, setFwProto] = useState<'TCP' | 'UDP' | 'ICMP'>(
    initialDraft?.specialMeta?.firewallProtocol ?? 'TCP'
  );
  const [retireSvc, setRetireSvc] = useState(
    initialDraft?.specialMeta?.retirementServiceName ?? 'legacy-api-v1'
  );
  const [restoreBackupId, setRestoreBackupId] = useState(
    initialDraft?.specialMeta?.restoreBackupId ?? 'pbs-20261122-0200-inc'
  );
  const [restorePath, setRestorePath] = useState(
    initialDraft?.specialMeta?.restoreTargetPath ?? '/var/lib/app-data'
  );

  // PS-04 attachments
  const [attachments, setAttachments] = useState<RequestAttachment[]>(
    initialDraft?.attachments ?? []
  );
  const [attachmentInput, setAttachmentInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSelectType(nextType: QuickRequestType) {
    setSelectedType(nextType);
    const opt = ALL_REQUEST_OPTIONS.find((o) => o.type === nextType);
    if (opt) setTitle(opt.defaultTitle);
    setError(null);
  }

  function handleAddAttachment() {
    const clean = attachmentInput.trim() || `request-spec-${attachments.length + 1}.pdf`;
    setAttachments((prev) => [
      ...prev,
      { id: `att-${Date.now()}`, name: clean, sizeKb: 184 + prev.length * 42 },
    ]);
    setAttachmentInput('');
  }

  function buildSpecialMeta(): SpecialRequestMeta | undefined {
    if (selectedType === 'firewall_rule' || selectedType === 'network_access') {
      return {
        firewallSourceCidr: fwCidr.trim() || '10.42.0.0/24',
        firewallDestPort: fwPort.trim() || '443',
        firewallProtocol: fwProto,
        firewallAction: 'ALLOW',
      };
    }
    if (selectedType === 'service_retirement') {
      return {
        retirementServiceName: retireSvc.trim() || 'legacy-service',
        retirementCleanupState: 'pending',
      };
    }
    if (selectedType === 'data_restore') {
      return {
        restoreBackupId: restoreBackupId.trim() || 'pbs-latest',
        restoreTargetPath: restorePath.trim() || '/var/lib/data',
      };
    }
    return undefined;
  }

  function handleSaveAsDraft() {
    if (!onSaveDraft) return;
    onSaveDraft({
      type: selectedType,
      title: title.trim() || `${currentOption.labelKo} 임시 저장`,
      department: department.trim() || defaultDepartment,
      targetPlatform,
      detail: detail.trim(),
      attachments,
      specialMeta: buildSpecialMeta(),
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError(lang === 'ko' ? '신청 제목을 입력해 주세요.' : 'Please enter a request title.');
      return;
    }
    if (selectedType === 'vm_create' && !vmName.trim()) {
      setError(lang === 'ko' ? '가상 서버 호스트명을 입력해 주세요.' : 'Please enter a VM hostname.');
      return;
    }

    const platformObj =
      TARGET_PLATFORMS.find((p) => p.id === targetPlatform) ?? TARGET_PLATFORMS[0];
    const specialMeta = buildSpecialMeta();

    onSubmit({
      type: selectedType,
      title: title.trim(),
      department: department.trim() || defaultDepartment,
      targetPlatform,
      targetPlatformLabel: platformObj.label,
      attachments,
      specialMeta,
      detail:
        detail.trim() ||
        (selectedType === 'vm_create'
          ? `[${platformObj.label}] ${vmName.trim()} (${vmOs}, ${vcpu} vCPU / ${memoryGb} GB RAM / ${diskGb} GB NVMe)`
          : selectedType === 'firewall_rule' || selectedType === 'network_access'
          ? `[네트워크 접근] ${fwCidr} → ${fwProto}/${fwPort} ALLOW 요청`
          : selectedType === 'service_retirement'
          ? `[서비스 중단·정리] ${retireSvc} 서비스 종료 및 연관 자원 일괄 회수 요청`
          : selectedType === 'data_restore'
          ? `[데이터 복원] 백업 ID ${restoreBackupId} → ${restorePath} 시점 복원 요청`
          : `[${platformObj.label}] ${currentOption.categoryKo} 표준 절차에 따라 처리 요청`),
      vmSpec:
        selectedType === 'vm_create'
          ? {
              name: vmName.trim(),
              os: vmOs,
              vcpu,
              memoryGb,
              diskGb,
            }
          : undefined,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-request-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border shadow-2xl bg-white border-slate-200/90 text-slate-900 dark:bg-[#14171d] dark:border-white/10 dark:text-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 id="quick-request-modal-title" className="text-[15px] font-semibold">
              {lang === 'ko' ? '워크플로 요청 작성 (PS-04)' : 'New Workflow Request'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'ko'
                ? '부서 승인 → 운영자 접수 → Aramid 서비스 요청(portal_service_requests) 실행 순으로 처리됩니다.'
                : 'Processed via Dept Approval → Operator Intake → Aramid Service Request.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-white/[0.07]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto no-scrollbar">
          {/* Request Type Selector (Standard + Special PS-09) */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              {lang === 'ko' ? '요청 종류 (일반 · 특수 요청)' : 'Request Category'}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_REQUEST_OPTIONS.map((opt) => {
                const active = opt.type === selectedType;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => handleSelectType(opt.type)}
                    className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-600/[0.07] text-blue-700 font-semibold dark:border-blue-400 dark:bg-blue-500/15 dark:text-blue-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate">{lang === 'ko' ? opt.labelKo : opt.labelEn}</span>
                      {opt.isSpecial && (
                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 shrink-0">
                          특수
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title & Department */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="req-title"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {lang === 'ko' ? '신청 제목' : 'Title'}
              </label>
              <input
                id="req-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError(null);
                }}
                placeholder="예: demo-121 신규 API 서버 생성"
                className="w-full h-9 px-3 rounded-lg border text-xs bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100"
              />
            </div>
            <div>
              <label
                htmlFor="req-dept"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
              >
                {lang === 'ko' ? '요청 부서' : 'Department'}
              </label>
              <select
                id="req-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border text-xs bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100"
              >
                <option value="클라우드개발팀">클라우드개발팀</option>
                <option value="플랫폼운영팀">플랫폼운영팀</option>
                <option value="인프라보안팀">인프라보안팀</option>
                <option value="AI인프라팀">AI인프라팀</option>
                <option value="신규TF팀">신규TF팀 (승인자 없음 · 관리자 승인)</option>
              </select>
            </div>
          </div>

          {/* Target Infrastructure Platform Selector */}
          <div>
            <label
              htmlFor="req-platform"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              {lang === 'ko' ? '대상 인프라 프로바이더 (Aramid 실행 대상)' : 'Target Infrastructure Provider'}
            </label>
            <select
              id="req-platform"
              value={targetPlatform}
              onChange={(e) => setTargetPlatform(e.target.value as ProviderFamily)}
              className="w-full h-9 px-3 rounded-lg border text-xs bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100"
            >
              {TARGET_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Virtual Server Spec Section */}
          {selectedType === 'vm_create' && (
            <div className="rounded-lg border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Server className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>{lang === 'ko' ? '가상 서버 사양 구성' : 'Virtual Server Configuration'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="vm-hostname" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    호스트명
                  </label>
                  <input
                    id="vm-hostname"
                    type="text"
                    value={vmName}
                    onChange={(e) => setVmName(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border text-xs font-mono bg-white border-slate-300 text-slate-900 dark:bg-[#14171d] dark:border-white/15 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="vm-os" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    운영체제 이미지
                  </label>
                  <select
                    id="vm-os"
                    value={vmOs}
                    onChange={(e) => setVmOs(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border text-xs bg-white border-slate-300 text-slate-900 dark:bg-[#14171d] dark:border-white/15 dark:text-slate-100"
                  >
                    <option value="Ubuntu 24.04 LTS">Ubuntu 24.04 LTS</option>
                    <option value="Windows 10 x64">Windows 10 x64</option>
                    <option value="Windows 11 24H2">Windows 11 24H2</option>
                    <option value="Rocky Linux 9.4">Rocky Linux 9.4</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="vm-vcpu" className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <Cpu className="w-3 h-3" /> CPU (코어)
                  </label>
                  <select
                    id="vm-vcpu"
                    value={vcpu}
                    onChange={(e) => setVcpu(Number(e.target.value))}
                    className="w-full h-8 px-2 rounded-md border text-xs tabular-nums bg-white border-slate-300 text-slate-900 dark:bg-[#14171d] dark:border-white/15 dark:text-slate-100"
                  >
                    {[2, 4, 8, 16].map((n) => (
                      <option key={n} value={n}>{n} vCPU</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="vm-ram" className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <MemoryStick className="w-3 h-3" /> 메모리 (GB)
                  </label>
                  <select
                    id="vm-ram"
                    value={memoryGb}
                    onChange={(e) => setMemoryGb(Number(e.target.value))}
                    className="w-full h-8 px-2 rounded-md border text-xs tabular-nums bg-white border-slate-300 text-slate-900 dark:bg-[#14171d] dark:border-white/15 dark:text-slate-100"
                  >
                    {[8, 16, 32, 64].map((n) => (
                      <option key={n} value={n}>{n} GB</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="vm-disk" className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <HardDrive className="w-3 h-3" /> 디스크 (GB)
                  </label>
                  <select
                    id="vm-disk"
                    value={diskGb}
                    onChange={(e) => setDiskGb(Number(e.target.value))}
                    className="w-full h-8 px-2 rounded-md border text-xs tabular-nums bg-white border-slate-300 text-slate-900 dark:bg-[#14171d] dark:border-white/15 dark:text-slate-100"
                  >
                    {[80, 120, 256, 512].map((n) => (
                      <option key={n} value={n}>{n} GB</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* PS-09 Special Request Dedicated Fields */}
          {(selectedType === 'firewall_rule' || selectedType === 'network_access') && (
            <div className="rounded-lg border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-2.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                방화벽 규칙 명세 (portal.security:manage)
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="fw-cidr" className="block text-[11px] text-slate-500 mb-1">출발지 CIDR</label>
                  <input
                    id="fw-cidr"
                    type="text"
                    value={fwCidr}
                    onChange={(e) => setFwCidr(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border text-xs font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  />
                </div>
                <div>
                  <label htmlFor="fw-proto" className="block text-[11px] text-slate-500 mb-1">프로토콜</label>
                  <select
                    id="fw-proto"
                    value={fwProto}
                    onChange={(e) => setFwProto(e.target.value as 'TCP' | 'UDP' | 'ICMP')}
                    className="w-full h-8 px-2 rounded-md border text-xs bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  >
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="ICMP">ICMP</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fw-port" className="block text-[11px] text-slate-500 mb-1">대상 포트</label>
                  <input
                    id="fw-port"
                    type="text"
                    value={fwPort}
                    onChange={(e) => setFwPort(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border text-xs font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  />
                </div>
              </div>
            </div>
          )}

          {selectedType === 'service_retirement' && (
            <div className="rounded-lg border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-2">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                서비스 중단·정리 대상 (retirement-*)
              </div>
              <input
                type="text"
                value={retireSvc}
                onChange={(e) => setRetireSvc(e.target.value)}
                aria-label="중단할 서비스명"
                placeholder="예: legacy-billing-v1"
                className="w-full h-8 px-2.5 rounded-md border text-xs font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
              />
            </div>
          )}

          {selectedType === 'data_restore' && (
            <div className="rounded-lg border p-3.5 bg-slate-50/80 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.08] space-y-2.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                데이터 복원 대상 (portal.backup:read · restore-*)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="restore-id" className="block text-[11px] text-slate-500 mb-1">백업 스냅샷 ID</label>
                  <input
                    id="restore-id"
                    type="text"
                    value={restoreBackupId}
                    onChange={(e) => setRestoreBackupId(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border text-xs font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  />
                </div>
                <div>
                  <label htmlFor="restore-path" className="block text-[11px] text-slate-500 mb-1">복원 대상 경로</label>
                  <input
                    id="restore-path"
                    type="text"
                    value={restorePath}
                    onChange={(e) => setRestorePath(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-md border text-xs font-mono bg-white border-slate-300 dark:bg-[#14171d] dark:border-white/15"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Attachments (PS-04 /api/workflow/attachments) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              첨부 파일 (/api/workflow/attachments · 최대 20MB)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={attachmentInput}
                onChange={(e) => setAttachmentInput(e.target.value)}
                placeholder="첨부 파일명 입력 (예: architecture-review.pdf)"
                className="flex-1 h-8 px-2.5 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <button
                type="button"
                onClick={handleAddAttachment}
                className="inline-flex items-center gap-1 px-3 h-8 rounded-lg border text-xs font-medium border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06]"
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

          {/* Detail Note */}
          <div>
            <label
              htmlFor="req-detail"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
            >
              {lang === 'ko' ? '상세 사유 및 요청 사항' : 'Details & Justification'}
            </label>
            <textarea
              id="req-detail"
              rows={3}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={
                lang === 'ko'
                  ? '운영 담당자가 참고할 목적, 일정 또는 네트워크 요구 사항을 입력하세요.'
                  : 'Describe purpose, target schedule, or network requirements.'
              }
              className="w-full p-3 rounded-lg border text-xs bg-white border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500 dark:bg-[#0e1116] dark:border-white/15 dark:text-slate-100 resize-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-white/[0.06]">
            {onSaveDraft ? (
              <button
                type="button"
                onClick={handleSaveAsDraft}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <Save className="w-3.5 h-3.5" />
                <span>임시 저장</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]"
              >
                {lang === 'ko' ? '취소' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
              >
                {lang === 'ko' ? '신청 제출' : 'Submit Request'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface RequestDetailModalProps {
  request: UserServiceRequest;
  currentUser: PortalAccountUser;
  departments: PortalDepartment[];
  lang: 'ko' | 'en';
  onClose: () => void;
  onDepartmentApprove: (requestId: string) => void;
  onDepartmentReject: (requestId: string, reason: string) => void;
  onOperatorAccept: (requestId: string) => void;
  onAddCooperation: (requestId: string, team: string, summary: string) => void;
  onToggleCooperationDone: (requestId: string, coopId: string) => void;
  onAddWorkLog: (requestId: string, summary: string) => void;
  onCompleteRequest: (requestId: string) => void;
  onRetryCleanup: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
  onResubmitRequest: (requestId: string) => void;
}

export function RequestDetailModal({
  request,
  currentUser,
  departments,
  lang,
  onClose,
  onDepartmentApprove,
  onDepartmentReject,
  onOperatorAccept,
  onAddCooperation,
  onToggleCooperationDone,
  onAddWorkLog,
  onCompleteRequest,
  onRetryCleanup,
  onCancelRequest,
  onResubmitRequest,
}: RequestDetailModalProps) {
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [coopTeam, setCoopTeam] = useState('인프라보안팀');
  const [coopSummary, setCoopSummary] = useState('');
  const [workLogInput, setWorkLogInput] = useState('');

  const approvalEval = evaluateDepartmentApproval(request, currentUser, departments);
  const isOperatorOrAdmin = currentUser.roleId === 'operator' || currentUser.roleId === 'admin';
  const isRequester = request.requester === currentUser.username || currentUser.roleId === 'admin';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-detail-title"
    >
      <div className="w-full max-w-2xl rounded-xl border shadow-2xl bg-white border-slate-200/90 text-slate-900 dark:bg-[#14171d] dark:border-white/10 dark:text-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
              #{request.id} · {request.category}
              {request.serviceRequestId ? ` · Aramid ${request.serviceRequestId}` : ''}
            </div>
            <h2 id="request-detail-title" className="text-[15px] font-semibold mt-0.5">
              {request.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-white/[0.07]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs max-h-[80vh] overflow-y-auto no-scrollbar">
          {/* Core Metadata */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-slate-100 dark:border-white/[0.07]">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">현재 상태</dt>
              <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {getRequestStatusLabel(request.status, lang)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">신청자 / 부서</dt>
              <dd className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                {request.requester} · {request.department}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">부서 승인 / 접수자</dt>
              <dd className="font-mono text-[11px] text-slate-700 dark:text-slate-300 mt-0.5">
                {request.approvedBy ?? '-'} / {request.acceptedBy ?? '-'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">신청 일시</dt>
              <dd className="font-mono text-[11px] text-slate-700 dark:text-slate-300 mt-0.5 tabular-nums">
                {request.requestedAt}
              </dd>
            </div>
          </dl>

          {/* Description & Attachments */}
          <div className="space-y-2">
            <div className="text-slate-500 dark:text-slate-400 font-medium">요청 상세 내용</div>
            <p className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 dark:bg-[#0e1116] dark:border-white/[0.07] dark:text-slate-300 leading-relaxed">
              {request.detail}
            </p>
            {request.rejectReason && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-800 dark:bg-rose-500/10 dark:border-rose-500/25 dark:text-rose-300">
                <span className="font-semibold">반려 사유: </span>
                {request.rejectReason}
              </div>
            )}
            {request.attachments && request.attachments.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span>첨부:</span>
                {request.attachments.map((att) => (
                  <span key={att.id} className="inline-flex items-center gap-1 font-mono text-slate-700 dark:text-slate-300">
                    <Paperclip className="w-3 h-3" />
                    {att.name} ({att.sizeKb} KB)
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* PS-09 Special Request Details */}
          {request.specialMeta && (
            <div className="rounded-lg border p-3 bg-slate-50/70 border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.07] space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                요청 처리 파라미터
              </div>
              {request.specialMeta.firewallSourceCidr && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  네트워크 규칙: {request.specialMeta.firewallDirection ? `${request.specialMeta.firewallDirection} ` : ''}
                  {request.specialMeta.firewallSourceCidr} → {request.specialMeta.firewallDestCidr ?? 'Target'} ({request.specialMeta.firewallProtocol}/{request.specialMeta.firewallDestPort} {request.specialMeta.firewallAction}) · /security-*
                </div>
              )}
              {request.specialMeta.retirementServiceName && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                    대상 서비스: {request.specialMeta.retirementServiceName} · 정리 상태:{' '}
                    <strong className={request.specialMeta.retirementCleanupState === 'failed' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>
                      {request.specialMeta.retirementCleanupState === 'failed'
                        ? '정리 실패 (재시도 필요)'
                        : request.specialMeta.retirementCleanupState === 'cleaned'
                        ? '정리 완료'
                        : '대기'}
                    </strong>
                  </span>
                  {request.specialMeta.retirementCleanupState === 'failed' && isOperatorOrAdmin && (
                    <button
                      type="button"
                      onClick={() => onRetryCleanup(request.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-amber-600 hover:bg-amber-500 text-white"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>정리 재시도 (retry-cleanup)</span>
                    </button>
                  )}
                </div>
              )}
              {request.specialMeta.restoreBackupId && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  백업 ID: {request.specialMeta.restoreBackupId} · 경로: {request.specialMeta.restoreTargetPath} · /restore-*
                </div>
              )}
              {request.specialMeta.allocationPool && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  배정 풀: {request.specialMeta.allocationPool} · {request.specialMeta.allocationVcpu} vCPU / {request.specialMeta.allocationMemoryGb} GB RAM / {request.specialMeta.allocationDiskGb} GB
                </div>
              )}
              {request.specialMeta.accountTargetSystem && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  계정 대상: {request.specialMeta.accountTargetSystem} · 권한: {request.specialMeta.accountPrivilege} ({request.specialMeta.accountDurationDays}일)
                </div>
              )}
              {request.specialMeta.incidentSeverity && (
                <div className="font-mono text-[11.5px] text-rose-700 dark:text-rose-300">
                  장애 등급: {request.specialMeta.incidentSeverity} · 영향 서비스: {request.specialMeta.incidentService} · 인지 시각: {request.specialMeta.incidentStartedAt}
                </div>
              )}
              {request.specialMeta.generalOpCategory && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  작업 분류: {request.specialMeta.generalOpCategory} · 희망 창: {request.specialMeta.generalOpWindow}
                </div>
              )}
              {request.specialMeta.accessChannel && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  접속 채널: {request.specialMeta.accessChannel} · 허용 기간: {request.specialMeta.accessDurationDays}일
                </div>
              )}
              {request.specialMeta.serviceEndpoint && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  엔드포인트: {request.specialMeta.serviceEndpoint} · SLO 등급: {request.specialMeta.serviceTier}
                </div>
              )}
              {request.specialMeta.scaleTargetResource && (
                <div className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                  대상 자원: {request.specialMeta.scaleTargetResource}
                  {request.specialMeta.allocationVcpu
                    ? ` → ${request.specialMeta.allocationVcpu} vCPU / ${request.specialMeta.allocationMemoryGb} GB RAM / ${request.specialMeta.allocationDiskGb} GB`
                    : request.specialMeta.deleteBackupBefore !== undefined
                    ? ` · 삭제 전 백업: ${request.specialMeta.deleteBackupBefore ? '예' : '아니오'}`
                    : ''}
                </div>
              )}
            </div>
          )}

          {/* PS-07 Department Approval Panel (Rule Evaluation) */}
          {request.status === 'pending_dept' && (
            <div className="rounded-lg border p-3.5 border-slate-200/90 dark:border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  부서 승인 단계 (PS-07 · department-approve / reject)
                </span>
                <span className="text-[11px] text-slate-500">
                  현재 계정: {currentUser.username} ({currentUser.roleId})
                </span>
              </div>
              <p className={`text-[11.5px] ${approvalEval.allowed ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                {approvalEval.reason}
              </p>

              {approvalEval.allowed && !rejectMode && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onDepartmentApprove(request.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>부서 승인 (접수 대기로 이동)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRejectMode(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>사유 붙여 반려</span>
                  </button>
                </div>
              )}

              {rejectMode && (
                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="반려 사유를 입력하세요 (필수)"
                    className="w-full h-8 px-2.5 rounded-md border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!rejectReason.trim()}
                      onClick={() => {
                        onDepartmentReject(request.id, rejectReason.trim());
                        setRejectMode(false);
                        setRejectReason('');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-40"
                    >
                      반려 확정
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectMode(false)}
                      className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                    >
                      취소
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PS-08 Operator Intake, Cooperation & Work Logs */}
          {(request.status === 'pending_intake' || request.status === 'in_progress') && (
            <div className="rounded-lg border p-3.5 border-slate-200/90 dark:border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-blue-500" />
                  운영자 처리 · 협조 · 작업 일지 (PS-08)
                </span>
                {request.status === 'pending_intake' && isOperatorOrAdmin && (
                  <button
                    type="button"
                    onClick={() => onOperatorAccept(request.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
                  >
                    운영자 접수 (Aramid 실행 연결)
                  </button>
                )}
              </div>

              {request.status === 'in_progress' && (
                <>
                  {/* Cooperation Tasks */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-slate-500 inline-flex items-center gap-1">
                      <Users className="w-3 h-3" /> 협조 작업 (/cooperation)
                    </div>
                    {(request.cooperations ?? []).map((coop) => (
                      <div
                        key={coop.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-white/[0.03]"
                      >
                        <span className="text-slate-700 dark:text-slate-300">
                          <strong>{coop.team}</strong> · {coop.summary}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleCooperationDone(request.id, coop.id)}
                          className={`text-[11px] font-semibold ${
                            coop.status === 'done'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400 hover:underline'
                          }`}
                        >
                          {coop.status === 'done' ? '완료됨' : '완료 표시'}
                        </button>
                      </div>
                    ))}
                    {isOperatorOrAdmin && (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={coopTeam}
                          onChange={(e) => setCoopTeam(e.target.value)}
                          className="w-28 h-8 px-2 rounded-md border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
                        />
                        <input
                          type="text"
                          value={coopSummary}
                          onChange={(e) => setCoopSummary(e.target.value)}
                          placeholder="협조 요청 내용 입력..."
                          className="flex-1 h-8 px-2.5 rounded-md border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
                        />
                        <button
                          type="button"
                          disabled={!coopSummary.trim()}
                          onClick={() => {
                            onAddCooperation(request.id, coopTeam.trim() || '운영팀', coopSummary.trim());
                            setCoopSummary('');
                          }}
                          className="px-2.5 h-8 rounded-md text-xs font-medium border border-slate-300 hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/[0.06] disabled:opacity-40"
                        >
                          협조 추가
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Work Logs */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-medium text-slate-500 inline-flex items-center gap-1">
                      <FileText className="w-3 h-3" /> 작업 일지 (/work-logs)
                    </div>
                    {(request.workLogs ?? []).map((wl) => (
                      <div key={wl.id} className="px-2.5 py-1.5 rounded bg-slate-50 dark:bg-white/[0.03] text-[11.5px]">
                        <span className="font-mono text-slate-400 mr-2">{wl.createdAt}</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200 mr-1.5">{wl.author}</span>
                        <span className="text-slate-600 dark:text-slate-300">{wl.summary}</span>
                      </div>
                    ))}
                    {isOperatorOrAdmin && (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={workLogInput}
                          onChange={(e) => setWorkLogInput(e.target.value)}
                          placeholder="작업 일지 기록 추가..."
                          className="flex-1 h-8 px-2.5 rounded-md border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
                        />
                        <button
                          type="button"
                          disabled={!workLogInput.trim()}
                          onClick={() => {
                            onAddWorkLog(request.id, workLogInput.trim());
                            setWorkLogInput('');
                          }}
                          className="px-2.5 h-8 rounded-md text-xs font-medium border border-slate-300 hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/[0.06] disabled:opacity-40"
                        >
                          일지 기록
                        </button>
                      </div>
                    )}
                  </div>

                  {isOperatorOrAdmin && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onCompleteRequest(request.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>작업 완료 처리 (/complete)</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Footer Controls */}
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-white/[0.06]">
            <div className="flex items-center gap-2">
              {(request.status === 'pending_dept' || request.status === 'pending_intake') && isRequester && (
                <button
                  type="button"
                  onClick={() => onCancelRequest(request.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>요청 취소</span>
                </button>
              )}
              {(request.status === 'rejected' || request.status === 'cancelled') && (
                <button
                  type="button"
                  onClick={() => onResubmitRequest(request.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>내용 보완 후 재제출</span>
                </button>
              )}
              {request.status === 'completed' && (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  처리가 완료된 요청입니다.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== PS-01 AUTH / SIGNUP / INVITE PREVIEW MODAL ==================== */
interface AuthPreviewModalProps {
  canonicalHost: string;
  onClose: () => void;
  onSubmitSignup: (payload: { username: string; displayName: string; email: string; department: string }) => void;
}

export function AuthPreviewModal({
  canonicalHost,
  onClose,
  onSubmitSignup,
}: AuthPreviewModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'invite'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('클라우드개발팀');
  const [inviteToken, setInviteToken] = useState('INV-2026-KLIC-84A2');
  const [feedback, setFeedback] = useState<string | null>(null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-preview-title"
    >
      <div className="w-full max-w-md rounded-xl border shadow-2xl bg-white border-slate-200/90 text-slate-900 dark:bg-[#14171d] dark:border-white/10 dark:text-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 id="auth-preview-title" className="text-[15px] font-semibold">
              포털 계정 인증 · 가입 · 초대 (PS-01)
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
              Host: {canonicalHost} · 쿠키: aramid_portal_session
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.07]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/[0.05]">
            {(
              [
                { id: 'login', label: '포털 로그인', icon: Lock },
                { id: 'signup', label: '가입 신청', icon: UserPlus },
                { id: 'invite', label: '초대 수락', icon: MailCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setFeedback(null);
                  }}
                  className={`py-1.5 px-2 rounded-md inline-flex items-center justify-center gap-1 font-medium transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#232836] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {mode === 'login' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 dark:bg-[#0e1116] dark:border-white/[0.07] space-y-1 text-[11.5px] text-slate-600 dark:text-slate-400">
                <div>• 자체 계정 인증 (/api/auth/login) — Aramid 세션과 완전 분리</div>
                <div>• 쿠키 속성: HttpOnly · SameSite=Strict · 기본 Secure</div>
                <div>• 주소별 로그인 시도 제한 적용 (SSO·MFA 미구현)</div>
              </div>
              <input
                type="text"
                defaultValue="admin"
                aria-label="포털 아이디"
                className="w-full h-9 px-3 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <input
                type="password"
                defaultValue="••••••••••••"
                aria-label="포털 암호"
                className="w-full h-9 px-3 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <button
                type="button"
                onClick={() => setFeedback('자체 세션 쿠키(aramid_portal_session) 검증이 정상 유지 중입니다.')}
                className="w-full py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                세션 상태 확인
              </button>
            </div>
          )}

          {mode === 'signup' && (
            <form
              className="space-y-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!username.trim() || !displayName.trim()) {
                  setFeedback('아이디와 이름을 모두 입력해 주세요.');
                  return;
                }
                onSubmitSignup({
                  username: username.trim(),
                  displayName: displayName.trim(),
                  email: email.trim() || `${username.trim()}@portal.customer.local`,
                  department,
                });
                setFeedback('가입 신청이 접수되어 관리 → 부서·사람 승인 대기열에 등록되었습니다.');
                setUsername('');
                setDisplayName('');
                setEmail('');
              }}
            >
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="신청 아이디 (예: dev.song)"
                className="w-full h-8 px-3 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="이름 (예: 송엔지니어)"
                className="w-full h-8 px-3 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일 (예: song@portal.customer.local)"
                className="w-full h-8 px-3 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              >
                <option value="클라우드개발팀">클라우드개발팀</option>
                <option value="플랫폼운영팀">플랫폼운영팀</option>
                <option value="인프라보안팀">인프라보안팀</option>
                <option value="AI인프라팀">AI인프라팀</option>
              </select>
              <button
                type="submit"
                className="w-full py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                포털 가입 신청 제출 (/api/auth/signup)
              </button>
            </form>
          )}

          {mode === 'invite' && (
            <div className="space-y-2.5">
              <p className="text-slate-500 dark:text-slate-400">
                관리자가 발급한 일회용 초대 코드를 입력해 포털 계정을 활성화합니다.
              </p>
              <input
                type="text"
                value={inviteToken}
                onChange={(e) => setInviteToken(e.target.value)}
                aria-label="초대 토큰"
                className="w-full h-8 px-3 rounded-lg border font-mono text-xs bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
              <button
                type="button"
                onClick={() => setFeedback(`초대 코드(${inviteToken})가 유효합니다. 암호 설정 후 계정이 활성화됩니다.`)}
                className="w-full py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                초대 코드 검증 (/api/auth/invite)
              </button>
            </div>
          )}

          {feedback && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300">
              {feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
