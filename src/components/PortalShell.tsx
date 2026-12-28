import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  LayoutGrid,
  MonitorPlay,
  HardDrive,
  ArchiveRestore,
  Copy,
  Activity,
  CheckCircle2,
  FileBarChart2,
  FileText,
  Boxes,
  ShieldCheck,
  ArrowLeftRight,
  Cloud,
  Settings,
  Search,
  Bell,
  User,
  ChevronDown,
  Sun,
  Moon,
  ListTodo,
  Menu,
  X,
  AlertTriangle,
  Info,
  Terminal,
  ServerCog,
  ListChecks,
  Route,
  Network,
  BellRing,
} from 'lucide-react';
import type { InventoryNode, PortalNavId } from '../utils/portalState';
import { PORTAL_NOTIFICATIONS } from '../data/portalData';

export interface PortalNavItem {
  id: PortalNavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const PORTAL_NAV_GROUPS: PortalNavItem[][] = [
  [
    { id: 'home', label: '홈', icon: Home },
    { id: 'providers', label: '프로바이더', icon: ServerCog },
    { id: 'inventory', label: '인벤토리', icon: LayoutGrid },
    { id: 'tasks', label: '태스크 및 승인', icon: ListChecks },
    { id: 'vmrc', label: 'VMRC 콘솔', icon: MonitorPlay, badge: 'LIVE' },
    { id: 'ceph', label: 'Ceph', icon: HardDrive },
    { id: 'backup', label: '백업', icon: ArchiveRestore },
    { id: 'templates', label: '템플릿', icon: Copy },
    { id: 'routes', label: 'AccessRoute', icon: Route },
    { id: 'network', label: '네트워크 · IPAM', icon: Network },
  ],
  [
    { id: 'observability', label: 'Observability', icon: Activity },
    { id: 'alerts', label: '알림 · 침묵', icon: BellRing },
    { id: 'slo', label: 'SLO', icon: CheckCircle2 },
    { id: 'reports', label: '보고서', icon: FileBarChart2 },
  ],
  [
    { id: 'logs', label: 'Logs', icon: FileText },
    { id: 'kubernetes', label: 'Kubernetes', icon: Boxes },
    { id: 'security', label: 'Security', icon: ShieldCheck },
    { id: 'migration', label: 'Migration', icon: ArrowLeftRight },
    { id: 'portal', label: 'Portal', icon: Cloud },
  ],
  [{ id: 'settings', label: '설정', icon: Settings }],
];

function KlicAramidLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 6.5L13.5 3L22 6.5L13.5 10.5L5 6.5Z"
        fill="#FACC15"
      />
      <path
        d="M4.5 10.5L13 14.5V24L4.5 19.8V10.5Z"
        fill="#3B82F6"
      />
      <path
        d="M22.5 10.5L14 14.5V24L22.5 19.8V10.5Z"
        fill="#1D4ED8"
      />
      <path
        d="M14 14.5L22.5 10.5L19.5 15.2L14 18V14.5Z"
        fill="#60A5FA"
      />
    </svg>
  );
}

interface PortalShellProps {
  activeNav: PortalNavId;
  onSelectNav: (nav: PortalNavId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  tasksDrawerOpen: boolean;
  onToggleTasksDrawer: () => void;
  inventoryNodes: InventoryNode[];
  pendingApprovalCount?: number;
  onQuickJumpNode: (node: InventoryNode) => void;
  onQuickOpenVmrc: (node?: InventoryNode) => void;
  children: React.ReactNode;
}

export function PortalShell({
  activeNav,
  onSelectNav,
  theme,
  onToggleTheme,
  tasksDrawerOpen,
  onToggleTasksDrawer,
  inventoryNodes,
  pendingApprovalCount = 0,
  onQuickJumpNode,
  onQuickOpenVmrc,
  children,
}: PortalShellProps) {
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(8);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const trimmedQuery = globalQuery.trim().toLowerCase();
  const matchedMenus = trimmedQuery
    ? PORTAL_NAV_GROUPS.flat().filter((item) =>
        item.label.toLowerCase().includes(trimmedQuery)
      )
    : [];
  const matchedNodes = trimmedQuery
    ? inventoryNodes
        .filter(
          (node) =>
            node.name.toLowerCase().includes(trimmedQuery) ||
            node.ip?.toLowerCase().includes(trimmedQuery) ||
            node.tags?.some((t) => t.toLowerCase().includes(trimmedQuery))
        )
        .slice(0, 6)
    : [];

  function renderSidebarContent(isMobile = false) {
    return (
      <div className="flex flex-col h-full bg-[#f8fafc] border-r border-slate-200/90 text-slate-700 dark:bg-[#0f1115] dark:border-white/[0.07] dark:text-slate-300 select-none">
        {/* Brand Header */}
        <div className="h-11 px-3.5 flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.06] shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectNav('inventory');
              if (isMobile) setMobileNavOpen(false);
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <KlicAramidLogo className="w-5 h-5 shrink-0" />
            <span className="text-[13.5px] font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
              KLIC Aramid
            </span>
          </button>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="사이드 메뉴 닫기"
              className="p-1 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="포탈 주 내비게이션"
          className="flex-1 overflow-y-auto no-scrollbar py-2 px-2 space-y-2"
        >
          {PORTAL_NAV_GROUPS.map((group, groupIdx) => (
            <div
              key={groupIdx}
              className={
                groupIdx > 0
                  ? 'pt-2 border-t border-slate-200/80 dark:border-white/[0.07]'
                  : ''
              }
            >
              <ul className="space-y-0.5">
                {group.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectNav(item.id);
                          if (isMobile) setMobileNavOpen(false);
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-[7px] rounded-md text-[12.5px] transition-colors ${
                          isActive
                            ? 'bg-sky-500/12 text-sky-700 font-semibold dark:bg-[#232830] dark:text-white'
                            : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-sky-600 dark:text-sky-400'
                                : 'text-slate-400 dark:text-slate-400'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.id === 'tasks' && pendingApprovalCount > 0 ? (
                          <span
                            data-testid="pending-approval-badge"
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums bg-amber-500/18 text-amber-700 dark:bg-amber-500/25 dark:text-amber-300 shrink-0"
                          >
                            {pendingApprovalCount}
                          </span>
                        ) : item.badge ? (
                          <span className="px-1.5 py-0.5 rounded text-[9.5px] font-semibold tracking-wider bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 shrink-0">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Version Footer */}
        <div className="px-3 py-2.5 border-t border-slate-200/80 dark:border-white/[0.06] text-[10px] leading-relaxed tracking-tight text-slate-500 dark:text-slate-500 shrink-0 tabular-nums">
          <div>버전: 10037 · V2 r2.8</div>
          <div className="whitespace-nowrap">커밋 시간: 2026. 11. 22. 13:16:00</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-hidden flex bg-[#f1f5f9] text-slate-900 dark:bg-[#0c0e12] dark:text-[#e5e7eb]">
      {/* Desktop Left Portal Sidebar */}
      <aside className="hidden md:block w-[192px] lg:w-[200px] shrink-0 h-full">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[224px] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </div>
          <button
            type="button"
            aria-label="메뉴 배경 닫기"
            onClick={() => setMobileNavOpen(false)}
            className="flex-1 bg-black/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Right Main Column: Global Header + Active Portal Module */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Global Top Header Bar */}
        <header className="h-11 px-3 lg:px-4 flex items-center justify-between gap-3 border-b bg-white border-slate-200/90 dark:bg-[#101216] dark:border-white/[0.07] shrink-0 z-30">
          {/* Left: Mobile Trigger + Global Search */}
          <div className="flex items-center gap-2 flex-1 max-w-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="포탈 메뉴 열기"
              className="md:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div ref={searchRef} className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="리소스·메뉴 검색"
                aria-label="리소스 및 메뉴 검색"
                className="w-full h-7 pl-8 pr-7 rounded-md text-xs bg-slate-100/90 border border-slate-200/80 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500/60 focus:bg-white dark:bg-[#171a20] dark:border-white/[0.07] dark:text-slate-200 dark:placeholder:text-slate-500 dark:focus:bg-[#1b1f27] transition-colors"
              />
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}

              {/* Global Search Results Popover */}
              {searchFocused && trimmedQuery && (
                <div className="absolute left-0 right-0 top-full mt-1.5 rounded-lg border shadow-xl bg-white border-slate-200 dark:bg-[#171b22] dark:border-white/10 overflow-hidden z-50">
                  {matchedMenus.length === 0 && matchedNodes.length === 0 ? (
                    <div className="px-3 py-4 text-xs text-center text-slate-500 dark:text-slate-400">
                      ‘{globalQuery}’에 일치하는 리소스나 메뉴가 없습니다.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto no-scrollbar divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {matchedMenus.length > 0 && (
                        <div className="p-1.5">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            포탈 메뉴
                          </div>
                          {matchedMenus.map((item) => {
                            const Icon = item.icon;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  onSelectNav(item.id);
                                  setSearchFocused(false);
                                  setGlobalQuery('');
                                }}
                                className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06]"
                              >
                                <Icon className="w-3.5 h-3.5 text-sky-500" />
                                <span>{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {matchedNodes.length > 0 && (
                        <div className="p-1.5">
                          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            인벤토리 리소스
                          </div>
                          {matchedNodes.map((node) => (
                            <div
                              key={node.id}
                              className="flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  onQuickJumpNode(node);
                                  setSearchFocused(false);
                                  setGlobalQuery('');
                                }}
                                className="flex-1 min-w-0 text-left"
                              >
                                <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                                  {node.name}
                                </div>
                                <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                                  {node.hostName ? `${node.hostName} · ` : ''}
                                  {node.ip ?? node.type}
                                </div>
                              </button>
                              {(node.type === 'vm' || node.type === 'container') && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onQuickOpenVmrc(node);
                                    setSearchFocused(false);
                                    setGlobalQuery('');
                                  }}
                                  className="px-2 py-1 rounded text-[10.5px] font-medium bg-sky-500/15 text-sky-700 hover:bg-sky-500/25 dark:text-sky-300 shrink-0"
                                >
                                  VMRC
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Quick VMRC Pill + Theme Switch + Task Drawer + Notifications + User */}
          <div className="flex items-center gap-1.5 shrink-0">
            {activeNav !== 'vmrc' && (
              <button
                type="button"
                onClick={() => onQuickOpenVmrc()}
                className="hidden sm:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium border transition-colors bg-sky-500/10 border-sky-500/25 text-sky-700 hover:bg-sky-500/20 dark:bg-sky-500/15 dark:border-sky-400/25 dark:text-sky-300 dark:hover:bg-sky-500/25"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>VMRC 콘솔</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
              title={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="h-7 px-2 rounded-md border inline-flex items-center gap-1.5 text-xs font-medium transition-colors bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#171a20] dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-[#20252e]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden lg:inline">라이트</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-slate-600" />
                  <span className="hidden lg:inline">다크</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTasksDrawer}
              aria-label={tasksDrawerOpen ? '최근 태스크 패널 접기' : '최근 태스크 패널 펼치기'}
              aria-pressed={tasksDrawerOpen}
              title="최근 태스크 표시 전환"
              className={`h-7 w-7 rounded-md border inline-flex items-center justify-center transition-colors ${
                tasksDrawerOpen
                  ? 'bg-sky-500/10 border-sky-500/30 text-sky-600 dark:bg-white/[0.08] dark:border-white/15 dark:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-[#171a20] dark:border-white/[0.08] dark:text-slate-400 dark:hover:bg-[#20252e]'
              }`}
            >
              <ListTodo className="w-3.5 h-3.5" />
            </button>

            {/* Notifications Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                aria-label={`알림 ${unreadCount}건 열기`}
                aria-expanded={notificationsOpen}
                className="relative h-7 w-7 rounded-md border inline-flex items-center justify-center transition-colors bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-[#171a20] dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-[#20252e]"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-80 rounded-lg border shadow-xl bg-white border-slate-200 dark:bg-[#171b22] dark:border-white/10 overflow-hidden z-50">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/[0.07] flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      클러스터 알림 ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => setUnreadCount(0)}
                      className="text-[11px] text-sky-600 hover:underline dark:text-sky-400"
                    >
                      모두 읽음
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-72 overflow-y-auto no-scrollbar">
                    {PORTAL_NOTIFICATIONS.map((n) => (
                      <div key={n.id} className="px-3.5 py-2.5 flex items-start gap-2.5">
                        {n.severity === 'warn' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-100">
                            {n.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {n.detail}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                            {n.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Menu */}
            <div ref={userRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                className="h-7 px-2.5 rounded-md border inline-flex items-center gap-1.5 text-xs font-medium transition-colors bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#171a20] dark:border-white/[0.08] dark:text-slate-200 dark:hover:bg-[#20252e]"
              >
                <User className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>사용자</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-48 py-1 rounded-lg border shadow-xl bg-white border-slate-200 text-slate-800 dark:bg-[#171b22] dark:border-white/10 dark:text-slate-200 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.07]">
                    <div className="text-xs font-semibold">admin (root@pam)</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      klic-dj-lta3 · 클러스터 관리자
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onSelectNav('settings');
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    포탈 환경 설정
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onSelectNav('vmrc');
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    VMRC 원격 콘솔 전환
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Portal Screen */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
