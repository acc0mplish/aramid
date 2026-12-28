import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArchiveRestore,
  ShieldAlert,
  KeyRound,
  BellRing,
  Package,
  Mail,
  RefreshCw,
  Plus,
  Trash2,
  Clock,
  ArrowRight,
  MonitorPlay,
} from 'lucide-react';
import {
  evaluateDepartmentApproval,
  type PortalAccountUser,
  type PortalDepartment,
  type UserServiceRequest,
} from '../../utils/userPortalState';

/* ==================== 1. 신청 -> 부서 승인함 ==================== */
export function DepartmentApprovalsView({
  requests,
  currentUser,
  departments,
  onApprove,
  onReject,
  onOpenDetail,
}: {
  requests: UserServiceRequest[];
  currentUser: PortalAccountUser;
  departments: PortalDepartment[];
  onApprove: (reqId: string) => void;
  onReject: (reqId: string, reason: string) => void;
  onOpenDetail: (reqId: string) => void;
}) {
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const pendingDept = requests.filter((r) => r.status === 'pending_dept');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
            부서 승인함 (PS-07)
          </h1>
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
            신청자 본인 승인은 차단되며, 신청자 부서 상위 가장 가까운 승인자(경로에 없을 때만 관리자)가 결재합니다.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
          현재 결재자: <strong className="text-slate-900 dark:text-white">{currentUser.displayName}</strong> ({currentUser.departmentName})
        </div>
      </div>

      {pendingDept.length === 0 ? (
        <div className="rounded-xl border p-10 text-center bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07]">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            현재 결재 대기 중인 부서 요청이 없습니다.
          </div>
          <p className="text-xs text-slate-500 mt-1">
            신규 서비스 신청이 제출되면 이 승인함에 즉시 표시됩니다.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingDept.map((req) => {
            const evalResult = evaluateDepartmentApproval(req, currentUser, departments);
            return (
              <div
                key={req.id}
                className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(req.id)}
                        className="font-mono text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        #{req.id}
                      </button>
                      <span className="text-xs font-medium text-slate-500">{req.category}</span>
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                        · 부서 승인 대기
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {req.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      신청자: {req.requester} ({req.department}) · 신청일: {req.requestedAt}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {evalResult.allowed ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onApprove(req.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>부서 승인</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingId(req.id);
                            setRejectReason('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>반려</span>
                        </button>
                      </>
                    ) : (
                      <span className="text-[11.5px] font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-1 rounded-lg">
                        {evalResult.reason}
                      </span>
                    )}
                  </div>
                </div>

                {rejectingId === req.id && (
                  <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="반려 사유를 입력하세요 (필수)"
                      className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg border text-xs bg-slate-50 border-slate-200 dark:bg-[#0c0f15] dark:border-white/10"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!rejectReason.trim()) return;
                        onReject(req.id, rejectReason.trim());
                        setRejectingId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
                    >
                      사유 붙여 반려 확정
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectingId(null)}
                      className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                    >
                      취소
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==================== 2. 자원 -> 백업 · 스냅샷 현황 ==================== */
interface UserBackupPoint {
  id: string;
  vmName: string;
  backupType: string;
  sizeGb: string;
  createdAt: string;
  retention: string;
}

const INITIAL_USER_BACKUPS: UserBackupPoint[] = [
  {
    id: 'pbs-20261123-0200',
    vmName: 'win10-x64',
    backupType: 'PBS 증분 백업 (무중단)',
    sizeGb: '42.8 GB',
    createdAt: '2026. 11. 23. 02:14',
    retention: '14일 보관',
  },
  {
    id: 'snap-20261122-1830',
    vmName: 'ubuntu-2404',
    backupType: 'VM 스냅샷 (패치 직전)',
    sizeGb: '8.4 GB',
    createdAt: '2026. 11. 22. 18:30',
    retention: '7일 보관',
  },
  {
    id: 'pbs-20261121-0200',
    vmName: 'win11',
    backupType: 'PBS 전체 백업',
    sizeGb: '64.1 GB',
    createdAt: '2026. 11. 21. 02:05',
    retention: '30일 보관',
  },
];

export function ResourceBackupsView({
  onJumpToRestore,
  onToast,
}: {
  onJumpToRestore: () => void;
  onToast: (msg: string) => void;
}) {
  const [backups, setBackups] = useState<UserBackupPoint[]>(INITIAL_USER_BACKUPS);

  function createQuickSnapshot() {
    const newItem: UserBackupPoint = {
      id: `snap-${Date.now().toString().slice(-6)}`,
      vmName: 'win10-x64',
      backupType: '수동 스냅샷 (사용자 요청)',
      sizeGb: '6.2 GB',
      createdAt: '방금 전',
      retention: '7일 보관',
    };
    setBackups((prev) => [newItem, ...prev]);
    onToast('win10-x64 수동 스냅샷이 생성되었습니다.');
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
            백업 · 스냅샷 현황 (portal.backup:read)
          </h1>
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
            내 가상머신의 PBS 정기 백업 및 스냅샷 복구 시점을 확인하고 즉시 데이터 복원을 신청할 수 있습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={createQuickSnapshot}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>즉시 스냅샷 생성</span>
        </button>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] overflow-hidden">
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
          {backups.map((b) => (
            <div key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <ArchiveRestore className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>{b.vmName}</span>
                  <span className="font-mono text-[11px] text-slate-400">{b.id}</span>
                </div>
                <div className="text-[11.5px] text-slate-500">
                  {b.backupType} · 크기 {b.sizeGb} · 생성 {b.createdAt} · {b.retention}
                </div>
              </div>
              <button
                type="button"
                onClick={onJumpToRestore}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/[0.06]"
              >
                <span>이 시점으로 복원 요청</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. 자원 -> 내 접속 · 방화벽 권한 ==================== */
interface UserAccessGrant {
  id: string;
  category: '방화벽 규칙' | 'VPN · 점프호스트' | 'VMRC 콘솔';
  target: string;
  detail: string;
  expiresAt: string;
  daysLeft: number;
  extended?: boolean;
}

const INITIAL_USER_GRANTS: UserAccessGrant[] = [
  {
    id: 'grt-fw-101',
    category: '방화벽 규칙',
    target: '10.10.20.0/24 → 10.10.30.14 : TCP 3100',
    detail: '로그 수집기(Loki) 포트 허용 · WF #2026110045',
    expiresAt: '2026. 11. 28',
    daysLeft: 5,
  },
  {
    id: 'grt-vpn-102',
    category: 'VPN · 점프호스트',
    target: 'bastion-lta3.internal (TCP 22)',
    detail: '클라우드개발팀 개발망 SSH 접속 권한',
    expiresAt: '2026. 12. 05',
    daysLeft: 12,
  },
  {
    id: 'grt-vmrc-103',
    category: 'VMRC 콘솔',
    target: 'win10-x64 · ubuntu-2404',
    detail: '소유 가상머신 웹 콘솔 및 전원 제어',
    expiresAt: '상시 허용',
    daysLeft: 999,
  },
];

export function ResourceAccessGrantsView({
  onJumpToNetworkRequest,
  onToast,
}: {
  onJumpToNetworkRequest: () => void;
  onToast: (msg: string) => void;
}) {
  const [grants, setGrants] = useState<UserAccessGrant[]>(INITIAL_USER_GRANTS);

  function requestExtension(grant: UserAccessGrant) {
    setGrants((prev) =>
      prev.map((g) =>
        g.id === grant.id ? { ...g, extended: true, daysLeft: g.daysLeft + 30, expiresAt: '연장 신청 완료 (+30일)' } : g
      )
    );
    onToast(`‘${grant.target}’ 권한 30일 기간 연장 요청이 접수되었습니다.`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
            내 접속 · 방화벽 권한
          </h1>
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
            승인되어 적용 중인 방화벽 포트·VPN·VMRC 권한의 만료일을 추적하고 만료 전 연장 신청합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpToNetworkRequest}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>신규 네트워크 접근 요청</span>
        </button>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
        {grants.map((g) => (
          <div key={g.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="font-semibold text-slate-900 dark:text-white">{g.category}</span>
                <span className="font-mono text-slate-700 dark:text-slate-200">{g.target}</span>
                {g.daysLeft <= 7 && !g.extended && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <Clock className="w-3 h-3" />
                    D-{g.daysLeft} 만료 임박
                  </span>
                )}
              </div>
              <div className="text-[11.5px] text-slate-500">
                {g.detail} · 만료일: <strong className="text-slate-700 dark:text-slate-300">{g.expiresAt}</strong>
              </div>
            </div>
            {g.daysLeft < 900 && (
              <button
                type="button"
                disabled={g.extended}
                onClick={() => requestExtension(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  g.extended
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-500/30 dark:text-blue-300 dark:hover:bg-blue-500/10'
                }`}
              >
                {g.extended ? '연장 신청 완료' : '기간 연장 신청 (+30일)'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 4. 홈 -> SSH 키 · 접속 이력 ==================== */
interface SshKeyItem {
  id: string;
  label: string;
  fingerprint: string;
  addedAt: string;
}

export function AccountSshAndSessionsView({
  username,
  onToast,
}: {
  username: string;
  onToast: (msg: string) => void;
}) {
  const [keys, setKeys] = useState<SshKeyItem[]>([
    {
      id: 'ssh-1',
      label: 'MacBook Pro (Workstation)',
      fingerprint: 'SHA256:9fA2cK8xPq1mV0zL7tR3wY4nB6hD8jE2kU1',
      addedAt: '2026. 10. 14',
    },
  ]);
  const [label, setLabel] = useState('');
  const [pubKey, setPubKey] = useState('');

  function addKey(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim() || !pubKey.trim()) return;
    setKeys((prev) => [
      {
        id: `ssh-${Date.now()}`,
        label: label.trim(),
        fingerprint: `SHA256:${pubKey.trim().slice(0, 26)}...`,
        addedAt: '방금 전',
      },
      ...prev,
    ]);
    setLabel('');
    setPubKey('');
    onToast('SSH 공개키가 등록되었습니다. 신규 가상 서버 생성 시 자동 주입됩니다.');
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
          SSH 키 · 접속 이력
        </h1>
        <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
          {username} 계정의 Cloud-Init SSH 공개키를 관리하고 최근 포탈 로그인 및 VMRC 콘솔 접속 이력을 확인합니다.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>등록된 SSH 공개키 ({keys.length})</span>
          </h2>
          <form onSubmit={addKey} className="space-y-2">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="키 이름 (예: 사내 노트북 Ed25519)"
              className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0c0f15] dark:border-white/10"
            />
            <textarea
              rows={2}
              value={pubKey}
              onChange={(e) => setPubKey(e.target.value)}
              placeholder="ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI..."
              className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0c0f15] dark:border-white/10 font-mono text-[11px]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>SSH 키 추가</span>
            </button>
          </form>

          <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border rounded-lg border-slate-200/80 dark:border-white/[0.08]">
            {keys.map((k) => (
              <div key={k.id} className="p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">{k.label}</div>
                  <div className="text-[11px] text-slate-500 font-mono truncate">{k.fingerprint}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setKeys((prev) => prev.filter((item) => item.id !== k.id));
                    onToast(`SSH 키 ‘${k.label}’가 폐기되었습니다.`);
                  }}
                  aria-label="SSH 키 삭제"
                  className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] space-y-3 text-xs">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <MonitorPlay className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>최근 로그인 · VMRC 접속 이력</span>
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {[
              { time: '2026. 11. 23. 09:12', type: 'VMRC 콘솔 접속', detail: 'win10-x64 · 10.10.20.44', ok: true },
              { time: '2026. 11. 23. 08:50', type: '포털 로그인 (aramid_portal_session)', detail: '10.10.20.44 · SameSite=Strict', ok: true },
              { time: '2026. 11. 22. 17:41', type: 'VMRC 콘솔 접속', detail: 'ubuntu-2404 · 10.10.20.44', ok: true },
              { time: '2026. 11. 21. 19:03', type: '암호 불일치 로그인 시도', detail: '10.10.99.12 · 차단됨', ok: false },
            ].map((row, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{row.type}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {row.time} · {row.detail}
                  </div>
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    row.ok
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {row.ok ? '정상' : '차단'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ==================== 5. 홈 -> 알림 수신 설정 ==================== */
export function AccountNotificationPrefsView({ onToast }: { onToast: (msg: string) => void }) {
  const [prefs, setPrefs] = useState([
    { id: 'approval', label: '부서 승인 대기 · 결재 완료 알림', email: true, inApp: true, messenger: true },
    { id: 'reject', label: '요청 반려 사유 · 운영자 협조 질의', email: true, inApp: true, messenger: true },
    { id: 'expiry', label: '방화벽 · 접속 권한 만료 임박 (D-7 / D-3)', email: true, inApp: true, messenger: false },
    { id: 'maintenance', label: '정기 백업 · 점검 공지', email: false, inApp: true, messenger: false },
  ]);

  function togglePref(id: string, channel: 'email' | 'inApp' | 'messenger') {
    setPrefs((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [channel]: !p[channel] } : p))
    );
    onToast('알림 수신 설정이 저장되었습니다.');
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
          알림 수신 설정
        </h1>
        <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
          워크플로 승인·반려·작업 완료 및 권한 만료 임박 알림을 수신할 채널을 선택합니다.
        </p>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-white/[0.07] text-[11px] text-slate-500 bg-slate-50/70 dark:bg-white/[0.02]">
              <th className="py-2.5 px-4 font-medium">알림 유형</th>
              <th className="py-2.5 px-4 font-medium text-center">포탈 알림함</th>
              <th className="py-2.5 px-4 font-medium text-center">이메일</th>
              <th className="py-2.5 px-4 font-medium text-center">사내 메신저</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {prefs.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-medium text-slate-900 dark:text-white flex items-center gap-2">
                  <BellRing className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  {p.label}
                </td>
                {(['inApp', 'email', 'messenger'] as const).map((ch) => (
                  <td key={ch} className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => togglePref(p.id, ch)}
                      className={`px-2.5 py-1 rounded-md font-semibold text-[11px] ${
                        p[ch]
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                          : 'bg-slate-100 text-slate-400 dark:bg-white/[0.05] dark:text-slate-500'
                      }`}
                    >
                      {p[ch] ? '수신' : '끔'}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== 6. 관리 -> 템플릿 · 패키지 (PS-14 분리) ==================== */
export function AdminTemplatesPackagesView({ onToast }: { onToast: (msg: string) => void }) {
  const [items, setItems] = useState([
    { id: 'tpl-u24', kind: 'VM 템플릿', name: 'Ubuntu 24.04 LTS Cloud-Init Golden', source: 'Proxmox · klic-dj-lta3', active: true },
    { id: 'tpl-w11', kind: 'VM 템플릿', name: 'Windows 11 Enterprise VDI Base', source: 'vCenter · 192.168.1.5', active: true },
    { id: 'pkg-obs', kind: '구성 요소 패키지', name: 'Node Exporter + Promtail 표준 모니터링 에이전트', source: 'Aramid 표준 패키지', active: true },
    { id: 'pkg-sec', kind: '구성 요소 패키지', name: '사내 EDR + 침입탐지 보안 패키지', source: '보안팀 필수 구성', active: true },
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
          템플릿 · 구성 요소 · 패키지 (PS-14)
        </h1>
        <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
          Aramid에서 동기화된 VM 템플릿과 자동 설치 구성 요소·패키지의 노출 상태를 관리합니다.
        </p>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
        {items.map((item) => (
          <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{item.name}</span>
                <span className="text-[11px] font-mono text-slate-400">{item.kind}</span>
              </div>
              <div className="text-[11.5px] text-slate-500 font-mono">
                ID: {item.id} · 출처: {item.source}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setItems((prev) =>
                  prev.map((x) => (x.id === item.id ? { ...x, active: !x.active } : x))
                );
                onToast(`‘${item.name}’ 상태가 ${item.active ? '비활성' : '활성'}으로 변경되었습니다.`);
              }}
              className={`px-3 py-1 rounded-md font-semibold text-[11px] ${
                item.active
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'
              }`}
            >
              {item.active ? '사용 중' : '중지됨'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 7. 관리 -> 메일 발송함 (PS-14 분리) ==================== */
interface MailOutboxItem {
  id: string;
  recipient: string;
  subject: string;
  sentAt: string;
  status: 'sent' | 'failed';
  error?: string;
}

export function AdminMailOutboxView({ onToast }: { onToast: (msg: string) => void }) {
  const [mails, setMails] = useState<MailOutboxItem[]>([
    {
      id: 'mail-901',
      recipient: 'approver.park@customer.internal',
      subject: '[Aramid Portal] 부서 승인 요청 (#2026110045 방화벽 규칙 요청)',
      sentAt: '2026. 11. 23. 09:42:11',
      status: 'sent',
    },
    {
      id: 'mail-900',
      recipient: 'dev.han@customer.internal',
      subject: '[Aramid Portal] 방화벽 권한 만료 D-5 안내 (TCP 3100)',
      sentAt: '2026. 11. 23. 08:00:04',
      status: 'failed',
      error: 'SMTP 421 temporary rate limit',
    },
    {
      id: 'mail-899',
      recipient: 'admin@customer.internal',
      subject: '[Aramid Portal] 작업 완료 안내 (#2026110042 모니터링 대상 추가)',
      sentAt: '2026. 11. 22. 17:15:30',
      status: 'sent',
    },
  ]);

  function retryMail(id: string) {
    setMails((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: 'sent', error: undefined, sentAt: '방금 전 (재전송 완료)' } : m
      )
    );
    onToast(`메일(${id}) 재전송이 완료되었습니다.`);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
          메일 발송함 · Outbox (PS-14)
        </h1>
        <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
          승인 요청·완료·만료 알림 메일의 발송 이력을 확인하고 실패한 메일을 즉시 재전송합니다.
        </p>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#131720] dark:border-white/[0.07] divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
        {mails.map((m) => (
          <div key={m.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="truncate">{m.subject}</span>
              </div>
              <div className="text-[11.5px] text-slate-500 font-mono">
                수신: {m.recipient} · {m.sentAt}
                {m.error && <span className="ml-2 text-rose-500">({m.error})</span>}
              </div>
            </div>
            {m.status === 'failed' ? (
              <button
                type="button"
                onClick={() => retryMail(m.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>재전송</span>
              </button>
            ) : (
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                발송 완료
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
