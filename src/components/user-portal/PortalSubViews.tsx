import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  KeyRound,
  Layers,
  Paperclip,
  Plus,
  Server,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import {
  ARAMID_SYNCED_CATALOG,
  SERVICE_DIRECTORY_ITEMS,
  type CatalogItem,
} from '../../data/userPortalData';
import type {
  BaseRequestCounters,
  PortalAccountUser,
  PortalPeerState,
  RequestDraft,
  UserPortalEvent,
} from '../../utils/userPortalState';

/* ==================== PS-02: 나의 정보 ==================== */
export function AccountProfileView({
  currentUser,
  canonicalHost,
  onUpdateProfile,
  onOpenAuthPreview,
}: {
  currentUser: PortalAccountUser;
  canonicalHost: string;
  onUpdateProfile: (patch: { displayName: string; email: string; phone: string }) => void;
  onOpenAuthPreview: () => void;
}) {
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            나의 정보 (PS-02)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            포털 자체 계정 연락처와 암호를 관리합니다. Aramid 관리자 세션과는 완전히 분리되어 운영됩니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAuthPreview}
          className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200"
        >
          로그인·가입·초대 화면 보기 (PS-01)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Contact & Account Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onUpdateProfile({
              displayName: displayName.trim() || currentUser.displayName,
              email: email.trim() || currentUser.email,
              phone: phone.trim() || currentUser.phone,
            });
          }}
          className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3.5 text-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">기본 계정 및 연락처</h2>
            <span className="font-mono text-[11px] text-slate-500">
              {currentUser.username} · {currentUser.roleId}
            </span>
          </div>
          <div className="space-y-2.5">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">표시 이름</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">이메일 (/api/account)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">연락처</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
              />
            </div>
            <div className="text-[11px] text-slate-500 pt-1">
              소속 부서: <strong className="text-slate-700 dark:text-slate-200">{currentUser.departmentName}</strong>
              {currentUser.roleExpiresAt ? ` · 역할 만료일: ${currentUser.roleExpiresAt}` : ' · 역할 만료 없음'}
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white"
          >
            연락처 저장
          </button>
        </form>

        {/* Password & Session Isolation Info */}
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPassword.length < 8) {
                setPwMsg('암호는 8자 이상으로 입력해 주세요.');
                return;
              }
              if (newPassword !== confirmPassword) {
                setPwMsg('새 암호와 확인 암호가 일치하지 않습니다.');
                return;
              }
              setNewPassword('');
              setConfirmPassword('');
              setPwMsg('포털 계정 암호가 안전하게 변경되었습니다 (/api/account/password).');
            }}
            className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3 text-xs"
          >
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              암호 변경
            </h2>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="새 암호 (8자 이상)"
              className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="새 암호 확인"
              className="w-full h-9 px-3 rounded-lg border bg-white border-slate-300 dark:bg-[#0e1116] dark:border-white/15"
            />
            {pwMsg && (
              <p className="text-[11.5px] text-blue-700 dark:text-blue-400 font-medium">{pwMsg}</p>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950"
            >
              암호 변경 적용
            </button>
          </form>

          <div className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] text-xs space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-white">세션 격리 및 인증 경계 (§2)</div>
            <div className="text-slate-500 dark:text-slate-400 leading-relaxed">
              • 자체 쿠키: <span className="font-mono text-slate-700 dark:text-slate-300">aramid_portal_session</span> (HttpOnly · SameSite=Strict · 기본 Secure)
              <br />• 정식 호스트 검증: <span className="font-mono text-slate-700 dark:text-slate-300">{canonicalHost}</span> 불일치 시 요청 거부
              <br />• SSO·MFA 미구현 · Aramid 세션을 받거나 넘기지 않음
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== PS-04: 임시 저장 ==================== */
export function DraftsView({
  drafts,
  onResumeDraft,
  onDeleteDraft,
  onCreateNew,
}: {
  drafts: RequestDraft[];
  onResumeDraft: (draft: RequestDraft) => void;
  onDeleteDraft: (draftId: string) => void;
  onCreateNew: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            임시 저장 (PS-04)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            작성 중인 워크플로 신청서와 첨부 파일을 보관하고 이어서 제출할 수 있습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>새 요청 작성</span>
        </button>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        {drafts.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            임시 저장된 신청서가 없습니다. 요청 작성 화면에서 ‘임시 저장’을 눌러 초안을 보관할 수 있습니다.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
            {drafts.map((d) => (
              <div key={d.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {d.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                    <span>{d.department}</span>
                    <span>·</span>
                    <span className="font-mono text-[11px]">저장: {d.savedAt}</span>
                    {d.attachments.length > 0 && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Paperclip className="w-3 h-3" /> 첨부 {d.attachments.length}건
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onResumeDraft(d)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    이어서 작성
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(d.id)}
                    aria-label={`${d.title} 삭제`}
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:border-white/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== PS-05: 카탈로그 & 신청 안내 ==================== */
export function CatalogView({
  onSelectCatalog,
  peerState,
}: {
  onSelectCatalog: (item: CatalogItem) => void;
  peerState: PortalPeerState;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            카탈로그 (PS-05)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Aramid가 정의한 표준 규격·한도 카탈로그(GET /api/catalog)를 동기화해 표시합니다. 실행 위임자: {peerState.executionDelegate}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ARAMID_SYNCED_CATALOG.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-blue-600 dark:text-blue-400">
                  {item.providerLabel}
                </span>
                <span className="text-[11px] text-slate-400">{item.slaTarget}</span>
              </div>
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
                {item.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.description}
              </p>
              <div className="pt-1 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                {item.os} · {item.vcpu} vCPU · {item.memoryGb} GB RAM · {item.diskGb} GB
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">{item.approvalPolicy}</span>
              <button
                type="button"
                onClick={() => onSelectCatalog(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
              >
                <span>이 규격으로 신청</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GuidanceView({
  peerState,
  onStartRequest,
}: {
  peerState: PortalPeerState;
  onStartRequest: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            신청 안내 (PS-05)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            GET /api/workflow/guidance — 워크플로 신청 절차, 부서 승인 규칙 및 요청 만료 정책 안내입니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartRequest}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
        >
          요청 작성 시작
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            표준 처리 흐름 (워크플로 요청 → 서비스 요청)
          </h2>
          <ol className="space-y-2.5 text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
            <li><strong>요청 제출 (portal_workflow_requests)</strong>: 카탈로그 선택 또는 양식·첨부 작성 후 제출 (임시 저장 가능).</li>
            <li><strong>부서 승인 (PS-07)</strong>: 신청자 본인은 승인할 수 없으며, 신청자 부서부터 상위로 가장 가까운 승인자가 승인합니다.</li>
            <li><strong>운영자 접수 (PS-08)</strong>: 접수 시 Aramid의 <span className="font-mono">portal_service_requests</span>와 연결되어 실행 위임자가 프로비저닝합니다.</li>
            <li><strong>협조·작업 일지·완료</strong>: 필요 시 타 팀 협조 작업을 추가하고 완료 후 자원 목록에 자동 반영됩니다.</li>
          </ol>
        </div>

        <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            승인·첨부·만료 정책 요약
          </h2>
          <dl className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {[
              ['본인 승인 금지', '신청자와 동일한 계정은 부서 승인자/관리자라도 승인 불가'],
              ['관리자 대체 승인', '신청자 부서~최상위 경로에 승인자가 없을 때만 허용'],
              ['요청 자동 만료', `미승인 상태 ${peerState.requestExpiryDays}일 경과 시 자동 만료 안내 발송`],
              ['첨부 파일 허용', '최대 20MB · PDF, XLSX, PNG, TXT (바이러스 검사 후 보관)'],
            ].map(([k, v]) => (
              <div key={k} className="py-2.5 flex items-center justify-between gap-4">
                <dt className="font-medium text-slate-800 dark:text-slate-200">{k}</dt>
                <dd className="text-slate-500 dark:text-slate-400 text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/* ==================== PS-10 & PS-11: 이벤트 / 서비스 목록 / 서비스 제공 범위 ==================== */
export function ResourceEventsView({ events }: { events: UserPortalEvent[] }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          자원 및 워크플로 이벤트 (PS-10)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          GET /api/events — 소유 가상머신 전원 제어, 요청 상태 전이, 동기화 이력을 시간순으로 표시합니다.
        </p>
      </div>
      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        {events.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            기록된 이벤트가 아직 없습니다. 요청 제출, 승인, VM 전원 제어 시 실시간으로 기록됩니다.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
            {events.map((ev) => (
              <div key={ev.id} className="px-5 py-3.5 flex items-start gap-3">
                <BellRing
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    ev.tone === 'success'
                      ? 'text-emerald-500'
                      : ev.tone === 'warn'
                      ? 'text-amber-500'
                      : 'text-blue-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">{ev.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ev.detail}</div>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">{ev.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ServiceDirectoryView({
  onRequestRetirement,
  onRequestRegister,
}: {
  onRequestRetirement: (serviceName: string) => void;
  onRequestRegister: () => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            서비스 목록 (PS-11)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            GET /api/workflow/service-directory — 포털에 등록된 업무 서비스와 연결 자원, 30일 가동률을 확인합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={onRequestRegister}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>신규 서비스 등록 신청</span>
        </button>
      </div>

      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium">서비스명</th>
                <th className="py-2.5 px-3 font-medium">담당 부서 / 소유자</th>
                <th className="py-2.5 px-3 font-medium">엔드포인트</th>
                <th className="py-2.5 px-3 font-medium">SLO 등급</th>
                <th className="py-2.5 px-3 font-medium">연결 VM</th>
                <th className="py-2.5 px-3 font-medium">30일 가동률</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">작업</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {SERVICE_DIRECTORY_ITEMS.map((svc) => (
                <tr key={svc.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="py-3 pl-5 pr-3 font-semibold text-slate-900 dark:text-white">
                    {svc.name}
                    <span className="ml-2 text-[11px] font-normal text-slate-400">{svc.status}</span>
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                    {svc.ownerDept} · {svc.ownerUser}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{svc.endpoint}</td>
                  <td className="py-3 px-3 text-slate-700 dark:text-slate-300">{svc.tier}</td>
                  <td className="py-3 px-3">{svc.linkedVms}대</td>
                  <td className="py-3 px-3 font-semibold text-emerald-700 dark:text-emerald-400">{svc.uptime30d}</td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    <button
                      type="button"
                      onClick={() => onRequestRetirement(svc.name)}
                      className="text-[11.5px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                    >
                      중단·정리 신청
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ServiceCatalogGuideView() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          서비스 제공 범위 (PS-11)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          GET /api/workflow/service-catalog-guide — 사이트 → Aramid 서비스 스코프와 제공 가능한 셀프서비스 범위입니다.
        </p>
      </div>
      <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
            <tr>
              <th className="py-2.5 pl-5 pr-3 font-medium">Aramid 서비스 Scope</th>
              <th className="py-2.5 px-3 font-medium">포털 제공 기능</th>
              <th className="py-2.5 pl-3 pr-5 font-medium">승인 및 실행 정책</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
            {[
              ['portal.request:submit|read|approve', '가상 서버·자원 변경·수동 작업 신청 및 부서 승인', '부서 승인 → 운영자 접수 → 실행 위임자'],
              ['portal.resource:read|power', '할당 VM 인벤토리 조회, 전원 시작/중지, VMRC 콘솔', '소유자·운영자 즉시 제어 가능'],
              ['portal.monitor:read', 'VM CPU/메모리 지표, SLO 가동률 및 월간 보고서', '조회자 이상 전체 열람 가능'],
              ['portal.backup:read', '백업 스냅샷 조회 및 데이터 복원 요청 (/restore-*)', '부서 승인 + 운영자 복원 검증'],
              ['portal.security:manage', '방화벽 규칙 허용/차단 신청 (/security-*)', '부서 승인 + 보안/운영 검토 필수'],
              ['portal.template:read', 'Aramid 동기화 OS 이미지·카탈로그 템플릿 열람', 'Aramid 고객사 설정으로 중앙 통제'],
            ].map(([scope, desc, policy]) => (
              <tr key={scope} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                <td className="py-3 pl-5 pr-3 font-mono text-[11.5px] font-medium text-blue-600 dark:text-blue-400">{scope}</td>
                <td className="py-3 px-3 text-slate-800 dark:text-slate-200">{desc}</td>
                <td className="py-3 pl-3 pr-5 text-slate-500 dark:text-slate-400">{policy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== PS-12: 통계 (SLO / 보고서 / 요청·자원 / 만족도) ==================== */
export function AnalyticsSubView({
  subId,
  summary,
  onDownloadReport,
}: {
  subId: string;
  summary: BaseRequestCounters;
  onDownloadReport: (format: 'CSV' | 'PDF') => void;
}) {
  if (subId === 'slo') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            가동률 · 가용률 (PS-12 · /api/slo)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            고객사 서비스별 30일 실측 가용률과 에러 버짓 소진 현황입니다.
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
          {[
            { label: '전체 평균 가동률', value: '99.96%', note: '목표 99.90% 초과 달성' },
            { label: '잔여 에러 버짓', value: '86.4%', note: '이번 달 무장애 21일' },
            { label: '평균 프로비저닝 시간', value: '11.4분', note: 'SLA 15분 기준 준수' },
            { label: '계획 외 중단 건수', value: '0건', note: '최근 30일 기준' },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border p-4 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07]">
              <div className="text-xs text-slate-500">{k.label}</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">{k.value}</div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">{k.note}</div>
            </div>
          ))}
        </div>
        <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3 text-xs tabular-nums">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">서비스별 30일 가용률</h2>
          {SERVICE_DIRECTORY_ITEMS.map((svc) => (
            <div key={svc.id} className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-slate-700 dark:text-slate-200">{svc.name} ({svc.tier})</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">{svc.uptime30d}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: svc.uptime30d }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (subId === 'reports') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
              정기 운영 보고서 (PS-12 · /api/report)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              월간 요청 처리 실적, 부서별 자원 할당 추이 및 가동률 보고서를 내려받습니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDownloadReport('CSV')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV 내보내기</span>
            </button>
            <button
              type="button"
              onClick={() => onDownloadReport('PDF')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>월간 보고서 생성</span>
            </button>
          </div>
        </div>
        <div className="rounded-xl border bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] overflow-hidden">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50/75 text-slate-500 border-b border-slate-100 dark:bg-white/[0.02] dark:text-slate-400 dark:border-white/[0.06]">
              <tr>
                <th className="py-2.5 pl-5 pr-3 font-medium">보고서 기간</th>
                <th className="py-2.5 px-3 font-medium">총 요청</th>
                <th className="py-2.5 px-3 font-medium">SLA 준수율</th>
                <th className="py-2.5 px-3 font-medium">평균 만족도</th>
                <th className="py-2.5 pl-3 pr-5 font-medium text-right">상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {[
                ['2026년 11월 (진행 중)', `${summary.total}건`, '98.4%', '4.8 / 5.0', '집계 중'],
                ['2026년 10월 월간 보고서', '94건', '99.1%', '4.7 / 5.0', '확정'],
                ['2026년 09월 월간 보고서', '88건', '97.8%', '4.6 / 5.0', '확정'],
              ].map(([p, c, sla, sat, st]) => (
                <tr key={p}>
                  <td className="py-3 pl-5 pr-3 font-semibold text-slate-900 dark:text-white">{p}</td>
                  <td className="py-3 px-3">{c}</td>
                  <td className="py-3 px-3 text-emerald-700 dark:text-emerald-400 font-medium">{sla}</td>
                  <td className="py-3 px-3">{sat}</td>
                  <td className="py-3 pl-3 pr-5 text-right text-slate-500">{st}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subId === 'satisfaction') {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
            서비스 처리 만족도 (PS-12 · /api/statistics/satisfaction)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            완료된 워크플로 요청에 대한 신청자 피드백 및 응답 속도 평가 결과입니다.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-2">
            <div className="text-slate-500">종합 만족도 평점</div>
            <div className="text-3xl font-bold text-slate-950 dark:text-white tabular-nums flex items-baseline gap-1.5">
              <span>4.8</span>
              <span className="text-sm font-normal text-slate-400">/ 5.0</span>
            </div>
            <div className="flex items-center gap-0.5 text-amber-400">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <div className="text-[11px] text-slate-500 pt-1">최근 30일 응답 26건 · 응답률 84%</div>
          </div>

          <div className="lg:col-span-2 rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">최근 신청자 코멘트</h2>
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {[
                ['#2026110042 · 플랫폼운영팀', '5.0', 'Prometheus 타겟 연동이 20분 안에 마무리되어 배포 일정에 지장이 없었습니다.'],
                ['#2026110041 · 인프라보안팀', '4.8', 'PBS 백업 시점 복원 검증까지 작업 일지에 상세히 공유해 주어 안심되었습니다.'],
                ['#2026110034 · 클라우드개발팀', '4.7', '카탈로그에서 바로 VM을 신청하니 스펙 협의 시간이 크게 줄었습니다.'],
              ].map(([meta, score, body]) => (
                <div key={meta} className="py-2.5 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{meta}</span>
                    <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">★ {score}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 요청·자원 통계
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold tracking-tight text-slate-950 dark:text-white">
          요청 · 부서별 자원 통계 (PS-12 · /api/statistics/*)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          상태별 워크플로 처리 분포와 부서별 인프라 할당 현황을 확인합니다.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>상태별 요청 분포</span>
          </div>
          <div className="space-y-3 text-xs tabular-nums">
            {[
              { label: '완료된 요청', value: summary.completed, max: summary.total, bar: 'bg-emerald-500' },
              { label: '부서 승인 대기', value: summary.pendingDept, max: summary.total, bar: 'bg-amber-500' },
              { label: '접수 대기', value: summary.pendingIntake, max: summary.total, bar: 'bg-sky-500' },
              { label: '작업 진행 중', value: summary.inProgress, max: summary.total, bar: 'bg-blue-600' },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{row.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{row.value}건</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.bar}`}
                    style={{ width: `${Math.min(100, Math.round((row.value / Math.max(1, row.max)) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border p-5 bg-white border-slate-200/85 dark:bg-[#13161d] dark:border-white/[0.07] space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            부서별 할당량 현황
          </h2>
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="text-slate-500 border-b border-slate-100 dark:border-white/[0.06]">
              <tr>
                <th className="py-2 font-medium">부서</th>
                <th className="py-2 font-medium">vCPU</th>
                <th className="py-2 font-medium">RAM</th>
                <th className="py-2 font-medium text-right">VM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {[
                ['플랫폼운영팀', '48 / 96', '192 / 384 GB', '11대'],
                ['클라우드개발팀', '36 / 64', '144 / 256 GB', '9대'],
                ['AI인프라팀', '32 / 64', '128 / 256 GB', '4대'],
                ['인프라보안팀', '16 / 48', '64 / 192 GB', '5대'],
              ].map(([d, c, r, v]) => (
                <tr key={d}>
                  <td className="py-2.5 font-medium text-slate-900 dark:text-white">{d}</td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-300">{c}</td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-300">{r}</td>
                  <td className="py-2.5 text-right font-semibold text-blue-600 dark:text-blue-400">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
