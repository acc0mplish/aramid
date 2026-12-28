import React from 'react';
import {
  Shield,
  User,
  MonitorPlay,
  Plus,
  X,
  AppWindow,
} from 'lucide-react';
import type { WorkspaceBottomTab } from '../utils/userPortalState';

interface WorkspaceTabBarProps {
  tabs: WorkspaceBottomTab[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onAddTab: () => void;
  onCloseTab: (tabId: string) => void;
}

function getTabTooltip(tab: WorkspaceBottomTab): string {
  if (tab.kind === 'admin-portal') return '관리자 포탈 · KLIC Aramid';
  if (tab.kind === 'user-portal') return '사용자 포탈 · Aramid Portal';
  if (tab.kind === 'vmrc') return 'VMRC 원격 콘솔';
  return `${tab.label} · 사용자 포탈`;
}

export function WorkspaceTabBar({
  tabs,
  activeTabId,
  onSelectTab,
  onAddTab,
  onCloseTab,
}: WorkspaceTabBarProps) {
  function renderTabIcon(kind: WorkspaceBottomTab['kind'], active: boolean) {
    const cls = `w-3.5 h-3.5 shrink-0 ${
      active
        ? 'text-blue-600 dark:text-sky-400'
        : 'text-slate-400 dark:text-slate-500'
    }`;
    if (kind === 'admin-portal') return <Shield className={cls} />;
    if (kind === 'user-portal') return <User className={cls} />;
    if (kind === 'vmrc') return <MonitorPlay className={cls} />;
    return <AppWindow className={cls} />;
  }

  return (
    <footer
      aria-label="포탈 화면 전환 하단 탭"
      data-testid="bottom-workspace-tabs"
      className="h-9 px-2.5 flex items-center border-t select-none shrink-0 z-40 bg-[#f8fafc] border-slate-200/90 text-slate-600 dark:bg-[#0a0c10] dark:border-white/[0.08] dark:text-slate-400"
    >
      <div
        role="tablist"
        aria-label="열린 포탈 화면 탭"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              className={`h-7 rounded-md inline-flex items-center transition-colors shrink-0 border ${
                isActive
                  ? 'bg-white border-slate-300/90 text-slate-900 font-semibold shadow-2xs dark:bg-[#171b23] dark:border-white/15 dark:text-white'
                  : 'bg-transparent border-transparent text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-200'
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                title={getTabTooltip(tab)}
                onClick={() => onSelectTab(tab.id)}
                className={`h-full inline-flex items-center gap-1.5 text-[12px] whitespace-nowrap ${
                  tab.pinned ? 'px-2.5' : 'pl-2.5 pr-1.5'
                }`}
              >
                {renderTabIcon(tab.kind, isActive)}
                <span>{tab.label}</span>
              </button>

              {!tab.pinned && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  aria-label={`${tab.label} 탭 닫기`}
                  className="mr-1 p-0.5 rounded hover:bg-slate-200 dark:hover:bg-white/15 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        <span
          aria-hidden="true"
          className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-white/10 shrink-0"
        />

        <button
          type="button"
          onClick={onAddTab}
          aria-label="새화면 추가"
          title="새 사용자 포탈 화면 열기"
          className="h-7 px-2 rounded-md inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>새화면</span>
        </button>
      </div>
    </footer>
  );
}
