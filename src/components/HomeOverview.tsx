import React, { useState } from 'react';
import { Plus, Play, Server, Laptop } from 'lucide-react';
import { OsHeaderGlyph } from './OsIcons';
import {
  getPowerStateLabelKo,
  type PowerState,
  type VirtualMachine,
} from '../utils/vmState';

interface HomeOverviewProps {
  vms: VirtualMachine[];
  onSelectVm: (vmId: string) => void;
  onToggleVmPower: (vmId: string) => void;
  onOpenCreateVm: () => void;
}

export function HomeOverview({
  vms,
  onSelectVm,
  onToggleVmPower,
  onOpenCreateVm,
}: HomeOverviewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | PowerState>('all');

  const filtered =
    statusFilter === 'all'
      ? vms
      : vms.filter((vm) => vm.powerState === statusFilter);

  const runningCount = vms.filter((v) => v.powerState === 'poweredOn').length;
  const totalRamAllocated = vms
    .filter((v) => v.powerState === 'poweredOn')
    .reduce((acc, v) => acc + v.hardware.memoryGb, 0);

  return (
    <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/[0.07]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            워크스테이션 전체 가상 머신 요약
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            총 {vms.length}개 인스턴스 · 실행 중 {runningCount}개 · 활성 할당 메모리 {totalRamAllocated} GB
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#20242c]">
            {(
              [
                { key: 'all', label: '전체' },
                { key: 'poweredOn', label: '전원 켜짐' },
                { key: 'suspended', label: '일시 중지됨' },
                { key: 'poweredOff', label: '전원 꺼짐' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.key
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2f3541] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenCreateVm}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>새 가상 머신</span>
          </button>
        </div>
      </div>

      {/* Table View of VMs */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400">
              <th className="py-2.5 pr-4 font-medium">가상 머신 이름</th>
              <th className="py-2.5 px-4 font-medium">위치</th>
              <th className="py-2.5 px-4 font-medium">상태</th>
              <th className="py-2.5 px-4 font-medium text-right">CPU</th>
              <th className="py-2.5 px-4 font-medium text-right">메모리</th>
              <th className="py-2.5 px-4 font-medium">기본 IP</th>
              <th className="py-2.5 pl-4 font-medium text-right">동작</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.05]">
            {filtered.map((vm) => (
              <tr
                key={vm.id}
                className="hover:bg-slate-100/80 dark:hover:bg-white/[0.03] transition-colors"
              >
                <td className="py-2.5 pr-4">
                  <button
                    type="button"
                    onClick={() => onSelectVm(vm.id)}
                    className="flex items-center gap-2.5 font-semibold text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 text-left"
                  >
                    <OsHeaderGlyph osFamily={vm.osFamily} className="w-4 h-4 shrink-0" />
                    <span>{vm.name}</span>
                  </button>
                </td>
                <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    {vm.group === 'local' ? (
                      <>
                        <Laptop className="w-3.5 h-3.5" />
                        <span>내 컴퓨터</span>
                      </>
                    ) : (
                      <>
                        <Server className="w-3.5 h-3.5" />
                        <span>vCenter</span>
                      </>
                    )}
                  </span>
                </td>
                <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                  {getPowerStateLabelKo(vm.powerState)}
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {vm.metrics.cpuPercent}%
                </td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {vm.hardware.memoryGb} GB
                </td>
                <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {vm.ipAddresses[0] ?? '-'}
                </td>
                <td className="py-2.5 pl-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectVm(vm.id)}
                      className="px-2.5 py-1 rounded border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
                    >
                      대시보드 열기
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleVmPower(vm.id)}
                      aria-label={`${vm.name} ${
                        vm.powerState === 'poweredOn' ? '전원 끄기' : '전원 켜기'
                      }`}
                      className="p-1.5 rounded border border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
                    >
                      <Play className="w-3 h-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-14 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              선택한 조건에 해당하는 가상 머신이 없습니다.
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-200 text-slate-800 dark:bg-white/10 dark:text-slate-200"
            >
              전체 목록 보기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
