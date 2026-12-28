import React, { useState } from 'react';
import {
  Cloud,
  Server,
  Boxes,
  ShieldCheck,
  Route,
  RefreshCw,
  CheckCircle2,
  Clock,
  KeyRound,
  ArrowRight,
  Search,
  Activity,
  Lock,
} from 'lucide-react';
import type {
  ProviderConnectionItem,
  ProviderFamily,
  PortalTask,
} from '../utils/portalState';

interface ProvidersViewProps {
  providers: ProviderConnectionItem[];
  onValidateProvider: (uid: string) => void;
  onSyncProvider: (uid: string) => void;
  onInspectInInventory: (family: ProviderFamily) => void;
  onOpenRoutes: () => void;
  onRecordTask: (entry: Omit<PortalTask, 'id'>) => void;
}

const PROVIDER_FAMILY_META: Record<
  ProviderFamily,
  { label: string; category: string; accent: string }
> = {
  proxmox: {
    label: 'Proxmox VE',
    category: 'On-Premise Hypervisor',
    accent: 'text-orange-600 dark:text-orange-400',
  },
  vcenter: {
    label: 'VMware vCenter',
    category: 'Enterprise Virtualization',
    accent: 'text-sky-600 dark:text-sky-400',
  },
  cloudstack: {
    label: 'Apache CloudStack',
    category: 'Private IaaS',
    accent: 'text-indigo-600 dark:text-indigo-400',
  },
  kubernetes: {
    label: 'Kubernetes / K3s',
    category: 'Container Orchestration',
    accent: 'text-blue-600 dark:text-blue-400',
  },
  aliyun: {
    label: 'Aliyun Cloud',
    category: 'Public Cloud · FinOps',
    accent: 'text-amber-600 dark:text-amber-400',
  },
  tencent: {
    label: 'Tencent Cloud',
    category: 'Public Cloud · FinOps',
    accent: 'text-cyan-600 dark:text-cyan-400',
  },
  openstack: {
    label: 'OpenStack',
    category: 'Milestone 3 Reserved',
    accent: 'text-slate-500 dark:text-slate-400',
  },
};

export function ProvidersView({
  providers,
  onValidateProvider,
  onSyncProvider,
  onInspectInInventory,
  onOpenRoutes,
}: ProvidersViewProps) {
  const [familyFilter, setFamilyFilter] = useState<'all' | 'active' | 'public' | 'reserved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUid, setSelectedUid] = useState<string>(providers[0]?.uid ?? 'conn-pve-lta3');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const activeCount = providers.filter((p) => p.status === 'healthy').length;
  const totalResources = providers.reduce((sum, p) => sum + p.resourceCount, 0);
  const totalContexts = providers.reduce((sum, p) => sum + p.contextCount, 0);

  const visibleProviders = providers.filter((p) => {
    if (familyFilter === 'active' && p.status !== 'healthy') return false;
    if (familyFilter === 'public' && p.providerType !== 'aliyun' && p.providerType !== 'tencent') {
      return false;
    }
    if (familyFilter === 'reserved' && p.status !== 'reserved') return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.version.toLowerCase().includes(q) ||
      p.endpoint.toLowerCase().includes(q) ||
      p.routeUid.toLowerCase().includes(q) ||
      p.networkZone.toLowerCase().includes(q)
    );
  });

  const selectedProvider =
    providers.find((p) => p.uid === selectedUid) ?? visibleProviders[0] ?? providers[0];

  function notify(msg: string) {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3000);
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-[#f1f5f9] dark:bg-[#0c0e12] p-4 lg:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-sky-600 dark:bg-[#161a21] dark:border-white/[0.08] dark:text-sky-400 shrink-0">
            <Cloud className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              멀티 인프라 프로바이더 제어 플레인
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ProviderConnection · ProviderContext · CredentialBinding(v2 SecretRef) · AccessRoute(RouteUID) 통합 관리
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenRoutes}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border bg-white border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#161a21] dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.08] whitespace-nowrap"
          >
            <Route className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>AccessRoute 관리</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSyncProvider(selectedProvider.uid);
              notify(`${selectedProvider.name} 전체 인벤토리 세대(Generation) 동기화를 완료했습니다.`);
            }}
            disabled={selectedProvider.status === 'reserved'}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 disabled:opacity-45 text-white transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>선택 프로바이더 동기화</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20"
        >
          {actionNotice}
        </div>
      )}

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          {
            label: '활성 프로바이더 연결',
            value: `${activeCount} / ${providers.length}`,
            note: 'OpenStack(M3) 제외 7개 플랫폼 운영 중',
            icon: CheckCircle2,
            tone: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: '정규화 관리 리소스',
            value: `${totalResources.toLocaleString()}건`,
            note: `총 ${totalContexts}개 ProviderContext 스코프`,
            icon: Server,
            tone: 'text-sky-600 dark:text-sky-400',
          },
          {
            label: '시크릿 봉투 암호화',
            value: 'v2:k2026-prod',
            note: '14/14 전수 v2 전환 · 평문 폴백 차단',
            icon: Lock,
            tone: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: '네트워크 경로 해소',
            value: 'RouteUID 100%',
            note: 'step0026 레거시 GatewayID FK 제거 완료',
            icon: Route,
            tone: 'text-indigo-600 dark:text-indigo-400',
          },
        ].map((kpi) => {
          const KIcon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{kpi.label}</span>
                <KIcon className={`w-3.5 h-3.5 ${kpi.tone}`} />
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                {kpi.value}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {kpi.note}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-[#151820]">
          {(
            [
              { id: 'all', label: `전체 (${providers.length})` },
              { id: 'active', label: `정상 운영 (${activeCount})` },
              { id: 'public', label: '퍼블릭 클라우드 · FinOps' },
              { id: 'reserved', label: 'M3 예약 슬롯' },
            ] as const
          ).map((tab) => {
            const active = familyFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFamilyFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#232836] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="프로바이더, RouteUID, 존 검색..."
            aria-label="프로바이더 검색"
            className="w-full h-7.5 pl-8 pr-2.5 rounded-md text-xs bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500/60 dark:bg-[#151921] dark:border-white/[0.08] dark:text-slate-200"
          />
        </div>
      </div>

      {/* Main Grid: Provider Connection List + Selected Provider Deep Inspection */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left 8 Cols: Connection Table */}
        <div className="xl:col-span-8 rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] overflow-hidden">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-xs text-left tabular-nums">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200/80 dark:bg-[#1a1e25] dark:text-slate-400 dark:border-white/[0.06]">
                <tr>
                  <th className="py-2.5 pl-4 pr-3 font-medium whitespace-nowrap">프로바이더 연결</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">AccessRoute · 존</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">리소스</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">구현 단계</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">상태</th>
                  <th className="py-2.5 pl-3 pr-4 font-medium text-right whitespace-nowrap">작업</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {visibleProviders.map((conn) => {
                  const isSelected = conn.uid === selectedProvider.uid;
                  const meta = PROVIDER_FAMILY_META[conn.providerType];
                  return (
                    <tr
                      key={conn.uid}
                      onClick={() => setSelectedUid(conn.uid)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-sky-500/[0.07] dark:bg-sky-500/[0.10]'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.025]'
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-3">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{conn.name}</span>
                          {conn.distribution === 'k3s' && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-500/12 text-blue-700 dark:text-blue-300">
                              k3s
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {meta.label} · {conn.version}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-mono text-[11px] text-slate-800 dark:text-slate-200">
                          {conn.routeUid}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          {conn.networkZone}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {conn.resourceCount}건
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                          컨텍스트 {conn.contextCount}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {conn.milestoneLabel}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {conn.status === 'healthy' ? (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>정상</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                            <Clock className="w-3.5 h-3.5" />
                            <span>예약됨</span>
                          </span>
                        )}
                      </td>
                      <td
                        className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {conn.status !== 'reserved' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onValidateProvider(conn.uid);
                                notify(`${conn.name} 자격증명 및 AccessRoute 연결 검증 통과`);
                              }}
                              className="px-2 py-1 rounded text-[11px] font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.08]"
                            >
                              검증
                            </button>
                            <button
                              type="button"
                              onClick={() => onInspectInInventory(conn.providerType)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-sky-500/12 text-sky-700 hover:bg-sky-500/20 dark:bg-sky-500/20 dark:text-sky-300"
                            >
                              <span>인벤토리</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                            진입 조건 대기
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 4 Cols: Selected Provider Inspector */}
        <div className="xl:col-span-4 rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.07]">
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400">
                {selectedProvider.uid}
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                {selectedProvider.name}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono truncate">
                {selectedProvider.endpoint}
              </p>
            </div>
            <Boxes className="w-4.5 h-4.5 text-slate-400 shrink-0" />
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">RouteUID</dt>
              <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedProvider.routeUid}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">네트워크 존</dt>
              <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedProvider.networkZone}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">SecretRef 키</dt>
              <dd className="font-mono font-medium text-emerald-700 dark:text-emerald-400 mt-0.5 inline-flex items-center gap-1">
                <KeyRound className="w-3 h-3" />
                <span>{selectedProvider.secretKeyId}</span>
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">최근 동기화</dt>
              <dd className="font-mono text-[11px] text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                {selectedProvider.lastSyncAt}
              </dd>
            </div>
          </dl>

          {/* Credential Bindings */}
          <div className="space-y-1.5">
            <div className="text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>CredentialBinding 용도별 분리</span>
            </div>
            <div className="space-y-1">
              {selectedProvider.credentialPurposes.map((purpose) => (
                <div
                  key={purpose}
                  className="px-2.5 py-1.5 rounded bg-slate-50 border border-slate-200/70 text-[11.5px] text-slate-700 dark:bg-[#1a1e26] dark:border-white/[0.06] dark:text-slate-300 font-mono"
                >
                  {purpose}
                </div>
              ))}
            </div>
          </div>

          {/* Capabilities */}
          <div className="space-y-1.5">
            <div className="text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sky-500" />
              <span>선언된 어댑터 Capability</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedProvider.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="px-2 py-0.5 rounded text-[10.5px] font-mono bg-slate-100 text-slate-700 border border-slate-200/80 dark:bg-[#1b2029] dark:text-slate-300 dark:border-white/[0.08]"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          {selectedProvider.status !== 'reserved' && (
            <div className="pt-2 border-t border-slate-100 dark:border-white/[0.07] flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onValidateProvider(selectedProvider.uid);
                  notify(`${selectedProvider.name} 자격증명 및 엔드포인트 검증 완료`);
                }}
                className="flex-1 py-2 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.07]"
              >
                연결 검증 (Validate)
              </button>
              <button
                type="button"
                onClick={() => {
                  onSyncProvider(selectedProvider.uid);
                  notify(`${selectedProvider.name} 인벤토리 동기화 완료`);
                }}
                className="flex-1 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
              >
                동기화 (Sync)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
