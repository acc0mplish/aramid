import React, { useState } from 'react';
import {
  ListChecks,
  CheckCircle2,
  XCircle,
  Clock,
  Play,
  ShieldAlert,
  Fingerprint,
  Activity,
  Terminal,
  Plus,
} from 'lucide-react';
import type {
  DurableTaskItem,
  DurableTaskStatus,
  ProviderFamily,
} from '../utils/portalState';

interface TasksApprovalViewProps {
  tasks: DurableTaskItem[];
  onApproveTask: (taskUid: string) => void;
  onRejectTask: (taskUid: string) => void;
  onEnqueueTask: (draft: {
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
}

const PLAN_TEMPLATES: {
  id: string;
  operation: string;
  label: string;
  resourceName: string;
  resourceUrn: string;
  providerType: ProviderFamily;
  riskLevel: 'low' | 'medium' | 'high';
  requiresApproval: boolean;
  providerHandle: string;
}[] = [
  {
    id: 'pve-backup',
    operation: 'pve.vm.backup.create',
    label: 'Proxmox vzdump 증분 백업 생성',
    resourceName: 'gitlab',
    resourceUrn: 'urn:pve:klic-dj-lta3:qemu:410',
    providerType: 'proxmox',
    riskLevel: 'low',
    requiresApproval: false,
    providerHandle: 'UPID:pve01:vzdump-410',
  },
  {
    id: 'vc-clone',
    operation: 'vc.vm.clone',
    label: 'vCenter 골든 VM 클론 배포',
    resourceName: 'WIN11-CANARY',
    resourceUrn: 'urn:vcenter:192.168.1.5:vm:vm-409',
    providerType: 'vcenter',
    riskLevel: 'high',
    requiresApproval: true,
    providerHandle: 'task-42105 (vSphere)',
  },
  {
    id: 'cs-snapshot',
    operation: 'cs.vm.snapshot.create',
    label: 'CloudStack 인스턴스 스냅샷 생성',
    resourceName: 'cs-web-prod-01',
    resourceUrn: 'urn:cloudstack:kr-zone-01:instance:i-2-41-VM',
    providerType: 'cloudstack',
    riskLevel: 'medium',
    requiresApproval: true,
    providerHandle: 'cs-job-88e2c411',
  },
];

function StatusLabel({ status }: { status: DurableTaskStatus }) {
  switch (status) {
    case 'awaiting_approval':
      return (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5" />
          <span>승인 대기</span>
        </span>
      );
    case 'queued':
      return (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-sky-700 dark:text-sky-400 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5" />
          <span>대기열</span>
        </span>
      );
    case 'running':
      return (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
          <Play className="w-3.5 h-3.5" />
          <span>실행 중</span>
        </span>
      );
    case 'succeeded':
      return (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>완료</span>
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5" />
          <span>반려 / 실패</span>
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
          <span>취소됨</span>
        </span>
      );
  }
}

export function TasksApprovalView({
  tasks,
  onApproveTask,
  onRejectTask,
  onEnqueueTask,
}: TasksApprovalViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | DurableTaskStatus>('all');
  const [selectedUid, setSelectedUid] = useState<string>(tasks[0]?.uid ?? '');
  const [planOpen, setPlanOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(PLAN_TEMPLATES[0].id);
  const [customIdemKey, setCustomIdemKey] = useState('idem-plan-20261122-01');
  const [banner, setBanner] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);

  const pendingCount = tasks.filter((t) => t.status === 'awaiting_approval').length;
  const succeededCount = tasks.filter((t) => t.status === 'succeeded').length;
  const failedCount = tasks.filter((t) => t.status === 'failed').length;
  const activeCount = tasks.filter((t) => t.status === 'queued' || t.status === 'running').length;

  const visibleTasks = tasks.filter((t) =>
    statusFilter === 'all' ? true : t.status === statusFilter
  );

  const selectedTask =
    tasks.find((t) => t.uid === selectedUid) ?? visibleTasks[0] ?? tasks[0] ?? null;

  function showBanner(tone: 'ok' | 'warn', text: string) {
    setBanner({ tone, text });
    setTimeout(() => setBanner(null), 3500);
  }

  function handleExecutePlan() {
    const tpl = PLAN_TEMPLATES.find((p) => p.id === selectedTemplateId) ?? PLAN_TEMPLATES[0];
    const key = customIdemKey.trim() || `idem-${Date.now()}`;
    const res = onEnqueueTask({
      operation: tpl.operation,
      operationLabel: tpl.label,
      resourceName: tpl.resourceName,
      resourceUrn: tpl.resourceUrn,
      providerType: tpl.providerType,
      riskLevel: tpl.riskLevel,
      requiresApproval: tpl.requiresApproval,
      idempotencyKey: key,
      providerHandle: tpl.providerHandle,
      requester: 'admin (root@pam)',
      initialEventMessage: tpl.requiresApproval
        ? `Plan 평가 완료 (${tpl.riskLevel} risk) → 승인 대기열 등록`
        : `Plan 평가 완료 (low risk) → 워커 즉시 실행 완료`,
    });

    setSelectedUid(res.task.uid);
    if (res.outcome === 'idempotency_replayed') {
      showBanner(
        'warn',
        `Idempotency-Key(${key}) 중복 감지 — 기존 태스크 ${res.task.uid} 응답을 멱등 재생했습니다.`
      );
    } else if (res.outcome === 'resource_busy') {
      showBanner(
        'warn',
        `409 resource_busy — ${tpl.resourceName}에 활성 태스크(${res.task.uid})가 이미 진행 중입니다.`
      );
    } else {
      showBanner(
        'ok',
        tpl.requiresApproval
          ? `태스크 ${res.task.uid} 생성 완료 — 고위험 작업으로 승인 대기 상태에 등록되었습니다.`
          : `태스크 ${res.task.uid} 즉시 실행 완료 — OperationLog에 기록되었습니다.`
      );
      setCustomIdemKey(`idem-plan-${Date.now().toString(36).slice(-5)}`);
      setPlanOpen(false);
    }
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar bg-[#f1f5f9] dark:bg-[#0c0e12] p-4 lg:p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-sky-600 dark:bg-[#161a21] dark:border-white/[0.08] dark:text-sky-400 shrink-0">
            <ListChecks className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              태스크 및 승인 (Durable Task Engine)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              ProviderTask · CAS 워커 클레임 · Idempotency-Key 멱등성 · OpsJob ApprovalStatus 통합 워크플로우
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPlanOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Plan → Execute 작업 등록</span>
        </button>
      </div>

      {banner && (
        <div
          role="status"
          aria-live="polite"
          className={`px-3.5 py-2 rounded-lg text-xs font-medium border ${
            banner.tone === 'warn'
              ? 'bg-amber-500/15 text-amber-800 border-amber-500/25 dark:text-amber-300'
              : 'bg-emerald-500/15 text-emerald-800 border-emerald-500/25 dark:text-emerald-300'
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Optional Inline Plan -> Execute Launcher */}
      {planOpen && (
        <div className="rounded-lg border p-4 bg-white border-sky-200 dark:bg-[#141821] dark:border-sky-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
              신규 Durable Task 실행 계획 (Plan → Policy → Approval → Execute)
            </h2>
            <button
              type="button"
              onClick={() => setPlanOpen(false)}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              닫기
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <label htmlFor="plan-op-select" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                작업(opdef) 선택
              </label>
              <select
                id="plan-op-select"
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border bg-white border-slate-300 text-slate-900 dark:bg-[#0f1218] dark:border-white/15 dark:text-slate-100"
              >
                {PLAN_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    [{tpl.providerType.toUpperCase()}] {tpl.label} ({tpl.resourceName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="plan-idem-key" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                Idempotency-Key (중복 방지 테스트 가능)
              </label>
              <input
                id="plan-idem-key"
                type="text"
                value={customIdemKey}
                onChange={(e) => setCustomIdemKey(e.target.value)}
                className="w-full h-8 px-2.5 rounded-md border font-mono text-xs bg-white border-slate-300 text-slate-900 dark:bg-[#0f1218] dark:border-white/15 dark:text-slate-100"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleExecutePlan}
                className="w-full h-8 rounded-md text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
              >
                계획 평가 후 태스크 제출
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          {
            label: '승인 대기 (Awaiting Approval)',
            value: `${pendingCount}건`,
            note: '고위험·정책 승격 작업 대기 중',
            tone: pendingCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: '활성 워커 실행',
            value: `${activeCount}건`,
            note: 'CAS 리스 만료 60s · Stale Reaper 활성',
            tone: 'text-sky-600 dark:text-sky-400',
          },
          {
            label: '실행 완료 (Succeeded)',
            value: `${succeededCount}건`,
            note: 'UPID / vSphere Task / CloudStack Job 추적',
            tone: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: '반려 / 실패',
            value: `${failedCount}건`,
            note: '모든 상태 전이 task_event 감사 기록',
            tone: 'text-slate-700 dark:text-slate-300',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border p-3.5 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07]"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
            <div className={`text-xl font-bold mt-1.5 tabular-nums ${kpi.tone}`}>{kpi.value}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{kpi.note}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-[#151820] w-fit">
        {(
          [
            { id: 'all', label: `전체 (${tasks.length})` },
            { id: 'awaiting_approval', label: `승인 대기 (${pendingCount})` },
            { id: 'succeeded', label: `완료 (${succeededCount})` },
            { id: 'failed', label: `반려/실패 (${failedCount})` },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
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

      {/* Main Grid: Task Queue Table + Event Timeline Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left 8 Cols: Task Queue */}
        <div className="xl:col-span-8 rounded-lg border bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] overflow-hidden">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-xs text-left tabular-nums">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200/80 dark:bg-[#1a1e25] dark:text-slate-400 dark:border-white/[0.06]">
                <tr>
                  <th className="py-2.5 pl-4 pr-3 font-medium whitespace-nowrap">태스크 / 작업</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">대상 리소스</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">위험도</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">상태</th>
                  <th className="py-2.5 pl-3 pr-4 font-medium text-right whitespace-nowrap">승인 처리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {visibleTasks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                      선택한 상태에 해당하는 태스크가 없습니다.
                    </td>
                  </tr>
                ) : (
                  visibleTasks.map((task) => {
                    const isSelected = selectedTask?.uid === task.uid;
                    return (
                      <tr
                        key={task.uid}
                        onClick={() => setSelectedUid(task.uid)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-sky-500/[0.07] dark:bg-sky-500/[0.10]'
                            : 'hover:bg-slate-50 dark:hover:bg-white/[0.025]'
                        }`}
                      >
                        <td className="py-2.5 pl-4 pr-3">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {task.operationLabel}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                            {task.uid} · {task.operation}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {task.resourceName}
                          </div>
                          <div className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 uppercase">
                            {task.providerType}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`text-[11px] font-semibold ${
                              task.riskLevel === 'high'
                                ? 'text-rose-600 dark:text-rose-400'
                                : task.riskLevel === 'medium'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {task.riskLevel === 'high'
                              ? '높음 (High)'
                              : task.riskLevel === 'medium'
                              ? '중간 (Med)'
                              : '낮음 (Low)'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <StatusLabel status={task.status} />
                        </td>
                        <td
                          className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {task.status === 'awaiting_approval' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onApproveTask(task.uid);
                                  setSelectedUid(task.uid);
                                  showBanner(
                                    'ok',
                                    `${task.resourceName} (${task.operationLabel}) 승인 및 실행이 완료되었습니다.`
                                  );
                                }}
                                aria-label={`${task.resourceName} 승인 및 실행`}
                                className="px-2.5 py-1 rounded text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                              >
                                승인 및 실행
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onRejectTask(task.uid);
                                  setSelectedUid(task.uid);
                                  showBanner('warn', `${task.resourceName} 작업이 반려 처리되었습니다.`);
                                }}
                                aria-label={`${task.resourceName} 반려`}
                                className="px-2 py-1 rounded text-[11px] font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.08]"
                              >
                                반려
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 dark:text-slate-500">
                              {task.approver ? `승인자: ${task.approver}` : '처리 종료'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 4 Cols: Selected Task Metadata & Event Timeline */}
        {selectedTask && (
          <div className="xl:col-span-4 rounded-lg border p-4 bg-white border-slate-200/90 dark:bg-[#14171c] dark:border-white/[0.07] space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.07]">
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-sky-600 dark:text-sky-400">
                  {selectedTask.uid} · {selectedTask.operation}
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {selectedTask.operationLabel}
                </h2>
                <div className="mt-1">
                  <StatusLabel status={selectedTask.status} />
                </div>
              </div>
              <ShieldAlert className="w-4.5 h-4.5 text-slate-400 shrink-0" />
            </div>

            <dl className="space-y-2 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Canonical ExternalURN</dt>
                <dd className="font-mono text-[11px] text-slate-900 dark:text-slate-100 mt-0.5 break-all">
                  {selectedTask.resourceUrn}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">요청자</dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                    {selectedTask.requester}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">실행 시도 (attempt)</dt>
                  <dd className="font-mono font-medium text-slate-800 dark:text-slate-200 mt-0.5 tabular-nums">
                    {selectedTask.attemptCount}회
                  </dd>
                </div>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Fingerprint className="w-3 h-3" /> Idempotency-Key
                </dt>
                <dd className="font-mono text-[11px] text-slate-800 dark:text-slate-200 mt-0.5">
                  {selectedTask.idempotencyKey}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Terminal className="w-3 h-3" /> Provider Handle (UPID / Job)
                </dt>
                <dd className="font-mono text-[11px] text-sky-700 dark:text-sky-300 mt-0.5">
                  {selectedTask.providerHandle}
                </dd>
              </div>
            </dl>

            {/* Transactional task_event Timeline */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/[0.07]">
              <div className="text-[11.5px] font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-sky-500" />
                <span>task_event 감사 타임라인 ({selectedTask.events.length})</span>
              </div>
              <div className="space-y-2">
                {selectedTask.events.map((ev, idx) => (
                  <div
                    key={`${ev.type}-${idx}`}
                    className="p-2.5 rounded-md bg-slate-50 border border-slate-200/70 dark:bg-[#1a1e26] dark:border-white/[0.06]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono">
                      <span className="font-semibold text-sky-700 dark:text-sky-400">
                        {ev.type}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 tabular-nums">
                        {ev.time}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-700 dark:text-slate-300 mt-1 leading-snug">
                      {ev.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
