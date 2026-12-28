import React, { useState } from 'react';
import {
  KeyRound,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  MonitorOff,
  SlidersHorizontal,
  Layers,
  Network,
  BellOff,
  BellRing,
  Users,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  getPeerStatusLabel,
  type PortalPeerState,
} from '../utils/userPortalState';
import { ARAMID_SYNCED_CATALOG } from '../data/userPortalData';

/* ==================== 1. Admin Portal -> Portal Module (4 Sub-Tabs) ==================== */
interface PortalServiceReq {
  id: string;
  workflowId: string;
  title: string;
  requester: string;
  target: string;
  scope: string;
  status: 'awaiting_exec_approval' | 'approved' | 'executed' | 'rejected';
  requestedAt: string;
}

const INITIAL_EXEC_REQUESTS: PortalServiceReq[] = [
  {
    id: 'psr-20261123-051',
    workflowId: '2026110045',
    title: 'demo-119 로그 수집기 방화벽 허용 (TCP 3100)',
    requester: 'dev.han · 클라우드개발팀',
    target: 'network.security_group · zone-internal-lta3',
    scope: 'portal.security:manage',
    status: 'awaiting_exec_approval',
    requestedAt: '2026. 11. 23. 09:42',
  },
  {
    id: 'psr-20261123-049',
    workflowId: '2026110039',
    title: 'gitlab-ce 메모리 16GB → 24GB 증설',
    requester: 'dev.han · 클라우드개발팀',
    target: 'Proxmox VE · klic-dj-lta3 (qemu/107)',
    scope: 'portal.resource:power',
    status: 'awaiting_exec_approval',
    requestedAt: '2026. 11. 23. 08:15',
  },
  {
    id: 'psr-20261118-042',
    workflowId: '2026110042',
    title: 'demo-115 모니터링 대상 추가',
    requester: 'admin · 플랫폼운영팀',
    target: 'Prometheus · klic-dj-lta3',
    scope: 'portal.monitor:read',
    status: 'executed',
    requestedAt: '2026. 11. 18. 04:57',
  },
];

export function AdminPortalControlPanel({
  peerState,
  onIssuePairingCode,
  onUpdatePeerState,
  onFeedback,
}: {
  peerState: PortalPeerState;
  onIssuePairingCode: () => void;
  onUpdatePeerState?: React.Dispatch<React.SetStateAction<PortalPeerState>>;
  onFeedback: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<'peer' | 'customer' | 'catalog' | 'approvals'>('peer');
  const [brandInput, setBrandInput] = useState(peerState.siteBrandName);
  const [delegateInput, setDelegateInput] = useState(peerState.executionDelegate);
  const [expiryDays, setExpiryDays] = useState(14);
  const [maxVcpu, setMaxVcpu] = useState(64);
  const [maxMemGb, setMaxMemGb] = useState(256);
  const [maxVmCount, setMaxVmCount] = useState(20);
  const [publishedCatalog, setPublishedCatalog] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ARAMID_SYNCED_CATALOG.map((c) => [c.id, true]))
  );
  const [execRequests, setExecRequests] = useState<PortalServiceReq[]>(INITIAL_EXEC_REQUESTS);

  const pendingExecCount = execRequests.filter((r) => r.status === 'awaiting_exec_approval').length;

  function handleSaveCustomerConfig(e: React.FormEvent) {
    e.preventDefault();
    onUpdatePeerState?.((prev) => ({
      ...prev,
      siteBrandName: brandInput.trim() || prev.siteBrandName,
      executionDelegate: delegateInput.trim() || prev.executionDelegate,
    }));
    onFeedback(
      `고객사 설정 저장 완료 — 위임자(${delegateInput}), 한도(${maxVcpu} vCPU / ${maxMemGb}GB / ${maxVmCount} VM), 만료 ${expiryDays}일`
    );
  }

  function handleExecDecision(id: string, nextStatus: 'executed' | 'rejected') {
    setExecRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    );
    onFeedback(
      nextStatus === 'executed'
        ? `서비스 요청(${id}) Aramid 실행 위임 승인 및 프로비저닝 완료`
        : `서비스 요청(${id}) Aramid 실행 거부 처리 완료`
    );
  }

  return (
    <section className="rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.08] overflow-hidden">
      {/* Sub-tab Strip */}
      <div className="px-4 pt-3 border-b border-slate-200/80 dark:border-white/[0.07] flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'peer' as const, label: '연결 사이트 (Peer)' },
          { id: 'customer' as const, label: '고객사 설정 · 한도 · 위임자' },
          { id: 'catalog' as const, label: '카탈로그 배포' },
          {
            id: 'approvals' as const,
            label: `서비스 요청 실행 승인${pendingExecCount > 0 ? ` (${pendingExecCount})` : ''}`,
          },
        ].map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                active
                  ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-4 text-xs">
        {subTab === 'peer' && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>연결 사이트 Peer 관리 ({peerState.siteBrandName})</span>
                <span className="font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  · {getPeerStatusLabel(peerState.status)}
                </span>
              </div>
              <div className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                Host: {peerState.canonicalHost} · Ed25519 Gen #{peerState.tokenGeneration} · 실행 위임자:{' '}
                {peerState.executionDelegate}
              </div>
              {peerState.issuedPairingCode && (
                <div className="pt-1 font-mono text-[12px] text-sky-700 dark:text-sky-300">
                  발급된 일회용 연결 코드 (10분 유효): <strong>{peerState.issuedPairingCode}</strong>
                  <span className="ml-2 text-[11px] text-slate-400">
                    → 사용자 포탈 ‘관리 → Aramid 연결’에서 Redeem 가능
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                onIssuePairingCode();
                onFeedback(
                  '10분 유효 일회용 연결 코드가 발급되었습니다. 사용자 포탈 ‘관리 → Aramid 연결’에서 Redeem 하세요.'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>일회용 연결 코드 발급 (10분)</span>
            </button>
          </div>
        )}

        {subTab === 'customer' && (
          <form onSubmit={handleSaveCustomerConfig} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-500">고객사 포탈 브랜드명</span>
                <input
                  type="text"
                  value={brandInput}
                  onChange={(e) => setBrandInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-500">
                  Aramid 실행 위임자 (portal:manage + inventory.vms)
                </span>
                <select
                  value={delegateInput}
                  onChange={(e) => setDelegateInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10"
                >
                  <option value="platform_admin (portal:manage + inventory.vms)">
                    platform_admin (portal:manage + inventory.vms)
                  </option>
                  <option value="ops_executor (admin · full)">ops_executor (admin · full)</option>
                  <option value="sec_delegate (portal:manage + security)">
                    sec_delegate (portal:manage + security)
                  </option>
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-500">미승인 요청 자동 만료 (일)</span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={expiryDays}
                  onChange={(e) => setExpiryDays(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-500">고객사 최대 vCPU 한도</span>
                <input
                  type="number"
                  min={4}
                  value={maxVcpu}
                  onChange={(e) => setMaxVcpu(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10 font-mono"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-500">최대 메모리 한도 (GB)</span>
                <input
                  type="number"
                  min={8}
                  value={maxMemGb}
                  onChange={(e) => setMaxMemGb(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10 font-mono"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[11px] font-semibold text-slate-500">최대 VM 수량 한도</span>
                <input
                  type="number"
                  min={1}
                  value={maxVmCount}
                  onChange={(e) => setMaxVmCount(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10 font-mono"
                />
              </label>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 text-white"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>고객사 설정 · 한도 동기화 저장</span>
              </button>
            </div>
          </form>
        )}

        {subTab === 'catalog' && (
          <div className="space-y-2.5">
            <div className="text-slate-500 dark:text-slate-400">
              Aramid에서 게시 승인한 카탈로그 항목만 고객사 사용자 포탈 ‘카탈로그’에 노출됩니다.
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {ARAMID_SYNCED_CATALOG.map((item) => {
                const active = !!publishedCatalog[item.id];
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        {item.vcpu} vCPU · {item.memoryGb}GB · {item.diskGb}GB · {item.os}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPublishedCatalog((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                        onFeedback(
                          `카탈로그 ‘${item.name}’ ${active ? '게시 중지' : '고객사 포탈 게시'} 반영 완료`
                        );
                      }}
                      className={`px-2.5 py-1 rounded-md font-semibold text-[11px] whitespace-nowrap ${
                        active
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'
                      }`}
                    >
                      {active ? '게시 중' : '비공개'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {subTab === 'approvals' && (
          <div className="space-y-2.5">
            <div className="text-slate-500 dark:text-slate-400">
              포털 사이트에서 부서 승인·접수 후 Aramid로 전달된 <span className="font-mono">portal_service_requests</span> 실행 대기 목록입니다.
            </div>
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border rounded-lg border-slate-200/80 dark:border-white/[0.08]">
              {execRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
                        {req.id}
                      </span>
                      <span>{req.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      WF #{req.workflowId} · {req.requester} · {req.target} · scope:{req.scope}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {req.status === 'awaiting_exec_approval' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleExecDecision(req.id, 'executed')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>실행 승인</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExecDecision(req.id, 'rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold border border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>거부</span>
                        </button>
                      </>
                    ) : (
                      <span
                        className={`text-[11px] font-semibold ${
                          req.status === 'executed'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {req.status === 'executed' ? '실행 완료' : '실행 거부됨'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ==================== 2. Admin Security -> SecretRef & Key Rotation Panel ==================== */
interface SecretCredentialItem {
  uid: string;
  name: string;
  provider: string;
  keyVersion: string;
  boundCount: number;
  expiresInDays: number;
  lastVerified: string;
  status: 'valid' | 'expiring';
}

const INITIAL_SECRETS: SecretCredentialItem[] = [
  {
    uid: 'sec-pve-token-01',
    name: 'Proxmox VE API Token (root@pam!aramid)',
    provider: 'PROXMOX · klic-dj-lta3',
    keyVersion: 'v2:k2026-prod',
    boundCount: 3,
    expiresInDays: 12,
    lastVerified: '2026. 11. 23. 09:00',
    status: 'expiring',
  },
  {
    uid: 'sec-vc-ops-02',
    name: 'vCenter Service Credential (svc-aramid)',
    provider: 'VMware vCenter · 192.168.1.5',
    keyVersion: 'v2:k2026-prod',
    boundCount: 2,
    expiresInDays: 58,
    lastVerified: '2026. 11. 23. 08:45',
    status: 'valid',
  },
  {
    uid: 'sec-k8s-kube-03',
    name: 'Kubernetes / K3s KubeConfig Bundle',
    provider: 'dev-klic-cloud · branch-edge-01',
    keyVersion: 'v2:k2026-prod',
    boundCount: 2,
    expiresInDays: 184,
    lastVerified: '2026. 11. 23. 09:10',
    status: 'valid',
  },
  {
    uid: 'sec-cloud-finops-04',
    name: 'Aliyun / Tencent 통합 SecretRef (Inventory+Billing)',
    provider: 'Aliyun · Tencent Cloud',
    keyVersion: 'v2:k2026-prod',
    boundCount: 2,
    expiresInDays: 7,
    lastVerified: '2026. 11. 22. 22:15',
    status: 'expiring',
  },
];

export function AdminSecurityCredentialsPanel({
  onFeedback,
}: {
  onFeedback: (msg: string) => void;
}) {
  const [secrets, setSecrets] = useState<SecretCredentialItem[]>(INITIAL_SECRETS);

  function rotateSecret(uid: string) {
    setSecrets((prev) =>
      prev.map((s) =>
        s.uid === uid
          ? {
              ...s,
              keyVersion: 'v2:k2026-prod-r2',
              expiresInDays: 90,
              lastVerified: '방금 전 (로테이션 완료)',
              status: 'valid',
            }
          : s
      )
    );
    onFeedback(`SecretRef(${uid}) 키 봉투 재암호화(v2:k2026-prod-r2) 및 바인딩 검증 완료`);
  }

  return (
    <section className="rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.08] overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>자격증명 · SecretRef 수명주기 및 키 로테이션 (§4.1)</span>
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            프로바이더별 암호화 봉투(<span className="font-mono">v2:&lt;key_id&gt;</span>) 만료일 추적 및 무중단 키 교체
          </p>
        </div>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
        {secrets.map((sec) => (
          <div key={sec.uid} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{sec.name}</span>
                <span className="font-mono text-[10.5px] text-slate-500">{sec.keyVersion}</span>
                {sec.status === 'expiring' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="w-3 h-3" />
                    D-{sec.expiresInDays} 만료 임박
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                영향 프로바이더: {sec.provider} (바인딩 {sec.boundCount}건) · 최근 검증: {sec.lastVerified}
              </div>
            </div>
            <button
              type="button"
              onClick={() => rotateSecret(sec.uid)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/[0.06] shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>키 로테이션 · 검증</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==================== 3. Admin Settings -> RBAC & Active Console Sessions ==================== */
interface ActiveConsoleSession {
  id: string;
  vmName: string;
  protocol: string;
  user: string;
  clientIp: string;
  startedAt: string;
  leaseLock: string;
}

const INITIAL_CONSOLE_SESSIONS: ActiveConsoleSession[] = [
  {
    id: 'cs-9041',
    vmName: 'win10-x64 (qemu/102)',
    protocol: 'noVNC / VMRC',
    user: 'admin (root@pam)',
    clientIp: '10.10.20.44',
    startedAt: '2026. 11. 23. 09:12',
    leaseLock: 'Single-Session Lock (409)',
  },
  {
    id: 'cs-9042',
    vmName: 'gpu-a4000 (qemu/104)',
    protocol: 'SPICE / VMRC',
    user: 'ops.kim',
    clientIp: '10.10.21.18',
    startedAt: '2026. 11. 23. 08:54',
    leaseLock: 'Single-Session Lock (409)',
  },
];

interface AdminRbacAccount {
  id: string;
  account: string;
  group: string;
  portalManage: boolean;
  inventoryVms: boolean;
  secretRotate: boolean;
}

const INITIAL_RBAC_ACCOUNTS: AdminRbacAccount[] = [
  { id: 'adm-1', account: 'platform_admin', group: 'Platform Admins', portalManage: true, inventoryVms: true, secretRotate: true },
  { id: 'adm-2', account: 'ops.kim', group: 'Operators', portalManage: false, inventoryVms: true, secretRotate: false },
  { id: 'adm-3', account: 'sec.lee', group: 'Security Auditors', portalManage: false, inventoryVms: false, secretRotate: true },
];

export function AdminSettingsGovernancePanel({
  onFeedback,
}: {
  onFeedback: (msg: string) => void;
}) {
  const [tab, setTab] = useState<'rbac' | 'sessions'>('sessions');
  const [sessions, setSessions] = useState<ActiveConsoleSession[]>(INITIAL_CONSOLE_SESSIONS);
  const [accounts, setAccounts] = useState<AdminRbacAccount[]>(INITIAL_RBAC_ACCOUNTS);

  function forceCloseSession(s: ActiveConsoleSession) {
    setSessions((prev) => prev.filter((item) => item.id !== s.id));
    onFeedback(`콘솔 세션(${s.vmName} · ${s.user}) 강제 종료 및 리소스 단일 세션 락(409) 해제 완료`);
  }

  function togglePerm(id: string, key: 'portalManage' | 'inventoryVms' | 'secretRotate') {
    setAccounts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [key]: !a[key] } : a))
    );
    onFeedback('관리자 RBAC 권한 매트릭스가 즉시 반영되었습니다.');
  }

  return (
    <section className="rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.08] overflow-hidden">
      <div className="px-4 pt-3 border-b border-slate-200/80 dark:border-white/[0.07] flex items-center gap-1">
        <button
          type="button"
          onClick={() => setTab('sessions')}
          className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
            tab === 'sessions'
              ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          활성 콘솔 세션 · 락 회수 ({sessions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('rbac')}
          className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
            tab === 'rbac'
              ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400'
          }`}
        >
          관리자 계정 · RBAC 매트릭스
        </button>
      </div>

      <div className="p-4 text-xs">
        {tab === 'sessions' ? (
          sessions.length === 0 ? (
            <div className="py-6 text-center text-slate-500">
              현재 점유 중인 활성 VMRC/noVNC 콘솔 세션이 없습니다.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border rounded-lg border-slate-200/80 dark:border-white/[0.08]">
              {sessions.map((s) => (
                <div key={s.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{s.vmName}</span>
                      <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
                        {s.protocol}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      점유자: {s.user} ({s.clientIp}) · 시작: {s.startedAt} · {s.leaseLock}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => forceCloseSession(s)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                  >
                    <MonitorOff className="w-3.5 h-3.5" />
                    <span>세션 강제 종료</span>
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.07] text-[11px] text-slate-500">
                  <th className="py-2 pr-3 font-medium">관리자 계정</th>
                  <th className="py-2 px-3 font-medium">그룹</th>
                  <th className="py-2 px-3 font-medium">portal:manage</th>
                  <th className="py-2 px-3 font-medium">inventory.vms</th>
                  <th className="py-2 pl-3 font-medium">secret:rotate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {accounts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {a.account}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{a.group}</td>
                    {(['portalManage', 'inventoryVms', 'secretRotate'] as const).map((key) => (
                      <td key={key} className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => togglePerm(a.id, key)}
                          className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold ${
                            a[key]
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-400 dark:bg-white/[0.05] dark:text-slate-500'
                          }`}
                        >
                          {a[key] ? '허용' : '차단'}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

/* ==================== 4. Admin Network / IPAM & Expiring Firewall Rules ==================== */
interface AdminFirewallRule {
  id: string;
  zone: string;
  src: string;
  dstPort: string;
  requester: string;
  expiresAt: string;
  expiringSoon: boolean;
}

const INITIAL_ADMIN_FW_RULES: AdminFirewallRule[] = [
  {
    id: 'fw-401',
    zone: 'zone-internal-lta3',
    src: '10.10.20.0/24',
    dstPort: '10.10.30.14 : TCP 3100 (Loki)',
    requester: 'dev.han (WF #2026110045)',
    expiresAt: '2026. 11. 28 (D-5)',
    expiringSoon: true,
  },
  {
    id: 'fw-402',
    zone: 'zone-vmware-mgmt',
    src: '10.20.5.12/32',
    dstPort: '192.168.1.5 : TCP 443',
    requester: 'ops.kim (긴급 패치)',
    expiresAt: '2026. 11. 25 (D-2)',
    expiringSoon: true,
  },
  {
    id: 'fw-403',
    zone: 'zone-cloudstack-kr',
    src: '10.30.0.0/16',
    dstPort: '10.30.10.5 : TCP 5432',
    requester: 'admin (정규 서비스)',
    expiresAt: '상시 허용',
    expiringSoon: false,
  },
];

export function AdminNetworkIpamPanel({ onFeedback }: { onFeedback: (msg: string) => void }) {
  const [rules, setRules] = useState<AdminFirewallRule[]>(INITIAL_ADMIN_FW_RULES);

  function revokeRule(rule: AdminFirewallRule) {
    setRules((prev) => prev.filter((r) => r.id !== rule.id));
    onFeedback(`임시 방화벽 규칙(${rule.id} · ${rule.dstPort}) 즉시 회수 및 보안그룹 동기화 완료`);
  }

  return (
    <section className="rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.08] p-4 space-y-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
          <Network className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <span>임시 방화벽 · 보안그룹 규칙 회수 ({rules.length}건)</span>
        </h2>
        <span className="text-[11px] text-slate-500">만료 임박 임시 규칙 즉시 회수 가능</span>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border rounded-lg border-slate-200/80 dark:border-white/[0.08]">
        {rules.map((r) => (
          <div key={r.id} className="p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400">{r.id}</span>
                <span className="font-mono">{r.src} → {r.dstPort}</span>
                {r.expiringSoon && (
                  <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    만료 임박 · {r.expiresAt}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500">
                영역: {r.zone} · 신청자: {r.requester} · 만료: {r.expiresAt}
              </div>
            </div>
            <button
              type="button"
              onClick={() => revokeRule(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold border border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>규칙 회수</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==================== 5. Admin Alerts & Silence Panel ==================== */
interface SilenceItem {
  id: string;
  matcher: string;
  reason: string;
  until: string;
}

export function AdminAlertsSilencePanel({ onFeedback }: { onFeedback: (msg: string) => void }) {
  const [silences, setSilences] = useState<SilenceItem[]>([
    {
      id: 'sil-01',
      matcher: 'cluster="klic-dj-lta3", alertname="BackupWindowHighIO"',
      reason: '매일 02:00~04:00 정기 백업 윈도우 침묵',
      until: '매일 04:00 KST',
    },
  ]);
  const [newMatcher, setNewMatcher] = useState('host="devel-pve02"');
  const [newReason, setNewReason] = useState('커널 보안 패치 점검');

  function addSilence(e: React.FormEvent) {
    e.preventDefault();
    if (!newMatcher.trim()) return;
    setSilences((prev) => [
      {
        id: `sil-${Date.now().toString().slice(-3)}`,
        matcher: newMatcher.trim(),
        reason: newReason.trim() || '운영자 수동 침묵',
        until: '2시간 후 자동 해제',
      },
      ...prev,
    ]);
    onFeedback(`알람 침묵(Silence) 규칙 등록 완료: ${newMatcher.trim()}`);
  }

  return (
    <section className="rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.08] p-4 space-y-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
          <BellOff className="w-4 h-4 text-amber-500" />
          <span>알람 침묵(Silence) 윈도우 관리</span>
        </h2>
        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
          <BellRing className="w-3.5 h-3.5" />
          Slack · Email · Webhook 채널 정상
        </span>
      </div>

      <form onSubmit={addSilence} className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          type="text"
          value={newMatcher}
          onChange={(e) => setNewMatcher(e.target.value)}
          placeholder='매처 (예: host="devel-pve02")'
          className="px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10 font-mono"
        />
        <input
          type="text"
          value={newReason}
          onChange={(e) => setNewReason(e.target.value)}
          placeholder="침묵 사유 (정기 점검 등)"
          className="px-3 py-1.5 rounded-lg border bg-slate-50 border-slate-200 dark:bg-[#0e1116] dark:border-white/10"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-sky-600 hover:bg-sky-500 text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>침묵(Silence) 등록</span>
        </button>
      </form>

      <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border rounded-lg border-slate-200/80 dark:border-white/[0.08]">
        {silences.map((s) => (
          <div key={s.id} className="p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono font-semibold text-slate-900 dark:text-white">{s.matcher}</div>
              <div className="text-[11px] text-slate-500">
                {s.reason} · 만료: {s.until}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSilences((prev) => prev.filter((item) => item.id !== s.id));
                onFeedback(`알람 침묵(${s.id})이 즉시 해제되었습니다.`);
              }}
              className="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/[0.06] text-[11px] font-semibold"
            >
              침묵 해제
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
