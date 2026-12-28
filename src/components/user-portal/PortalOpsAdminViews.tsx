import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  KeyRound,
  Link2,
  Lock,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  Shield,
  Unlink,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  INITIAL_MAIL_OUTBOX,
  INITIAL_WORKFLOW_CODES,
} from '../../data/userPortalData';
import {
  evaluateDepartmentApproval,
  getPeerStatusLabel,
  getRequestStatusLabel,
  type PortalAccountUser,
  type PortalDepartment,
  type PortalPeerState,
  type PortalRoleDefinition,
  type PortalRoleId,
  type RequestWorkLog,
  type UserServiceRequest,
} from '../../utils/userPortalState';

/* ==================== PS-08: 운영 · 처리할 것 & 작업 일지 ==================== */
export function OpsActionQueueView({
  requests,
  currentUser,
  departments,
  onOpenRequest,
  onDepartmentApprove,
  onOperatorAccept,
  onRetryCleanup,
}: {
  requests: UserServiceRequest[];
  currentUser: PortalAccountUser;
  departments: PortalDepartment[];
  onOpenRequest: (reqId: string) => void;
  onDepartmentApprove: (reqId: string) => void;
  onOperatorAccept: (reqId: string) => void;
  onRetryCleanup: (reqId: string) => void;
}) {
  const actionable = requests.filter(
    (r) =>
      r.status === 'pending_dept' ||
      r.status === 'pending_intake' ||
      r.status === 'in_progress'
  );
  const isOperatorOrAdmin = currentUser.roleId === 'operator' || currentUser.roleId === 'admin';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          처리할 것 (PS-07 · PS-08)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          부서 승인 대기, 운영자 접수 대기, 진행 중 협조/정리 재시도 요청을 역할 권한에 따라 처리합니다.
          (현재 역할: <strong>{currentUser.displayName}</strong>)
        </p>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
          {actionable.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              현재 처리할 대기 요청이 없습니다.
            </div>
          ) : (
            actionable.map((req) => {
              const evalRes = evaluateDepartmentApproval(req, currentUser, departments);
              return (
                <div
                  key={req.id}
                  className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenRequest(req.id)}
                        className="font-mono font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        #{req.id}
                      </button>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {req.title}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        · {req.category} · {req.department} ({req.requester})
                      </span>
                    </div>
                    <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                      상태: <strong className="text-slate-700 dark:text-slate-200">{getRequestStatusLabel(req.status)}</strong>
                      {req.status === 'pending_dept' && ` · ${evalRes.reason}`}
                      {req.serviceRequestId && ` · Aramid ${req.serviceRequestId}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {req.status === 'pending_dept' && evalRes.allowed && (
                      <button
                        type="button"
                        onClick={() => onDepartmentApprove(req.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>부서 승인</span>
                      </button>
                    )}
                    {req.status === 'pending_intake' && isOperatorOrAdmin && (
                      <button
                        type="button"
                        onClick={() => onOperatorAccept(req.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        <span>운영자 접수</span>
                      </button>
                    )}
                    {req.status === 'in_progress' &&
                      req.specialMeta?.retirementCleanupState === 'failed' &&
                      isOperatorOrAdmin && (
                        <button
                          type="button"
                          onClick={() => onRetryCleanup(req.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>정리 재시도</span>
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() => onOpenRequest(req.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                    >
                      상세 처리
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function OpsWorkLogsView({
  workLogs,
  requests,
  onAddWorkLog,
}: {
  workLogs: RequestWorkLog[];
  requests: UserServiceRequest[];
  onAddWorkLog: (requestId: string, summary: string) => void;
}) {
  const activeRequests = requests.filter(
    (r) => r.status === 'in_progress' || r.status === 'pending_intake'
  );
  const [selectedReqId, setSelectedReqId] = useState(
    activeRequests[0]?.id ?? requests[0]?.id ?? ''
  );
  const [summary, setSummary] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          작업 일지 (PS-08 · /work-logs)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          운영자 및 부서 승인자가 처리 과정과 협조 결과를 시간순으로 기록·공유합니다.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!selectedReqId || !summary.trim()) return;
          onAddWorkLog(selectedReqId, summary.trim());
          setSummary('');
        }}
        className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] flex flex-wrap items-center gap-2.5 text-xs"
      >
        <select
          value={selectedReqId}
          onChange={(e) => setSelectedReqId(e.target.value)}
          aria-label="작업 일지 대상 요청"
          className="h-9 px-2.5 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15 max-w-xs"
        >
          {requests.map((r) => (
            <option key={r.id} value={r.id}>
              #{r.id} · {r.title}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="작업 수행 내역, 검증 결과 또는 협조 메모를 입력하세요..."
          className="flex-1 min-w-[220px] h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
        />
        <button
          type="submit"
          disabled={!summary.trim()}
          className="px-4 h-9 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40"
        >
          일지 등록
        </button>
      </form>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
          {workLogs.map((wl) => (
            <div key={wl.id} className="px-5 py-3.5 flex flex-wrap items-start justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                    #{wl.requestId}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {wl.requestTitle}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 pl-5">{wl.summary}</p>
              </div>
              <div className="text-right font-mono text-[11px] text-slate-400 tabular-nums">
                <div>{wl.author}</div>
                <div>{wl.createdAt}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== PS-13: 관리 · 부서·사람 / 권한 목록 / 메뉴 설정 ==================== */
export function AdminPeopleView({
  departments,
  users,
  roles,
  onApproveSignup,
  onRejectSignup,
  onInviteUser,
  onChangeRole,
}: {
  departments: PortalDepartment[];
  users: PortalAccountUser[];
  roles: PortalRoleDefinition[];
  onApproveSignup: (userId: string) => void;
  onRejectSignup: (userId: string) => void;
  onInviteUser: (email: string, deptId: string, roleId: PortalRoleId) => void;
  onChangeRole: (userId: string, nextRoleId: PortalRoleId) => void;
}) {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteDeptId, setInviteDeptId] = useState(departments[1]?.id ?? 'dept-platform');
  const [inviteRole, setInviteRole] = useState<PortalRoleId>('user');

  const pendingUsers = users.filter((u) => u.status === 'pending_signup');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          부서 · 사람 관리 (PS-13 · /api/admin/users*)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          부서 계층·승인자 경로, 가입 신청 승인, 신규 초대 및 역할 배정을 관리합니다. (마지막 활성 관리자는 역할 유지)
        </p>
      </div>

      {/* Invite Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!inviteEmail.trim()) return;
          onInviteUser(inviteEmail.trim(), inviteDeptId, inviteRole);
          setInviteEmail('');
        }}
        className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] flex flex-wrap items-center gap-2.5 text-xs"
      >
        <UserPlus className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
        <input
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="초대할 사용자 이메일 (예: eng.kim@portal.customer.local)"
          className="flex-1 min-w-[220px] h-8 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
        />
        <select
          value={inviteDeptId}
          onChange={(e) => setInviteDeptId(e.target.value)}
          className="h-8 px-2 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
        >
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value)}
          className="h-8 px-2 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.name} ({r.id})</option>
          ))}
        </select>
        <button
          type="submit"
          className="px-3.5 h-8 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white"
        >
          초대 발송
        </button>
      </form>

      {/* Pending Signups */}
      {pendingUsers.length > 0 && (
        <div className="rounded-xl border p-4 bg-amber-50/70 border-amber-200/80 dark:bg-amber-500/10 dark:border-amber-500/25 space-y-2 text-xs">
          <div className="font-semibold text-amber-900 dark:text-amber-300">
            가입 승인 대기 ({pendingUsers.length}명)
          </div>
          {pendingUsers.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span>
                <strong>{u.displayName}</strong> ({u.username} · {u.email}) · {u.departmentName}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApproveSignup(u.id)}
                  className="px-2.5 py-1 rounded-md font-semibold bg-emerald-600 text-white hover:bg-emerald-500"
                >
                  가입 승인
                </button>
                <button
                  type="button"
                  onClick={() => onRejectSignup(u.id)}
                  className="px-2.5 py-1 rounded-md border border-rose-300 text-rose-700 dark:border-rose-500/40 dark:text-rose-300"
                >
                  반려
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Users Table */}
      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium">계정 / 이름</th>
                <th className="py-2.5 px-3 font-medium">부서</th>
                <th className="py-2.5 px-3 font-medium">이메일</th>
                <th className="py-2.5 px-3 font-medium">역할</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-2.5 pl-5 pr-3 font-semibold text-slate-900 dark:text-white">
                    {u.displayName} <span className="font-mono text-[11px] font-normal text-slate-400">({u.username})</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{u.departmentName}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{u.email}</td>
                  <td className="py-2.5 px-3">
                    <select
                      value={u.roleId}
                      aria-label={`${u.username} 역할 변경`}
                      onChange={(e) => onChangeRole(u.id, e.target.value)}
                      className="h-7 px-2 rounded border text-xs bg-white border-slate-200 dark:bg-[#0e1116] dark:border-white/15"
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.name} ({r.id})</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 pl-3 pr-5 text-right text-slate-500">
                    {u.status === 'active'
                      ? '활성'
                      : u.status === 'invited'
                      ? '초대 발송됨'
                      : u.status === 'pending_signup'
                      ? '가입 대기'
                      : '비활성'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Hierarchy Reference */}
      <div className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] text-xs space-y-2">
        <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
          <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          부서 계층 및 승인자 경로 (§3)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {departments.map((d) => {
            const parent = departments.find((p) => p.id === d.parentId);
            return (
              <div key={d.id} className="p-3 rounded-lg bg-slate-50 dark:bg-white/[0.03] space-y-1">
                <div className="font-semibold text-slate-800 dark:text-slate-100">
                  {parent ? `${parent.name} / ` : ''}
                  {d.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  승인자:{' '}
                  {d.approverUsernames.length > 0
                    ? d.approverUsernames.join(', ')
                    : parent
                    ? `없음 → 상위(${parent.name}) 에스컬레이션`
                    : '없음 → 관리자 대체 승인 허용'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AdminRolesView({
  roles,
  onAddCustomRole,
}: {
  roles: PortalRoleDefinition[];
  onAddCustomRole: (role: Omit<PortalRoleDefinition, 'locked'>) => void;
}) {
  const [roleId, setRoleId] = useState('');
  const [roleName, setRoleName] = useState('');
  const [roleSummary, setRoleSummary] = useState('');
  const [expiresAt, setExpiresAt] = useState('2027-03-31');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          권한 목록 (PS-13 · /api/admin/roles*)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          기본 5종 역할(user·approver·operator·viewer·admin)은 잠겨 있으며, 만료일을 지정한 사용자 정의 역할을 추가할 수 있습니다.
        </p>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
            <tr>
              <th className="py-2.5 pl-5 pr-3 font-medium">역할 ID</th>
              <th className="py-2.5 px-3 font-medium">이름</th>
              <th className="py-2.5 px-3 font-medium">요약 및 범위</th>
              <th className="py-2.5 pl-3 pr-5 font-medium text-right">유형 / 만료</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
            {roles.map((r) => (
              <tr key={r.id}>
                <td className="py-3 pl-5 pr-3 font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {r.id}
                </td>
                <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">{r.name}</td>
                <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                  <div>{r.summary}</div>
                  <div className="font-mono text-[10.5px] text-slate-400 mt-0.5 truncate max-w-xl">
                    {r.scopes.join(' · ')}
                  </div>
                </td>
                <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap text-slate-500">
                  {r.locked ? (
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                      <Lock className="w-3 h-3" /> 기본 잠김
                    </span>
                  ) : (
                    <span>사용자 정의 · 만료 {r.expiresAt || '없음'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Custom Role */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!roleId.trim() || !roleName.trim()) return;
          onAddCustomRole({
            id: roleId.trim().toLowerCase().replace(/\s+/g, '_'),
            name: roleName.trim(),
            summary: roleSummary.trim() || '사용자 정의 위임 역할',
            scopes: ['portal.request:read', 'portal.resource:read', 'portal.backup:read'],
            expiresAt: expiresAt || undefined,
          });
          setRoleId('');
          setRoleName('');
          setRoleSummary('');
        }}
        className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3 text-xs"
      >
        <div className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          사용자 정의 역할 추가 (만료 기간 초과 시 권한 자동 회수)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            placeholder="역할 ID (예: backup_auditor)"
            className="h-8 px-2.5 rounded-lg border bg-white border-slate-300 font-mono dark:bg-[#0e1116] dark:border-white/15"
          />
          <input
            type="text"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            placeholder="역할 이름 (예: 백업 감사자)"
            className="h-8 px-2.5 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
          />
          <input
            type="text"
            value={roleSummary}
            onChange={(e) => setRoleSummary(e.target.value)}
            placeholder="권한 요약"
            className="h-8 px-2.5 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              aria-label="역할 만료일"
              className="flex-1 h-8 px-2 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
            />
            <button
              type="submit"
              className="px-3 h-8 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> 추가
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function AdminMenuView({
  hiddenMenus,
  onToggleMenu,
}: {
  hiddenMenus: Record<string, boolean>;
  onToggleMenu: (menuKey: string) => void;
}) {
  const menuItems = [
    { key: 'catalog', label: '신청 · 카탈로그 (PS-05)', desc: 'Aramid 동기화 카탈로그 화면 노출' },
    { key: 'service-directory', label: '자원 · 서비스 목록 (PS-11)', desc: '고객사 등록 서비스 디렉터리 메뉴 노출' },
    { key: 'satisfaction', label: '통계 · 만족도 (PS-12)', desc: '서비스 처리 만족도 통계 화면 노출' },
    { key: 'work-logs', label: '운영 · 작업 일지 (PS-08)', desc: '운영자 작업 일지 목록 노출' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          메뉴 설정 (PS-13 · /api/admin/menu)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          포털 사이트 좌측 보조 메뉴의 노출 여부를 실시간으로 제어합니다.
        </p>
      </div>
      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] divide-y divide-slate-100 dark:divide-white/[0.05] text-xs">
        {menuItems.map((m) => {
          const visible = !hiddenMenus[m.key];
          return (
            <div key={m.key} className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">{m.label}</div>
                <div className="text-slate-500 mt-0.5">{m.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => onToggleMenu(m.key)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  visible
                    ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-200/80 text-slate-600 dark:bg-white/[0.07] dark:text-slate-400'
                }`}
              >
                {visible ? '표시 중' : '숨김'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== PS-14: 업무 설정 ==================== */
export function AdminWorkflowConfigView({
  onResendMail,
}: {
  onResendMail: (mailId: string) => void;
}) {
  const [tab, setTab] = useState<'codes' | 'types' | 'packages' | 'mail'>('codes');
  const [outbox, setOutbox] = useState(INITIAL_MAIL_OUTBOX);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          업무 설정 (PS-14)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          코드 관리, 요청 종류·서식·첨부 정책, 템플릿·구성 요소·패키지, 메일 발송함을 통합 관리합니다.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#14171f] w-fit text-xs">
        {(
          [
            { id: 'codes', label: '코드 관리' },
            { id: 'types', label: '요청 종류·서식·첨부' },
            { id: 'packages', label: '템플릿·구성 요소·패키지' },
            { id: 'mail', label: '메일 발송함' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              tab === t.id
                ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#232836] dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'codes' && (
        <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium">코드 그룹</th>
                <th className="py-2.5 px-3 font-medium">코드값</th>
                <th className="py-2.5 px-3 font-medium">표시 이름</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">사용</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {INITIAL_WORKFLOW_CODES.map((c) => (
                <tr key={c.code}>
                  <td className="py-2.5 pl-5 pr-3 font-mono text-slate-500">{c.group}</td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-blue-600 dark:text-blue-400">{c.code}</td>
                  <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{c.label}</td>
                  <td className="py-2.5 pl-3 pr-5 text-right text-emerald-600 dark:text-emerald-400 font-medium">활성</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'types' && (
        <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium">요청 종류</th>
                <th className="py-2.5 px-3 font-medium">서식 유형</th>
                <th className="py-2.5 px-3 font-medium">첨부 정책</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">담당 운영자 그룹</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {[
                ['가상 서버 신청', 'VM 사양 + 대상 프로바이더', '선택 (최대 20MB)', '플랫폼운영팀'],
                ['방화벽 규칙 (특수)', 'CIDR · 포트 · 프로토콜 (/security-*)', '필수 (구성도 PDF)', '인프라보안팀'],
                ['서비스 중단·정리 (특수)', '서비스 지정 + 정리 재시도 (/retirement-*)', '선택', '플랫폼운영팀'],
                ['데이터 복원 (특수)', '백업 ID + 경로 (/restore-*)', '선택', '백업운영파트'],
              ].map(([t, f, a, g]) => (
                <tr key={t}>
                  <td className="py-2.5 pl-5 pr-3 font-semibold text-slate-900 dark:text-white">{t}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{f}</td>
                  <td className="py-2.5 px-3 text-slate-500">{a}</td>
                  <td className="py-2.5 pl-3 pr-5 text-right text-slate-700 dark:text-slate-300">{g}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'packages' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
          {[
            ['표준 OS 템플릿 (4종)', 'Ubuntu 24.04 · Rocky 9.4 · Win10 · Win11 (Aramid 동기화)'],
            ['구성 요소 (Components)', 'Node Exporter · Loki Promtail · PBS Backup Agent · VMRC Tools'],
            ['소프트웨어 패키지 (Packages)', 'Docker CE 27 · Nginx Ingress · PostgreSQL 16 · Redis 7'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-1.5">
              <div className="font-semibold text-slate-900 dark:text-white">{title}</div>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'mail' && (
        <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium">수신자</th>
                <th className="py-2.5 px-3 font-medium">제목</th>
                <th className="py-2.5 px-3 font-medium">템플릿</th>
                <th className="py-2.5 px-3 font-medium">발송 일시</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">상태 / 재발송</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {outbox.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pl-5 pr-3 font-mono text-[11px]">{m.recipient}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white">{m.subject}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{m.template}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{m.sentAt}</td>
                  <td className="py-2.5 pl-3 pr-5 text-right">
                    {m.status === '재발송 대기' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setOutbox((prev) =>
                            prev.map((x) => (x.id === m.id ? { ...x, status: '발송 완료' } : x))
                          );
                          onResendMail(m.id);
                        }}
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400 font-semibold"
                      >
                        <Mail className="w-3 h-3" /> 재발송
                      </button>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">{m.status}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ==================== PS-15: 사이트 설정 & Aramid 연결 (Ed25519 Peer Pairing) ==================== */
export function AdminSiteSettingsView({
  peerState,
  onSaveSiteSettings,
}: {
  peerState: PortalPeerState;
  onSaveSiteSettings: (patch: {
    siteBrandName: string;
    siteNoticeBanner: string;
    requestExpiryDays: number;
    notificationTarget: string;
  }) => void;
}) {
  const [brand, setBrand] = useState(peerState.siteBrandName);
  const [notice, setNotice] = useState(peerState.siteNoticeBanner);
  const [expiry, setExpiry] = useState(peerState.requestExpiryDays);
  const [notifyTarget, setNotifyTarget] = useState(peerState.notificationTarget);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          사이트 설정 · 고객사 설정 (PS-15 · /api/admin/site-settings*)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          사이트 브랜드 문구, 상단 공지, 요청 만료 일수, 알림 대상 및 런타임 경계 설정을 관리합니다.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveSiteSettings({
            siteBrandName: brand.trim() || 'Aramid Portal',
            siteNoticeBanner: notice.trim(),
            requestExpiryDays: Math.max(1, Number(expiry) || 14),
            notificationTarget: notifyTarget.trim(),
          });
        }}
        className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-4 text-xs max-w-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">사이트 브랜드명</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">미승인 요청 만료 (일)</label>
            <input
              type="number"
              min={1}
              max={90}
              value={expiry}
              onChange={(e) => setExpiry(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 tabular-nums dark:bg-[#0e1116] dark:border-white/15"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">포털 공지 배너 문구</label>
          <input
            type="text"
            value={notice}
            onChange={(e) => setNotice(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">알림 수신 대상 (메일 · Webhook)</label>
          <input
            type="text"
            value={notifyTarget}
            onChange={(e) => setNotifyTarget(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
          />
        </div>
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-white/[0.03] text-[11px] text-slate-500 space-y-1 font-mono">
          <div>ARAMID_PORTAL_CANONICAL_HOST = {peerState.canonicalHost}</div>
          <div>Bind: 127.0.0.1:14020 (HTTPS 역방향 프록시 필수) · DB: aramid-portal-db (외부 포트 미노출)</div>
          <div>실행 위임자 (Aramid 설정): {peerState.executionDelegate}</div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>사이트 설정 저장</span>
        </button>
      </form>
    </div>
  );
}

export function AdminAramidPairingView({
  peerState,
  onRedeemCode,
  onReleasePeer,
  onPingPeer,
}: {
  peerState: PortalPeerState;
  onRedeemCode: (aramidAddress: string, code: string) => void;
  onReleasePeer: () => void;
  onPingPeer: () => void;
}) {
  const [address, setAddress] = useState(peerState.aramidAddress);
  const [code, setCode] = useState(peerState.issuedPairingCode ?? '');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            Aramid 연결 · Peer 쌍 관리 (PS-15 · /api/admin/pairing*)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            일회용 연결 코드(10분 유효)로 Ed25519 키 쌍과 토큰 세대를 교환하고 서명된 peer 통신 상태를 관리합니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPingPeer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>서명 접촉 점검</span>
          </button>
          {peerState.status === 'connected' && (
            <button
              type="button"
              onClick={onReleasePeer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10"
            >
              <Unlink className="w-3.5 h-3.5" />
              <span>연결 해제 (release)</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        {/* Current Peer Identity Card */}
        <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              현재 Peer 연결 상태
            </h2>
            <span
              className={`font-semibold ${
                peerState.status === 'connected'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : peerState.status === 'mismatch'
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {getPeerStatusLabel(peerState.status)}
            </span>
          </div>
          <dl className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {[
              ['Aramid 엔드포인트', peerState.aramidAddress],
              ['Ed25519 키 지문 (peer.json 0600)', peerState.peerFingerprint],
              ['토큰 세대 (Generation)', `Gen #${peerState.tokenGeneration}`],
              ['서명 헤더 규격', 'Authorization: AramidPeer v=1 (시각차 ±300s · nonce 600s)'],
              ['최근 서명 접촉 (15분 초과 시 unreachable)', peerState.lastSignedContactAt],
              ['TLS 검증 결과 (관찰 기록 전용)', peerState.tlsObservation],
            ].map(([k, v]) => (
              <div key={k} className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <dt className="text-slate-500">{k}</dt>
                <dd className="font-mono text-[11px] text-slate-800 dark:text-slate-200 sm:text-right break-all">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Redeem Pairing Code Card */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onRedeemCode(address, code);
          }}
          className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3.5"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            일회용 연결 코드 Redeem (10분 유효)
          </h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            관리자 포탈(<strong>KLIC Aramid → Portal</strong>)에서 발급한 연결 코드를 입력하면 대기 identity를 기록하고 Ed25519 peer 쌍을 재교환합니다.
          </p>
          {peerState.issuedPairingCode && (
            <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-500/10 dark:border-blue-500/25 dark:text-blue-300 flex items-center justify-between gap-2">
              <span className="font-mono text-[11.5px]">
                발급된 코드: <strong>{peerState.issuedPairingCode}</strong>
              </span>
              <button
                type="button"
                onClick={() => setCode(peerState.issuedPairingCode ?? '')}
                className="text-[11px] font-semibold underline shrink-0"
              >
                자동 입력
              </button>
            </div>
          )}
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Aramid 서버 주소</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border font-mono bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">일회용 연결 코드</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="예: ARAMID-PAIR-9F42"
              className="w-full h-9 px-3 rounded-lg border font-mono bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white"
          >
            Peer 연결 코드 Redeem 실행
          </button>
        </form>
      </div>
    </div>
  );
}
