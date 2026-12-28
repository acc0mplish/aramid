import React, { useEffect, useState } from 'react';
import {
  LayoutGrid,
  FilePlus2,
  Server,
  Activity,
  ShieldCheck,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  MonitorPlay,
  Inbox,
  Cpu,
  Layers,
  Lock,
  BookOpen,
  BarChart3,
  FileText,
  ClipboardCheck,
  Bell,
  Users,
  Sliders,
  UserCircle2,
  HardDrive,
  FolderKanban,
  X,
} from 'lucide-react';
import {
  PORTAL_NAV_TREE,
  findGroupIdForSubId,
  getVisibleGroupsForMajor,
  getVisibleMajorsForRole,
  type NavIconKey,
} from '../../utils/userPortalNav';
import type { PortalRoleId, UserPortalTopNav } from '../../utils/userPortalState';

function renderNavIcon(icon: NavIconKey, className: string) {
  switch (icon) {
    case 'home':
      return <LayoutGrid className={className} />;
    case 'requests':
      return <FilePlus2 className={className} />;
    case 'resources':
      return <Server className={className} />;
    case 'analytics':
      return <Activity className={className} />;
    case 'operations':
      return <ShieldCheck className={className} />;
    case 'admin':
      return <Settings className={className} />;
    case 'dashboard':
      return <LayoutGrid className={className} />;
    case 'account':
      return <UserCircle2 className={className} />;
    case 'inbox':
      return <Inbox className={className} />;
    case 'infra':
      return <Cpu className={className} />;
    case 'service':
      return <Layers className={className} />;
    case 'security':
      return <Lock className={className} />;
    case 'catalog':
      return <BookOpen className={className} />;
    case 'compute':
      return <HardDrive className={className} />;
    case 'directory':
      return <FolderKanban className={className} />;
    case 'metrics':
      return <BarChart3 className={className} />;
    case 'reports':
      return <FileText className={className} />;
    case 'queue':
      return <ClipboardCheck className={className} />;
    case 'notice':
      return <Bell className={className} />;
    case 'org':
      return <Users className={className} />;
    case 'workflow':
      return <Sliders className={className} />;
  }
}

interface PortalHierarchySidebarProps {
  activeTopNav: UserPortalTopNav;
  activeSubId: string;
  lang: 'ko' | 'en';
  roleId: PortalRoleId;
  hiddenMenus: Record<string, boolean>;
  draftsCount: number;
  pendingActionCount: number;
  pendingDeptApprovalCount?: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectMajor: (majorId: UserPortalTopNav) => void;
  onSelectLeaf: (majorId: UserPortalTopNav, subId: string) => void;
  onOpenVmrc: () => void;
}

export function PortalHierarchySidebar({
  activeTopNav,
  activeSubId,
  lang,
  roleId,
  hiddenMenus,
  draftsCount,
  pendingActionCount,
  pendingDeptApprovalCount = 0,
  collapsed,
  onToggleCollapse,
  onSelectMajor,
  onSelectLeaf,
  onOpenVmrc,
}: PortalHierarchySidebarProps) {
  const visibleMajors = getVisibleMajorsForRole(roleId);
  const currentMajor =
    visibleMajors.find((m) => m.id === activeTopNav) ?? visibleMajors[0] ?? PORTAL_NAV_TREE[0];
  const visibleGroups = getVisibleGroupsForMajor(currentMajor.id, hiddenMenus, roleId);

  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(() =>
    findGroupIdForSubId(currentMajor.id, activeSubId, hiddenMenus, roleId)
  );

  // Keep expanded 중분류 synchronized whenever activeTopNav / activeSubId / role changes
  useEffect(() => {
    const matched = findGroupIdForSubId(currentMajor.id, activeSubId, hiddenMenus, roleId);
    if (matched) {
      setExpandedGroupId(matched);
    }
  }, [currentMajor.id, activeSubId, hiddenMenus, roleId]);

  return (
    <div
      data-testid="portal-hierarchy-sidebar"
      className="hidden md:flex items-stretch shrink-0 py-3 pl-2.5 pr-1 gap-2 select-none min-h-0 bg-[#f3f5fa] dark:bg-[#0b0d12]"
    >
      {/* Tier 1: Floating Vertical Icon Rail (대분류) */}
      <div className="flex flex-col items-center justify-center shrink-0">
        <nav
          aria-label="사용자 포탈 대분류 메뉴"
          className="w-[52px] py-2 px-1.5 rounded-full border bg-white/95 border-slate-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.07)] dark:bg-[#141720] dark:border-white/[0.08] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex flex-col items-center gap-1.5"
        >
          {visibleMajors.map((major) => {
            const isActive = major.id === activeTopNav;
            const label = lang === 'ko' ? major.shortKo : major.shortEn;
            return (
              <button
                key={major.id}
                type="button"
                onClick={() => onSelectMajor(major.id)}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                title={lang === 'ko' ? major.titleKo : major.titleEn}
                className={`relative w-10 h-10 rounded-full inline-flex items-center justify-center transition-all ${
                  isActive
                    ? 'bg-white text-blue-600 shadow-[0_4px_12px_rgba(15,23,42,0.14)] ring-1 ring-slate-200/85 dark:bg-white dark:text-blue-600 dark:ring-white/25 dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)]'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/90 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.07]'
                }`}
              >
                {renderNavIcon(major.icon, 'w-[18px] h-[18px]')}
                {major.id === 'operations' && pendingActionCount > 0 && !isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-amber-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="사이드바 펼치기"
            title="메뉴 패널 펼치기"
            className="mt-2.5 w-9 h-9 rounded-full border bg-white/95 border-slate-200/80 text-slate-500 hover:text-slate-900 shadow-xs dark:bg-[#141720] dark:border-white/[0.08] dark:text-slate-400 dark:hover:text-white inline-flex items-center justify-center transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Tier 2 & 3: Rounded Workspace Panel (중분류 + 소분류) */}
      {!collapsed && (
        <aside
          aria-label="사용자 포탈 중분류 및 소분류 메뉴"
          className="w-[266px] shrink-0 rounded-2xl border bg-white/95 border-slate-200/85 shadow-[0_6px_24px_rgba(15,23,42,0.045)] dark:bg-[#11141c] dark:border-white/[0.08] flex flex-col min-h-0 overflow-hidden"
        >
          {/* Panel Header */}
          <div className="px-4 pt-4 pb-3 border-b border-slate-100 dark:border-white/[0.06] flex items-start justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {lang === 'ko' ? '작업 공간' : 'Workspace'}
              </div>
              <div className="text-[15.5px] font-bold tracking-tight text-slate-900 dark:text-white mt-0.5 truncate">
                {lang === 'ko' ? currentMajor.titleKo : currentMajor.titleEn}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="사이드바 접기"
              title="메뉴 패널 접기"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-500 dark:hover:text-slate-200 dark:hover:bg-white/[0.06] transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable 중분류 + 소분류 Accordion List */}
          <nav
            aria-label="사용자 포탈 보조 메뉴"
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-2.5 py-3 space-y-1.5"
          >
            {visibleGroups.map((group) => {
              const isExpanded = expandedGroupId === group.id;
              const containsActiveLeaf = group.items.some((i) => i.id === activeSubId);
              const isHighlighted = isExpanded || containsActiveLeaf;

              return (
                <div key={group.id} className="space-y-1">
                  {/* 중분류 Card Button */}
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => {
                      if (isExpanded) {
                        setExpandedGroupId(null);
                      } else {
                        setExpandedGroupId(group.id);
                        if (!containsActiveLeaf && group.items[0]) {
                          onSelectLeaf(activeTopNav, group.items[0].id);
                        }
                      }
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl flex items-center gap-3 text-left transition-colors ${
                      isHighlighted
                        ? 'bg-transparent'
                        : 'hover:bg-slate-100/75 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
                        isHighlighted
                          ? 'bg-blue-50/90 text-blue-600 dark:bg-blue-500/12 dark:text-blue-400'
                          : 'bg-slate-100/90 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400'
                      }`}
                    >
                      {renderNavIcon(group.icon, 'w-4 h-4')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[13px] truncate transition-colors ${
                          isHighlighted
                            ? 'font-bold text-blue-600 dark:text-blue-400'
                            : 'font-semibold text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {lang === 'ko' ? group.ko : group.en}
                      </div>
                      <div
                        className={`text-[11px] truncate mt-0.5 transition-colors ${
                          isHighlighted
                            ? 'text-slate-600 dark:text-slate-300'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {lang === 'ko' ? group.descKo : group.descEn}
                      </div>
                    </div>

                    <span
                      className={`w-5.5 h-5.5 rounded-full text-[11px] font-semibold tabular-nums inline-flex items-center justify-center shrink-0 ${
                        isHighlighted
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300'
                          : 'bg-slate-100/80 text-slate-400 dark:bg-white/[0.05] dark:text-slate-500'
                      }`}
                    >
                      {group.items.length}
                    </span>
                  </button>

                  {/* 소분류 Indented Tree Branch */}
                  {isExpanded && (
                    <div className="ml-[26px] pl-3.5 pr-1 py-1 border-l border-blue-200/85 dark:border-blue-500/25 space-y-0.5">
                      {group.items.map((leaf) => {
                        const isLeafActive = activeSubId === leaf.id;
                        const dynamicCount =
                          leaf.id === 'drafts' && draftsCount > 0
                            ? draftsCount
                            : leaf.id === 'approvals' && pendingDeptApprovalCount > 0
                            ? pendingDeptApprovalCount
                            : leaf.id === 'todo' && pendingActionCount > 0
                            ? pendingActionCount
                            : null;

                        return (
                          <button
                            key={leaf.id}
                            type="button"
                            aria-current={isLeafActive ? 'page' : undefined}
                            onClick={() => onSelectLeaf(activeTopNav, leaf.id)}
                            className={`w-full px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left text-[12.5px] transition-colors ${
                              isLeafActive
                                ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-500/15 dark:text-blue-300'
                                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                aria-hidden="true"
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  isLeafActive
                                    ? 'bg-amber-400'
                                    : 'bg-slate-300 dark:bg-slate-600'
                                }`}
                              />
                              <span className="truncate">
                                {lang === 'ko' ? leaf.ko : leaf.en}
                              </span>
                            </span>

                            {dynamicCount !== null && (
                              <span
                                className={`text-[11px] font-mono tabular-nums shrink-0 ${
                                  isLeafActive
                                    ? 'text-blue-600 dark:text-blue-300 font-semibold'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {dynamicCount}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Subtle VMRC Quick Entry Footer */}
          <div className="px-4 py-3 border-t border-slate-100 dark:border-white/[0.06] shrink-0 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
              {lang === 'ko' ? '원격 콘솔 바로가기' : 'Quick Console'}
            </span>
            <button
              type="button"
              onClick={onOpenVmrc}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              <MonitorPlay className="w-3.5 h-3.5" />
              <span>{lang === 'ko' ? 'VMRC 열기' : 'Open VMRC'}</span>
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

/* ==================== Mobile Drawer (Same 3-Tier Hierarchy) ==================== */
export function PortalMobileHierarchyDrawer({
  open,
  brandName,
  activeTopNav,
  activeSubId,
  lang,
  roleId,
  hiddenMenus,
  onClose,
  onSelectMajor,
  onSelectLeaf,
}: {
  open: boolean;
  brandName: string;
  activeTopNav: UserPortalTopNav;
  activeSubId: string;
  lang: 'ko' | 'en';
  roleId: PortalRoleId;
  hiddenMenus: Record<string, boolean>;
  onClose: () => void;
  onSelectMajor: (majorId: UserPortalTopNav) => void;
  onSelectLeaf: (majorId: UserPortalTopNav, subId: string) => void;
}) {
  if (!open) return null;
  const visibleMajors = getVisibleMajorsForRole(roleId);
  const visibleGroups = getVisibleGroupsForMajor(activeTopNav, hiddenMenus, roleId);

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      <div className="w-76 max-w-[85vw] h-full bg-white dark:bg-[#101319] border-r border-slate-200 dark:border-white/10 p-3 flex flex-col min-h-0">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-white/10 shrink-0">
          <span className="font-bold text-sm">{brandName}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="메뉴 닫기"
            className="p-1 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 대분류 Compact Row */}
        <div className="grid grid-cols-3 gap-1 py-2.5 border-b border-slate-100 dark:border-white/10 shrink-0">
          {visibleMajors.map((m) => {
            const active = m.id === activeTopNav;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMajor(m.id)}
                className={`px-2 py-1.5 rounded-lg text-xs inline-flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 dark:bg-white/[0.05] dark:text-slate-300'
                }`}
              >
                {renderNavIcon(m.icon, 'w-3.5 h-3.5')}
                <span>{lang === 'ko' ? m.shortKo : m.shortEn}</span>
              </button>
            );
          })}
        </div>

        {/* 중분류 + 소분류 */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-3 space-y-3">
          {visibleGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              <div className="px-2 text-[11px] font-semibold text-slate-400">
                {lang === 'ko' ? group.ko : group.en}
              </div>
              <div className="pl-2 border-l border-blue-200/85 dark:border-blue-500/25 space-y-0.5 ml-2">
                {group.items.map((leaf) => {
                  const active = activeSubId === leaf.id;
                  return (
                    <button
                      key={leaf.id}
                      type="button"
                      onClick={() => {
                        onSelectLeaf(activeTopNav, leaf.id);
                        onClose();
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-2 ${
                        active
                          ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-500/15 dark:text-blue-300'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active
                            ? 'bg-amber-400'
                            : 'bg-slate-300 dark:bg-slate-600'
                        }`}
                      />
                      <span>{lang === 'ko' ? leaf.ko : leaf.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-label="배경 닫기"
        onClick={onClose}
        className="flex-1 bg-black/45"
      />
    </div>
  );
}
