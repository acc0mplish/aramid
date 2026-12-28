import React, { useState, useRef, useEffect } from 'react';
import {
  Maximize2,
  Minimize2,
  PanelRightClose,
  X,
  GripHorizontal,
} from 'lucide-react';
import { OsHeaderGlyph } from './OsIcons';
import { GuestConsole } from './GuestConsole';
import {
  clampDetachedRect,
  getPowerStateLabelKo,
  type ConsoleDisplayMode,
  type DetachedWindowRect,
  type VirtualMachine,
} from '../utils/vmState';

interface DetachedConsoleWindowProps {
  vm: VirtualMachine;
  rect: DetachedWindowRect;
  onChangeRect: (next: DetachedWindowRect) => void;
  stretchDisplay: boolean;
  privacyMask: boolean;
  onDisablePrivacyMask: () => void;
  terminalOpen: boolean;
  onCloseTerminal: () => void;
  onTogglePower: () => void;
  onToggleBootStage: () => void;
  onChangeConsoleMode: (mode: ConsoleDisplayMode) => void;
}

export function DetachedConsoleWindow({
  vm,
  rect,
  onChangeRect,
  stretchDisplay,
  privacyMask,
  onDisablePrivacyMask,
  terminalOpen,
  onCloseTerminal,
  onTogglePower,
  onToggleBootStage,
  onChangeConsoleMode,
}: DetachedConsoleWindowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const interactionRef = useRef<{
    startX: number;
    startY: number;
    initial: DetachedWindowRect;
  } | null>(null);

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    function handlePointerMove(e: PointerEvent) {
      if (!interactionRef.current) return;
      const dx = e.clientX - interactionRef.current.startX;
      const dy = e.clientY - interactionRef.current.startY;
      const { initial } = interactionRef.current;

      if (isDragging) {
        onChangeRect(
          clampDetachedRect(
            {
              ...initial,
              x: initial.x + dx,
              y: initial.y + dy,
            },
            window.innerWidth,
            window.innerHeight
          )
        );
      } else if (isResizing) {
        onChangeRect(
          clampDetachedRect(
            {
              ...initial,
              width: initial.width + dx,
              height: initial.height + dy,
            },
            window.innerWidth,
            window.innerHeight
          )
        );
      }
    }

    function handlePointerUp() {
      setIsDragging(false);
      setIsResizing(false);
      interactionRef.current = null;
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, isResizing, onChangeRect]);

  function startDrag(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest('button')) return;
    interactionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initial: rect,
    };
    setIsDragging(true);
  }

  function startResize(e: React.PointerEvent) {
    e.stopPropagation();
    interactionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initial: rect,
    };
    setIsResizing(true);
  }

  return (
    <section
      aria-label={`${vm.name} 외부 분리 콘솔 창`}
      data-testid="detached-console-window"
      style={{
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      }}
      className="fixed z-40 flex flex-col rounded-xl overflow-hidden shadow-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#14171d] ring-1 ring-black/15 dark:ring-black/50"
    >
      {/* Draggable External Window Titlebar */}
      <div
        onPointerDown={startDrag}
        className="h-10 px-3 flex items-center justify-between gap-2 select-none cursor-grab active:cursor-grabbing border-b bg-slate-100 border-slate-200 text-slate-800 dark:bg-[#1a1e26] dark:border-white/10 dark:text-slate-100 shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <OsHeaderGlyph osFamily={vm.osFamily} className="w-3.5 h-3.5 shrink-0" />
          <span className="text-xs font-semibold truncate">{vm.name}</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
            · 외부 분리 화면 ({getPowerStateLabelKo(vm.powerState)})
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onChangeConsoleMode('workspace')}
            title="사이드바 제외 화면으로 전환"
            aria-label="분리 창에서 사이드바 제외 화면으로 전환"
            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeConsoleMode('fullscreen')}
            title="전체화면으로 전환"
            aria-label="분리 창에서 전체화면으로 전환"
            className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeConsoleMode('split')}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
          >
            <Minimize2 className="w-3 h-3" />
            <span>대시보드로 도킹</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeConsoleMode('split')}
            aria-label="외부 분리 창 닫고 대시보드로 복귀"
            title="닫기 (도킹)"
            className="p-1.5 rounded hover:bg-rose-500/15 hover:text-rose-500 text-slate-500 dark:text-slate-400 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Console Body */}
      <div className="flex-1 min-h-0 p-2 bg-black flex flex-col">
        <GuestConsole
          vm={vm}
          consoleMode="detached"
          hideModeBar
          stretchDisplay={stretchDisplay || true}
          privacyMask={privacyMask}
          onDisablePrivacyMask={onDisablePrivacyMask}
          terminalOpen={terminalOpen}
          onCloseTerminal={onCloseTerminal}
          onTogglePower={onTogglePower}
          onToggleBootStage={onToggleBootStage}
          onChangeConsoleMode={onChangeConsoleMode}
        />
      </div>

      {/* Bottom-right resize handle */}
      <button
        type="button"
        onPointerDown={startResize}
        aria-label="외부 분리 창 크기 조절"
        title="드래그하여 창 크기 조절"
        className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-0.5 text-slate-400/70 hover:text-sky-400"
      >
        <svg viewBox="0 0 12 12" className="w-3 h-3" fill="none" aria-hidden="true">
          <path d="M11 3L3 11M11 7L7 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
    </section>
  );
}
