import React, { useState } from 'react';
import {
  Play,
  Pause,
  Eye,
  Terminal,
  Send,
  LayoutPanelLeft,
  PanelRightOpen,
  Maximize2,
  ExternalLink,
} from 'lucide-react';
import { WindowsPerspectiveLogo, WindowsBootSpinner } from './OsIcons';
import type { ConsoleDisplayMode, VirtualMachine } from '../utils/vmState';

interface GuestConsoleProps {
  vm: VirtualMachine;
  consoleMode: ConsoleDisplayMode;
  hideModeBar?: boolean;
  stretchDisplay: boolean;
  privacyMask: boolean;
  onDisablePrivacyMask: () => void;
  terminalOpen: boolean;
  onCloseTerminal: () => void;
  onTogglePower: () => void;
  onToggleBootStage: () => void;
  onChangeConsoleMode: (mode: ConsoleDisplayMode) => void;
}

export function GuestConsole({
  vm,
  consoleMode,
  hideModeBar = false,
  stretchDisplay,
  privacyMask,
  onDisablePrivacyMask,
  terminalOpen,
  onCloseTerminal,
  onTogglePower,
  onToggleBootStage,
  onChangeConsoleMode,
}: GuestConsoleProps) {
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([
    `[${vm.name}] 가상 직렬 콘솔 세션이 연결되었습니다.`,
    `네트워크 인터페이스 상태: ${vm.ipAddresses[0] ?? '없음'} (${vm.hardware.networkAdapter})`,
  ]);

  function handleRunCommand(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;

    let reply = `명령 실행 완료: ${trimmed}`;
    if (trimmed === 'help' || trimmed === '도움말') {
      reply = '사용 가능 명령어: ipconfig, status, reboot, clear';
    } else if (trimmed === 'ipconfig' || trimmed === 'ip') {
      reply = `IPv4/IPv6 주소: ${vm.ipAddresses.join(', ')}`;
    } else if (trimmed === 'status') {
      reply = `CPU: ${vm.metrics.cpuPercent}% | 메모리: ${vm.hardware.memoryGb}GB (${vm.metrics.memoryPercent}%) | 디스크: ${vm.hardware.nvmeDiskGb}GB`;
    } else if (trimmed === 'clear') {
      setCmdHistory([]);
      setCmdInput('');
      return;
    }

    setCmdHistory((prev) => [...prev, `> ${trimmed}`, reply]);
    setCmdInput('');
  }

  const isExpandedSurface =
    consoleMode === 'workspace' ||
    consoleMode === 'fullscreen' ||
    consoleMode === 'detached';

  const modeButtons: {
    mode: ConsoleDisplayMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { mode: 'split', label: '기본 분할', icon: LayoutPanelLeft },
    { mode: 'workspace', label: '사이드바 제외', icon: PanelRightOpen },
    { mode: 'fullscreen', label: '전체화면', icon: Maximize2 },
    { mode: 'detached', label: '외부 분리', icon: ExternalLink },
  ];

  return (
    <div
      className={`flex flex-col h-full min-h-0 ${
        isExpandedSurface ? 'pt-0' : 'justify-start pt-1 lg:pt-2'
      }`}
    >
      {!hideModeBar && (
        <div className="flex items-center justify-end gap-1.5 mb-2 shrink-0">
          <div
            role="group"
            aria-label="콘솔 화면 표시 모드"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border bg-slate-100/90 border-slate-200 dark:bg-[#1e222a] dark:border-white/[0.08]"
          >
            {modeButtons.map((item) => {
              const Icon = item.icon;
              const isActive = consoleMode === item.mode;
              return (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => onChangeConsoleMode(item.mode)}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-[#2d333f] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        data-testid="guest-console-viewport"
        className={`relative w-full overflow-hidden bg-black border border-slate-300/80 dark:border-white/[0.05] shadow-md select-none flex flex-col justify-between ${
          consoleMode === 'fullscreen'
            ? 'flex-1 min-h-0 rounded-none border-0'
            : consoleMode === 'detached'
            ? 'flex-1 min-h-0 rounded-lg border-0'
            : consoleMode === 'workspace'
            ? 'flex-1 min-h-0 rounded-xl'
            : stretchDisplay
            ? 'flex-1 min-h-0 rounded-xl'
            : 'aspect-[4/3] max-h-full min-h-[260px] rounded-xl'
        }`}
      >
        {/* Privacy Screen Overlay */}
        {privacyMask && (
          <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center gap-3 text-center px-6">
            <p className="text-sm font-medium text-slate-200">
              콘솔 화면 프라이버시 보호 모드가 켜져 있습니다
            </p>
            <button
              type="button"
              onClick={onDisablePrivacyMask}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>콘솔 화면 다시 표시</span>
            </button>
          </div>
        )}

        {/* Powered Off Screen */}
        {vm.powerState === 'poweredOff' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
              <Play className="w-6 h-6 text-slate-300 ml-0.5" />
            </div>
            <div>
              <p className="text-base font-medium text-slate-200">
                가상 머신의 전원이 꺼져 있습니다
              </p>
              <p className="text-xs text-slate-400 mt-1">
                전원을 켜서 게스트 운영 체제({vm.name})를 부팅하세요.
              </p>
            </div>
            <button
              type="button"
              onClick={onTogglePower}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>가상 머신 시작</span>
            </button>
          </div>
        )}

        {/* Suspended Screen */}
        {vm.powerState === 'suspended' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center bg-slate-950">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/20 flex items-center justify-center">
              <Pause className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <p className="text-base font-medium text-slate-100">일시 중지된 세션</p>
              <p className="text-xs text-slate-400 mt-1">
                메모리 상태({vm.hardware.memoryGb} GB)가 디스크에 보존되어 있습니다.
              </p>
            </div>
            <button
              type="button"
              onClick={onTogglePower}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>가상 머신 재개</span>
            </button>
          </div>
        )}

        {/* Powered On Screen */}
        {vm.powerState === 'poweredOn' && (
          <div className="relative flex-1 flex flex-col">
            {/* Windows 10 / 11 Boot Screen (Default for Windows 10 x64 matching screenshot!) */}
            {(vm.osFamily === 'windows10' || vm.osFamily === 'windows11') &&
              vm.consoleStage === 'booting' && (
                <div className="flex-1 flex flex-col items-center justify-between py-16 sm:py-20 px-6 bg-black">
                  <div className="flex-1 flex items-center justify-center">
                    <WindowsPerspectiveLogo
                      variant={vm.osFamily === 'windows11' ? 'win11' : 'win10'}
                      className="w-24 h-24 sm:w-28 sm:h-28"
                    />
                  </div>
                  <div className="flex flex-col items-center gap-3.5 pb-2">
                    <WindowsBootSpinner />
                    <p className="text-lg sm:text-[21px] font-normal tracking-tight text-slate-100">
                      준비 중
                    </p>
                  </div>
                </div>
              )}

            {/* Windows 10 / 11 Ready Lock Screen */}
            {(vm.osFamily === 'windows10' || vm.osFamily === 'windows11') &&
              vm.consoleStage === 'ready' && (
                <div className="flex-1 flex flex-col justify-between p-8 bg-gradient-to-br from-[#082f49] via-[#0c4a6e] to-[#020617] text-white">
                  <div className="text-xs text-sky-200/80 font-mono flex items-center justify-between">
                    <span>{vm.dnsName !== '알 수 없음' ? vm.dnsName : vm.name}</span>
                    <span>{vm.ipAddresses[0]}</span>
                  </div>
                  <div className="my-auto text-center space-y-2">
                    <div className="text-5xl sm:text-6xl font-light tabular-nums tracking-tight">
                      22:40
                    </div>
                    <div className="text-sm sm:text-base text-sky-100/90">
                      11월 19일 목요일 · 한국어 입력기(IME) 활성
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-sky-200/80">
                    <span>네트워크 연결됨 ({vm.hardware.networkAdapter})</span>
                    <button
                      type="button"
                      onClick={onToggleBootStage}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
                    >
                      부팅 화면 보기
                    </button>
                  </div>
                </div>
              )}

            {/* Ubuntu / Linux Guest Console */}
            {(vm.osFamily === 'ubuntu' || vm.osFamily === 'linux') && (
              <div className="flex-1 p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-200 bg-[#050608] overflow-y-auto">
                <p className="text-emerald-400">
                  [  OK  ] 다중 사용자 시스템 타겟 도달 완료 (Multi-User System).
                </p>
                <p className="text-emerald-400">
                  [  OK  ] OpenBSD Secure Shell 서버 시작됨.
                </p>
                <p className="text-slate-400 mt-2">
                  {vm.osFamily === 'ubuntu'
                    ? 'Ubuntu 24.04.1 LTS'
                    : 'VMware ESXi / Debian GNU/Linux 12'}{' '}
                  {vm.dnsName !== '알 수 없음' ? vm.dnsName : vm.id} tty1
                </p>
                <p className="text-slate-400">
                  할당 IP 주소: {vm.ipAddresses.join(' / ')}
                </p>
                <p className="mt-3 text-slate-100">
                  {vm.id.replace(/[^a-zA-Z0-9-]/g, '')} 로그인:{' '}
                  <span className="inline-block w-2 h-3.5 bg-slate-200 align-middle ml-0.5" />
                </p>
              </div>
            )}

            {/* Windows XP Legacy Console */}
            {vm.osFamily === 'windowsXp' && (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 bg-black text-white px-6">
                <div className="text-center">
                  <p className="text-xs text-slate-400 tracking-wide">Microsoft</p>
                  <p className="text-2xl font-bold tracking-tight">
                    Windows <span className="text-orange-400 font-semibold">XP</span>
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Professional 한국어판</p>
                </div>
                <div className="w-40 h-3 rounded border border-slate-600 p-0.5 overflow-hidden">
                  <div className="h-full w-1/3 bg-sky-500 rounded-xs" />
                </div>
              </div>
            )}

            {/* Subtle Console Mode Switch Pill on Hover (for Windows Boot <-> Desktop preview) */}
            {(vm.osFamily === 'windows10' || vm.osFamily === 'windows11') &&
              vm.consoleStage === 'booting' && (
                <button
                  type="button"
                  onClick={onToggleBootStage}
                  aria-label="부팅 완료 화면 미리보기 전환"
                  className="absolute top-3 right-3 opacity-0 hover:opacity-100 focus:opacity-100 px-2.5 py-1 rounded text-[11px] bg-white/10 text-slate-200 hover:bg-white/20 transition-opacity"
                >
                  잠금 화면 전환
                </button>
              )}
          </div>
        )}

        {/* Embedded Quick Serial Terminal Drawer */}
        {terminalOpen && (
          <div className="border-t border-white/15 bg-[#0c0f14] p-3 text-xs font-mono text-slate-200 z-20">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
              <div className="flex items-center gap-1.5 text-sky-400">
                <Terminal className="w-3.5 h-3.5" />
                <span>직렬 제어 콘솔 ({vm.name})</span>
              </div>
              <button
                type="button"
                onClick={onCloseTerminal}
                className="text-slate-400 hover:text-white text-[11px]"
              >
                닫기
              </button>
            </div>
            <div className="max-h-28 overflow-y-auto space-y-1 mb-2 text-[11.5px] text-slate-300">
              {cmdHistory.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <form onSubmit={handleRunCommand} className="flex items-center gap-2">
              <label htmlFor="vm-serial-cmd" className="text-emerald-400 shrink-0">
                $
              </label>
              <input
                id="vm-serial-cmd"
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder="명령어 입력 (예: status, ipconfig, help)"
                className="flex-1 bg-transparent text-white placeholder:text-slate-500 focus:outline-none text-xs"
              />
              <button
                type="submit"
                aria-label="명령 실행"
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-slate-200"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
