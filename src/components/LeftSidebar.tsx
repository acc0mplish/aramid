import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { VmTreeItemIcon } from './OsIcons';
import type { VirtualMachine } from '../utils/vmState';

interface LeftSidebarProps {
  vms: VirtualMachine[];
  activeTabId: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeTagFilter: string | null;
  onClearTagFilter: () => void;
  onSelectVm: (vmId: string) => void;
}

export function LeftSidebar({
  vms,
  activeTabId,
  searchQuery,
  onSearchChange,
  activeTagFilter,
  onClearTagFilter,
  onSelectVm,
}: LeftSidebarProps) {
  const [localExpanded, setLocalExpanded] = useState(true);
  const [vcenterExpanded, setVcenterExpanded] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  const localVms = vms.filter((vm) => vm.group === 'local');
  const vcenterVms = vms.filter((vm) => vm.group === 'vcenter');

  return (
    <aside
      aria-label="가상 머신 라이브러리"
      className="w-[clamp(180px,16vw,236px)] shrink-0 flex flex-col select-none border-r bg-[#f1f5f9] border-slate-200/90 text-slate-800 dark:bg-[#090a0d] dark:border-white/[0.04] dark:text-slate-300 overflow-y-auto no-scrollbar"
    >
      {/* Search Toggle / Input Header */}
      <div className="px-2.5 pt-2.5 pb-1">
        {searchOpen || searchQuery ? (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md border bg-white border-slate-300 dark:bg-[#16191e] dark:border-white/10">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="가상 머신 또는 IP 검색..."
              aria-label="가상 머신 검색"
              autoFocus
              className="w-full bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setSearchOpen(false);
              }}
              aria-label="검색 닫기"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setLocalExpanded((prev) => !prev)}
              aria-expanded={localExpanded}
              className="flex items-center gap-1.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white transition-colors"
            >
              {localExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span>내 컴퓨터</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="가상 머신 검색 열기"
              title="가상 머신 검색"
              className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {activeTagFilter && (
          <div className="mt-1.5 flex items-center justify-between px-2 py-1 rounded text-[11px] bg-sky-500/10 text-sky-700 dark:text-sky-300">
            <span>태그 필터: {activeTagFilter}</span>
            <button
              type="button"
              onClick={onClearTagFilter}
              aria-label="태그 필터 해제"
              className="hover:underline font-medium"
            >
              해제
            </button>
          </div>
        )}
      </div>

      {/* Group 1: 내 컴퓨터 */}
      <div className="px-2 pb-2">
        {(searchOpen || searchQuery) && (
          <button
            type="button"
            onClick={() => setLocalExpanded((prev) => !prev)}
            aria-expanded={localExpanded}
            className="w-full flex items-center gap-1.5 px-1 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {localExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>내 컴퓨터</span>
          </button>
        )}

        {localExpanded && (
          <div className="mt-0.5 space-y-0.5">
            {localVms.map((vm) => {
              const isSelected = activeTabId === vm.id;
              return (
                <button
                  key={vm.id}
                  type="button"
                  onClick={() => onSelectVm(vm.id)}
                  className={`w-full flex items-center gap-2.5 pl-4 pr-2.5 py-1 rounded-md text-xs text-left transition-colors ${
                    isSelected
                      ? 'bg-slate-200/90 text-slate-950 font-semibold dark:bg-[#262930] dark:text-white'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-200'
                  }`}
                >
                  <VmTreeItemIcon osFamily={vm.osFamily} powerState={vm.powerState} />
                  <span className="truncate">{vm.name}</span>
                </button>
              );
            })}
            {localVms.length === 0 && (
              <p className="pl-5 py-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                일치하는 항목 없음
              </p>
            )}
          </div>
        )}
      </div>

      {/* Group 2: vCenter - 192.168.1.5 */}
      <div className="px-2 pt-1 pb-4">
        <button
          type="button"
          onClick={() => setVcenterExpanded((prev) => !prev)}
          aria-expanded={vcenterExpanded}
          className="w-full flex items-center gap-1.5 px-0.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white transition-colors"
        >
          {vcenterExpanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span className="truncate tabular-nums">vCenter - 192.168.1.5</span>
        </button>

        {vcenterExpanded && (
          <div className="mt-0.5 space-y-0.5">
            {vcenterVms.map((vm) => {
              const isSelected = activeTabId === vm.id;
              return (
                <button
                  key={vm.id}
                  type="button"
                  onClick={() => onSelectVm(vm.id)}
                  className={`w-full flex items-center gap-2.5 pl-4 pr-2.5 py-1 rounded-md text-xs text-left transition-colors ${
                    isSelected
                      ? 'bg-slate-200/90 text-slate-950 font-semibold dark:bg-[#262930] dark:text-white'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-200'
                  }`}
                >
                  <VmTreeItemIcon osFamily={vm.osFamily} powerState={vm.powerState} />
                  <span className="truncate">{vm.name}</span>
                </button>
              );
            })}
            {vcenterVms.length === 0 && (
              <p className="pl-5 py-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                일치하는 항목 없음
              </p>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
