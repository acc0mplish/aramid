import React, { useState, useRef, useEffect } from 'react';
import {
  Pause,
  Play,
  ChevronDown,
  History,
  RotateCcw,
  Settings,
  PanelLeft,
  PanelRightOpen,
  Maximize2,
  ExternalLink,
  Scan,
  EyeOff,
  TerminalSquare,
  Sun,
  Moon,
  Minus,
  Square,
  X,
  KeyRound,
  Power,
  RefreshCw,
} from 'lucide-react';
import { WorkstationAppIcon } from './OsIcons';
import type { ConsoleDisplayMode, VirtualMachine } from '../utils/vmState';

interface TopMenuBarProps {
  activeVm: VirtualMachine | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  consoleMode: ConsoleDisplayMode;
  onChangeConsoleMode: (mode: ConsoleDisplayMode) => void;
  stretchDisplay: boolean;
  onToggleStretchDisplay: () => void;
  privacyMask: boolean;
  onTogglePrivacyMask: () => void;
  terminalOpen: boolean;
  onToggleTerminal: () => void;
  onTogglePower: () => void;
  onSuspendVm: () => void;
  onRestartVm: () => void;
  onSendCtrlAltDel: () => void;
  onOpenSettings: () => void;
  onOpenSnapshots: () => void;
  onOpenCreateVm: () => void;
  onGoHome: () => void;
  onShowAbout: () => void;
  embedded?: boolean;
}

type MenuKey = 'file' | 'edit' | 'view' | 'vm' | 'tabs' | 'about' | 'power' | null;

export function TopMenuBar({
  activeVm,
  theme,
  onToggleTheme,
  sidebarOpen,
  onToggleSidebar,
  consoleMode,
  onChangeConsoleMode,
  stretchDisplay,
  onToggleStretchDisplay,
  privacyMask,
  onTogglePrivacyMask,
  terminalOpen,
  onToggleTerminal,
  onTogglePower,
  onSuspendVm,
  onRestartVm,
  onSendCtrlAltDel,
  onOpenSettings,
  onOpenSnapshots,
  onOpenCreateVm,
  onGoHome,
  onShowAbout,
  embedded = false,
}: TopMenuBarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isPoweredOn = activeVm?.powerState === 'poweredOn';

  const menuDefinitions: {
    key: Exclude<MenuKey, null | 'power'>;
    label: string;
    items: { label: string; shortcut?: string; action: () => void; disabled?: boolean }[];
  }[] = [
    {
      key: 'file',
      label: '파일',
      items: [
        { label: '새 가상 머신 만들기...', shortcut: 'Ctrl+N', action: onOpenCreateVm },
        { label: '홈 요약 화면 열기', shortcut: 'Alt+H', action: onGoHome },
      ],
    },
    {
      key: 'edit',
      label: '편집',
      items: [
        {
          label: '가상 머신 설정 편집...',
          shortcut: 'Ctrl+D',
          action: onOpenSettings,
          disabled: !activeVm,
        },
      ],
    },
    {
      key: 'view',
      label: '보기',
      items: [
        {
          label: sidebarOpen ? '라이브러리 사이드바 숨기기' : '라이브러리 사이드바 표시',
          action: onToggleSidebar,
        },
        {
          label:
            consoleMode === 'workspace'
              ? '기본 분할 화면 복원'
              : '콘솔 — 사이드바 제외 화면',
          action: () =>
            onChangeConsoleMode(consoleMode === 'workspace' ? 'split' : 'workspace'),
          disabled: !activeVm,
        },
        {
          label: '콘솔 — 전체화면',
          shortcut: 'F11',
          action: () => onChangeConsoleMode('fullscreen'),
          disabled: !activeVm,
        },
        {
          label:
            consoleMode === 'detached'
              ? '외부 분리 창 대시보드로 도킹'
              : '콘솔 — 외부 분리 화면',
          action: () =>
            onChangeConsoleMode(consoleMode === 'detached' ? 'split' : 'detached'),
          disabled: !activeVm,
        },
        {
          label: theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환',
          action: onToggleTheme,
        },
      ],
    },
    {
      key: 'vm',
      label: 'VM',
      items: [
        {
          label: isPoweredOn ? '전원 끄기' : '전원 켜기',
          action: onTogglePower,
          disabled: !activeVm,
        },
        {
          label: '일시 중지',
          action: onSuspendVm,
          disabled: !activeVm || !isPoweredOn,
        },
        {
          label: '게스트 다시 시작',
          action: onRestartVm,
          disabled: !activeVm,
        },
        {
          label: '스냅샷 관리 및 생성...',
          action: onOpenSnapshots,
          disabled: !activeVm,
        },
        {
          label: 'Ctrl+Alt+Del 전송',
          action: onSendCtrlAltDel,
          disabled: !activeVm || !isPoweredOn,
        },
      ],
    },
    {
      key: 'tabs',
      label: '탭',
      items: [
        { label: '홈 탭으로 이동', action: onGoHome },
        {
          label: terminalOpen ? '내장 터미널 닫기' : '내장 터미널 열기',
          action: onToggleTerminal,
          disabled: !activeVm,
        },
      ],
    },
    {
      key: 'about',
      label: '정보',
      items: [{ label: 'VM 워크스테이션 대시보드 정보', action: onShowAbout }],
    },
  ];

  return (
    <header
      ref={barRef}
      className="h-9 flex items-center justify-between px-3 select-none border-b bg-[#f8fafc] border-slate-200/90 text-slate-700 dark:bg-[#090a0d] dark:border-white/[0.06] dark:text-slate-300 shrink-0 z-30"
    >
      {/* Left: App Icon + Menu Bar + Hardware Toolbar */}
      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="홈 화면으로 이동"
          className="flex items-center justify-center w-6 h-6 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors mr-1 shrink-0"
        >
          <WorkstationAppIcon className="w-4 h-4" />
        </button>

        {/* Top Menu Items */}
        <nav aria-label="상단 주 메뉴" className="flex items-center gap-0.5 text-xs">
          {menuDefinitions.map((menu) => (
            <div key={menu.key} className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === menu.key ? null : menu.key)}
                aria-expanded={openMenu === menu.key}
                className={`px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 ${
                  openMenu === menu.key
                    ? 'bg-slate-200 text-slate-900 dark:bg-white/10 dark:text-white'
                    : 'hover:bg-slate-200/60 hover:text-slate-900 dark:hover:bg-white/[0.07] dark:hover:text-white'
                }`}
              >
                {menu.label}
              </button>

              {openMenu === menu.key && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-1 w-52 py-1 rounded-lg border shadow-lg bg-white border-slate-200 text-slate-800 dark:bg-[#1b1f26] dark:border-white/10 dark:text-slate-200 z-50"
                >
                  {menu.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onClick={() => {
                        setOpenMenu(null);
                        item.action();
                      }}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-left hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 disabled:pointer-events-none transition-colors"
                    >
                      <span>{item.label}</span>
                      {item.shortcut && (
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                          {item.shortcut}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <span className="h-3.5 w-px bg-slate-300 dark:bg-white/10 mx-1.5 shrink-0" aria-hidden="true" />

        {/* Power / Pause Combo */}
        <div className="relative flex items-center">
          <button
            type="button"
            disabled={!activeVm}
            onClick={isPoweredOn ? onSuspendVm : onTogglePower}
            title={isPoweredOn ? '가상 머신 일시 중지' : '가상 머신 시작'}
            aria-label={isPoweredOn ? '가상 머신 일시 중지' : '가상 머신 시작'}
            className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-40 transition-colors"
          >
            {isPoweredOn ? (
              <Pause className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
            )}
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={() => setOpenMenu(openMenu === 'power' ? null : 'power')}
            aria-label="전원 작업 메뉴 열기"
            aria-expanded={openMenu === 'power'}
            className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 disabled:opacity-40 transition-colors"
          >
            <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400" />
          </button>

          {openMenu === 'power' && activeVm && (
            <div
              role="menu"
              className="absolute left-0 top-full mt-1 w-44 py-1 rounded-lg border shadow-lg bg-white border-slate-200 text-slate-800 dark:bg-[#1b1f26] dark:border-white/10 dark:text-slate-200 z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onTogglePower();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <Power className="w-3.5 h-3.5" />
                <span>{isPoweredOn ? '전원 끄기' : '전원 켜기'}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={!isPoweredOn}
                onClick={() => {
                  setOpenMenu(null);
                  onSuspendVm();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>일시 중지</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpenMenu(null);
                  onRestartVm();
                }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>게스트 다시 시작</span>
              </button>
            </div>
          )}
        </div>

        <span className="h-3.5 w-px bg-slate-300 dark:bg-white/10 mx-1.5 shrink-0" aria-hidden="true" />

        {/* Snapshot & Settings Group */}
        <div className="hidden sm:flex items-center gap-0.5">
          <button
            type="button"
            disabled={!activeVm || !isPoweredOn}
            onClick={onSendCtrlAltDel}
            title="게스트에 Ctrl+Alt+Del 전송"
            aria-label="게스트에 Ctrl+Alt+Del 전송"
            className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 disabled:opacity-40 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={onOpenSnapshots}
            title="스냅샷 찍기 및 관리"
            aria-label="스냅샷 찍기 및 관리"
            className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 disabled:opacity-40 transition-colors"
          >
            <History className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={onOpenSnapshots}
            title="이전 스냅샷으로 복원"
            aria-label="이전 스냅샷으로 복원"
            className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 disabled:opacity-40 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={onOpenSettings}
            title="가상 머신 설정 편집"
            aria-label="상단 가상 머신 설정 열기"
            className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 disabled:opacity-40 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          <span className="h-3.5 w-px bg-slate-300 dark:bg-white/10 mx-1.5 shrink-0" aria-hidden="true" />

          {/* Layout & Display Group */}
          <button
            type="button"
            onClick={onToggleSidebar}
            title={sidebarOpen ? '사이드바 숨기기' : '사이드바 표시'}
            aria-label={sidebarOpen ? '사이드바 숨기기' : '사이드바 표시'}
            aria-pressed={sidebarOpen}
            className={`p-1.5 rounded transition-colors ${
              sidebarOpen
                ? 'text-sky-600 bg-sky-500/15 dark:text-sky-400 dark:bg-sky-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <PanelLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={() =>
              onChangeConsoleMode(consoleMode === 'workspace' ? 'split' : 'workspace')
            }
            title={
              consoleMode === 'workspace'
                ? '기본 분할 화면 복원'
                : '사이드바 제외 화면으로 콘솔 확대'
            }
            aria-label={
              consoleMode === 'workspace'
                ? '기본 분할 화면 복원'
                : '사이드바 제외 화면으로 콘솔 확대'
            }
            aria-pressed={consoleMode === 'workspace'}
            className={`p-1.5 rounded transition-colors disabled:opacity-40 ${
              consoleMode === 'workspace'
                ? 'text-sky-600 bg-sky-500/15 dark:text-sky-400 dark:bg-sky-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <PanelRightOpen className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={() =>
              onChangeConsoleMode(consoleMode === 'fullscreen' ? 'split' : 'fullscreen')
            }
            title="콘솔 전체화면"
            aria-label="콘솔 전체화면"
            aria-pressed={consoleMode === 'fullscreen'}
            className={`p-1.5 rounded transition-colors disabled:opacity-40 ${
              consoleMode === 'fullscreen'
                ? 'text-sky-600 bg-sky-500/15 dark:text-sky-400 dark:bg-sky-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={() =>
              onChangeConsoleMode(consoleMode === 'detached' ? 'split' : 'detached')
            }
            title={
              consoleMode === 'detached'
                ? '외부 분리 창 도킹'
                : '콘솔 외부 분리 화면 열기'
            }
            aria-label={
              consoleMode === 'detached'
                ? '외부 분리 창 도킹'
                : '콘솔 외부 분리 화면 열기'
            }
            aria-pressed={consoleMode === 'detached'}
            className={`p-1.5 rounded transition-colors disabled:opacity-40 ${
              consoleMode === 'detached'
                ? 'text-sky-600 bg-sky-500/15 dark:text-sky-400 dark:bg-sky-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={onToggleStretchDisplay}
            title="게스트 디스플레이 비율 자동 맞춤"
            aria-label="게스트 디스플레이 비율 자동 맞춤"
            aria-pressed={stretchDisplay}
            className={`p-1.5 rounded transition-colors disabled:opacity-40 ${
              stretchDisplay
                ? 'text-sky-600 bg-sky-500/15 dark:text-sky-400 dark:bg-sky-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeVm}
            onClick={onTogglePrivacyMask}
            title="콘솔 화면 프라이버시 가림막"
            aria-label="콘솔 화면 프라이버시 가림막"
            aria-pressed={privacyMask}
            className={`p-1.5 rounded transition-colors disabled:opacity-40 ${
              privacyMask
                ? 'text-amber-600 bg-amber-500/15 dark:text-amber-400 dark:bg-amber-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>

          <span className="h-3.5 w-px bg-slate-300 dark:bg-white/10 mx-1.5 shrink-0" aria-hidden="true" />

          <button
            type="button"
            disabled={!activeVm}
            onClick={onToggleTerminal}
            title="내장 콘솔 터미널 열기"
            aria-label="내장 콘솔 터미널 열기"
            aria-pressed={terminalOpen}
            className={`p-1.5 rounded transition-colors disabled:opacity-40 ${
              terminalOpen
                ? 'text-sky-600 bg-sky-500/15 dark:text-sky-400 dark:bg-sky-500/15'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
            }`}
          >
            <TerminalSquare className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Light / Dark Theme Switcher + Window Frame Controls (Hidden when embedded in PortalShell) */}
      {!embedded && (
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 bg-white border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-[#181c23] dark:border-white/10 dark:text-slate-200 dark:hover:bg-[#222832]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>라이트 모드</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span>다크 모드</span>
              </>
            )}
          </button>

          {/* Window Controls */}
          <div className="hidden md:flex items-center gap-0.5 text-slate-400 dark:text-slate-500 ml-1">
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="창 최소화 동작"
              title="사이드바 접기/펴기"
              className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              disabled={!activeVm}
              onClick={() =>
                onChangeConsoleMode(consoleMode === 'fullscreen' ? 'split' : 'fullscreen')
              }
              aria-label="창 최대화 전환"
              title="콘솔 전체화면 전환"
              className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-40 transition-colors"
            >
              <Square className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              onClick={onGoHome}
              aria-label="홈으로 돌아가기"
              title="홈 화면"
              className="p-1.5 rounded hover:bg-rose-500/15 hover:text-rose-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
