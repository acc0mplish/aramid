import React, { useState } from 'react';
import {
  Settings,
  Play,
  MemoryStick,
  Cpu,
  HardDrive,
  Disc,
  Globe,
  Usb,
  Volume2,
  Monitor,
  ShieldCheck,
  Copy,
  Check,
  Plus,
  Pencil,
  ExternalLink,
  Minimize2,
} from 'lucide-react';
import { OsHeaderGlyph } from './OsIcons';
import { GuestConsole } from './GuestConsole';
import {
  getPowerStateLabelKo,
  type ConsoleDisplayMode,
  type TagTone,
  type VirtualMachine,
} from '../utils/vmState';

interface VmDashboardPanelProps {
  vm: VirtualMachine;
  consoleMode: ConsoleDisplayMode;
  isDetachedForThisVm: boolean;
  onChangeConsoleMode: (mode: ConsoleDisplayMode) => void;
  onFocusDetachedWindow: () => void;
  stretchDisplay: boolean;
  privacyMask: boolean;
  onDisablePrivacyMask: () => void;
  terminalOpen: boolean;
  onCloseTerminal: () => void;
  activeTagFilter: string | null;
  onToggleTagFilter: (label: string) => void;
  onTogglePower: () => void;
  onOpenSettings: () => void;
  onUpdateNotes: (notes: string) => void;
  onAddTag: (label: string, tone: TagTone) => void;
  onToggleBootStage: () => void;
}

const TAG_TONE_CLASSES: Record<TagTone, string> = {
  red: 'bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-[#69272b] dark:text-[#fca5a5] dark:hover:bg-[#7d2f34]',
  amber:
    'bg-amber-100 text-amber-900 hover:bg-amber-200 dark:bg-[#633c1e] dark:text-[#fdba74] dark:hover:bg-[#784925]',
  blue: 'bg-sky-100 text-sky-900 hover:bg-sky-200 dark:bg-[#1e3a5f] dark:text-[#93c5fd] dark:hover:bg-[#254775]',
  purple:
    'bg-purple-100 text-purple-900 hover:bg-purple-200 dark:bg-[#43285c] dark:text-[#d8b4fe] dark:hover:bg-[#533272]',
  emerald:
    'bg-emerald-100 text-emerald-900 hover:bg-emerald-200 dark:bg-[#194734] dark:text-[#86efac] dark:hover:bg-[#205941]',
};

export function VmDashboardPanel({
  vm,
  consoleMode,
  isDetachedForThisVm,
  onChangeConsoleMode,
  onFocusDetachedWindow,
  stretchDisplay,
  privacyMask,
  onDisablePrivacyMask,
  terminalOpen,
  onCloseTerminal,
  activeTagFilter,
  onToggleTagFilter,
  onTogglePower,
  onOpenSettings,
  onUpdateNotes,
  onAddTag,
  onToggleBootStage,
}: VmDashboardPanelProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(vm.notes);
  const [addingTag, setAddingTag] = useState(false);
  const [newTagLabel, setNewTagLabel] = useState('');
  const [newTagTone, setNewTagTone] = useState<TagTone>('blue');

  const isPoweredOn = vm.powerState === 'poweredOn';
  const isWorkspaceConsole = consoleMode === 'workspace';

  function handleCopy(value: string) {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedText(value);
    setTimeout(() => {
      setCopiedText((curr) => (curr === value ? null : curr));
    }, 1600);
  }

  function handleSaveInlineNotes(e: React.FormEvent) {
    e.preventDefault();
    onUpdateNotes(notesDraft.trim() || '메모 없음');
    setEditingNotes(false);
  }

  function handleCreateTag(e: React.FormEvent) {
    e.preventDefault();
    if (!newTagLabel.trim()) return;
    onAddTag(newTagLabel.trim(), newTagTone);
    setNewTagLabel('');
    setAddingTag(false);
  }

  const hardwareRows = [
    {
      icon: MemoryStick,
      label: '메모리',
      value: `${vm.hardware.memoryGb} GB`,
    },
    {
      icon: Cpu,
      label: '프로세서 / 코어',
      value: `${vm.hardware.processors} / ${vm.hardware.coresPerProcessor}`,
    },
    {
      icon: HardDrive,
      label: 'NVMe 디스크',
      value: `${vm.hardware.nvmeDiskGb} GB`,
    },
    {
      icon: Disc,
      label: 'SATA DVD 디스크',
      value: vm.hardware.sataDvdIso,
    },
    {
      icon: Globe,
      label: '네트워크 어댑터',
      value: vm.hardware.networkAdapter,
    },
    {
      icon: Usb,
      label: 'USB 컨트롤러',
      value: vm.hardware.usbController,
    },
    {
      icon: Volume2,
      label: '사운드 카드',
      value: vm.hardware.soundCard,
    },
    {
      icon: Monitor,
      label: '디스플레이',
      value: vm.hardware.display,
    },
    {
      icon: ShieldCheck,
      label: 'TPM 칩',
      value: vm.hardware.tpmChip,
    },
  ];

  const metricRows = [
    { label: 'CPU', percent: vm.metrics.cpuPercent },
    { label: '메모리', percent: vm.metrics.memoryPercent },
    { label: '디스크', percent: vm.metrics.diskPercent },
  ];

  return (
    <div
      className={`flex-1 flex flex-col min-h-0 overflow-y-auto md:overflow-hidden no-scrollbar ${
        isWorkspaceConsole ? 'p-4' : 'px-4 sm:px-6 py-4'
      }`}
    >
      <div
        className={`grid gap-5 lg:gap-6 flex-1 min-h-0 ${
          isWorkspaceConsole
            ? 'grid-cols-1'
            : 'grid-cols-1 md:grid-cols-[clamp(220px,22vw,304px)_minmax(0,1fr)] md:items-stretch'
        }`}
      >
        {/* Left Details Column (Responsive Width & Independent Hidden Scroll) */}
        {!isWorkspaceConsole && (
          <div
            data-testid="vm-metrics-column"
            className="space-y-3.5 min-w-0 md:h-full md:overflow-y-auto no-scrollbar pb-4 pr-0.5"
          >
            {/* VM Title & Power State */}
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="inline-flex items-center gap-2 min-w-0">
                  <OsHeaderGlyph
                    osFamily={vm.osFamily}
                    className="w-5 h-5 text-slate-900 dark:text-white self-center shrink-0"
                  />
                  <h1 className="text-[clamp(17px,1.5vw,20px)] font-bold tracking-tight text-slate-900 dark:text-white truncate">
                    {vm.name}
                  </h1>
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  {getPowerStateLabelKo(vm.powerState)}
                </span>
              </div>

              {/* Primary Control Buttons */}
              <div className="mt-3 grid grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] gap-2">
                <button
                  type="button"
                  onClick={onTogglePower}
                  className="h-9 min-w-0 px-2.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap bg-slate-200/90 hover:bg-slate-300/80 text-slate-900 dark:bg-[#262b33] dark:hover:bg-[#313843] dark:text-white"
                >
                  {isPoweredOn ? (
                    <>
                      <span
                        className="w-2.5 h-2.5 rounded-[2px] bg-slate-900 dark:bg-white inline-block shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">전원 끄기</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span className="truncate">전원 켜기</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="h-9 min-w-0 px-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 border transition-colors whitespace-nowrap bg-white border-slate-300 text-slate-800 hover:bg-slate-50 dark:bg-transparent dark:border-[#343a44] dark:text-slate-200 dark:hover:bg-white/[0.04] dark:hover:border-[#49515f]"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span className="truncate">가상 머신 설정 편집</span>
                </button>
              </div>
            </div>

            {/* 성능 지표 (Performance Metrics — Responsive & Slim) */}
            <section aria-labelledby="section-metrics">
              <h2
                id="section-metrics"
                className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 mb-1.5"
              >
                성능 지표
              </h2>
              <div className="space-y-1.5">
                {metricRows.map((metric) => (
                  <div key={metric.label}>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">
                      {metric.label}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1 rounded-full bg-slate-200 dark:bg-[#3a3f47] overflow-hidden">
                        <div
                          className="h-full w-full rounded-full bg-slate-800 dark:bg-[#dce1e8] origin-left transition-transform duration-200"
                          style={{
                            transform: `scaleX(${Math.max(0, Math.min(100, metric.percent)) / 100})`,
                          }}
                        />
                      </div>
                      <span className="w-7 text-right text-[11px] tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                        {metric.percent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 가상 머신 하드웨어 (VM hardware) */}
            <section aria-labelledby="section-hardware">
              <h2
                id="section-hardware"
                className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 mb-1.5"
              >
                가상 머신 하드웨어
              </h2>
              <div className="space-y-0.5">
                {hardwareRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <button
                      key={row.label}
                      type="button"
                      onClick={onOpenSettings}
                      aria-label={`${row.label}: ${row.value} (클릭하여 편집)`}
                      className="w-full flex items-center justify-between gap-2 py-[3px] px-1.5 -mx-1.5 rounded-md text-xs hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors group"
                    >
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200 shrink-0">
                        <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-white transition-colors shrink-0" />
                        <span className="whitespace-nowrap">{row.label}</span>
                      </span>
                      <span className="min-w-0 flex-1 text-right text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                        {row.value}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 메모 (Notes) */}
            <section aria-labelledby="section-notes">
              <div className="flex items-center justify-between mb-0.5">
                <h2
                  id="section-notes"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  메모
                </h2>
                {!editingNotes && (
                  <button
                    type="button"
                    onClick={() => {
                      setNotesDraft(vm.notes);
                      setEditingNotes(true);
                    }}
                    aria-label="메모 편집"
                    className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>편집</span>
                  </button>
                )}
              </div>

              {editingNotes ? (
                <form onSubmit={handleSaveInlineNotes} className="space-y-2 mt-1">
                  <input
                    type="text"
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    aria-label="가상 머신 메모 입력"
                    autoFocus
                    className="w-full px-2.5 py-1.5 rounded-md text-xs border bg-white border-slate-300 text-slate-900 dark:bg-[#0f1217] dark:border-white/15 dark:text-slate-100 focus:outline-none focus:border-sky-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-2.5 py-1 rounded text-xs font-medium bg-sky-600 text-white hover:bg-sky-500"
                    >
                      저장
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNotes(false)}
                      className="px-2.5 py-1 rounded text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      취소
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                  {vm.notes}
                </p>
              )}
            </section>

            {/* IP 주소 (IP addresses) */}
            <section aria-labelledby="section-ips">
              <h2
                id="section-ips"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0.5"
              >
                IP 주소
              </h2>
              <div className="space-y-0">
                {vm.ipAddresses.map((ip) => (
                  <button
                    key={ip}
                    type="button"
                    onClick={() => handleCopy(ip)}
                    title="클릭하여 IP 주소 복사"
                    className="flex items-center gap-2 text-[11.5px] leading-[18px] tabular-nums text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
                  >
                    <span>{ip}</span>
                    {copiedText === ip && (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        복사됨
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* DNS 이름 (DNS Name) */}
            <section aria-labelledby="section-dns">
              <h2
                id="section-dns"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0.5"
              >
                DNS 이름
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {vm.dnsName}
              </p>
            </section>

            {/* 가상 머신 구성 (VM Configuration) */}
            <section aria-labelledby="section-config">
              <h2
                id="section-config"
                className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-0.5"
              >
                가상 머신 구성
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-[18px]">
                하드웨어 호환성: {vm.compatibility}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 leading-[18px]">
                <span className="truncate">{vm.configPath}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(vm.configPath)}
                  aria-label="구성 파일 경로 복사"
                  title="경로 복사"
                  className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0 transition-colors"
                >
                  {copiedText === vm.configPath ? (
                    <Check className="w-3 h-3 text-emerald-500" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            </section>

            {/* 태그 (Tags) */}
            <section aria-labelledby="section-tags">
              <div className="flex items-center justify-between mb-1.5">
                <h2
                  id="section-tags"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100"
                >
                  태그
                </h2>
                <button
                  type="button"
                  onClick={() => setAddingTag((prev) => !prev)}
                  aria-label="새 태그 추가"
                  className="inline-flex items-center gap-0.5 text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>추가</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {vm.tags.map((tag) => {
                  const isActive =
                    activeTagFilter?.toLowerCase() === tag.label.toLowerCase();
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => onToggleTagFilter(tag.label)}
                      aria-pressed={isActive}
                      title="클릭하여 이 태그로 가상 머신 필터링"
                      className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        TAG_TONE_CLASSES[tag.tone]
                      } ${isActive ? 'ring-2 ring-sky-500' : ''}`}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>

              {addingTag && (
                <form
                  onSubmit={handleCreateTag}
                  className="mt-2 flex items-center gap-1.5 flex-wrap"
                >
                  <input
                    type="text"
                    value={newTagLabel}
                    onChange={(e) => setNewTagLabel(e.target.value)}
                    placeholder="태그명 입력"
                    aria-label="새 태그 이름"
                    autoFocus
                    className="w-28 px-2 py-1 rounded text-xs border bg-white border-slate-300 text-slate-900 dark:bg-[#0f1217] dark:border-white/15 dark:text-slate-100 focus:outline-none"
                  />
                  <select
                    value={newTagTone}
                    onChange={(e) => setNewTagTone(e.target.value as TagTone)}
                    aria-label="태그 색상 선택"
                    className="px-2 py-1 rounded text-xs border bg-white border-slate-300 text-slate-800 dark:bg-[#0f1217] dark:border-white/15 dark:text-slate-200"
                  >
                    <option value="red">적색</option>
                    <option value="amber">주황</option>
                    <option value="blue">청색</option>
                    <option value="purple">보라</option>
                    <option value="emerald">녹색</option>
                  </select>
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded text-xs font-medium bg-sky-600 text-white hover:bg-sky-500"
                  >
                    등록
                  </button>
                </form>
              )}
            </section>
          </div>
        )}

        {/* Right Live Guest Preview Column */}
        {isDetachedForThisVm ? (
          <div className="flex flex-col h-full justify-start pt-1 lg:pt-2">
            <div
              data-testid="detached-console-placeholder"
              className="w-full aspect-[4/3] max-h-[680px] rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#11141a] flex flex-col items-center justify-center gap-4 px-6 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400">
                <ExternalLink className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  외부 분리 화면에서 콘솔이 실행 중입니다
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  분리된 창을 드래그하거나 크기를 조절하면서 다른 가상 머신 설정을 동시에 확인할 수 있습니다.
                </p>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={onFocusDetachedWindow}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>분리 창 위치 중앙 정렬</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeConsoleMode('split')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white transition-colors"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>대시보드로 다시 도킹</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <GuestConsole
            vm={vm}
            consoleMode={consoleMode === 'detached' ? 'split' : consoleMode}
            stretchDisplay={stretchDisplay || isWorkspaceConsole}
            privacyMask={privacyMask}
            onDisablePrivacyMask={onDisablePrivacyMask}
            terminalOpen={terminalOpen}
            onCloseTerminal={onCloseTerminal}
            onTogglePower={onTogglePower}
            onToggleBootStage={onToggleBootStage}
            onChangeConsoleMode={onChangeConsoleMode}
          />
        )}
      </div>
    </div>
  );
}
