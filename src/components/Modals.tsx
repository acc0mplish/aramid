import React, { useState } from 'react';
import { X, History, RotateCcw, Plus } from 'lucide-react';
import {
  validateHardwareUpdate,
  getPowerStateLabelKo,
  type HardwareSettingsUpdate,
  type OsFamily,
  type VirtualMachine,
} from '../utils/vmState';

interface EditVmSettingsModalProps {
  vm: VirtualMachine;
  onClose: () => void;
  onSave: (patch: HardwareSettingsUpdate) => void;
}

export function EditVmSettingsModal({
  vm,
  onClose,
  onSave,
}: EditVmSettingsModalProps) {
  const [memoryGb, setMemoryGb] = useState(String(vm.hardware.memoryGb));
  const [processors, setProcessors] = useState(String(vm.hardware.processors));
  const [coresPerProcessor, setCoresPerProcessor] = useState(
    String(vm.hardware.coresPerProcessor)
  );
  const [nvmeDiskGb, setNvmeDiskGb] = useState(String(vm.hardware.nvmeDiskGb));
  const [sataDvdIso, setSataDvdIso] = useState(vm.hardware.sataDvdIso);
  const [networkAdapter, setNetworkAdapter] = useState(vm.hardware.networkAdapter);
  const [usbController, setUsbController] = useState(vm.hardware.usbController);
  const [display, setDisplay] = useState(vm.hardware.display);
  const [notes, setNotes] = useState(vm.notes);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const patch: HardwareSettingsUpdate = {
      memoryGb: Number(memoryGb),
      processors: Number(processors),
      coresPerProcessor: Number(coresPerProcessor),
      nvmeDiskGb: Number(nvmeDiskGb),
      sataDvdIso,
      networkAdapter,
      usbController,
      display,
      notes,
    };
    const validationErr = validateHardwareUpdate(patch);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    onSave(patch);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-settings-title"
    >
      <div className="w-full max-w-lg rounded-xl border shadow-xl bg-white border-slate-200 text-slate-900 dark:bg-[#1a1d24] dark:border-white/10 dark:text-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <div>
            <h2 id="modal-settings-title" className="text-base font-bold">
              가상 머신 설정 편집 — {vm.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              하드웨어 리소스 할당 및 네트워크 어댑터 구성을 변경합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="설정 창 닫기"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg text-xs bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="vm-memory-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                메모리 (GB)
              </label>
              <input
                id="vm-memory-input"
                type="number"
                min={1}
                max={256}
                value={memoryGb}
                onChange={(e) => setMemoryGb(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label
                htmlFor="vm-disk-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                NVMe 디스크 용량 (GB)
              </label>
              <input
                id="vm-disk-input"
                type="number"
                min={8}
                max={8192}
                value={nvmeDiskGb}
                onChange={(e) => setNvmeDiskGb(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="vm-processors-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                프로세서 소켓 수
              </label>
              <select
                id="vm-processors-input"
                value={processors}
                onChange={(e) => setProcessors(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="4">4</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="vm-cores-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                프로세서당 코어 수
              </label>
              <select
                id="vm-cores-input"
                value={coresPerProcessor}
                onChange={(e) => setCoresPerProcessor(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              >
                <option value="2">2</option>
                <option value="4">4</option>
                <option value="6">6</option>
                <option value="8">8</option>
                <option value="12">12</option>
                <option value="16">16</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="vm-net-select"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                네트워크 어댑터
              </label>
              <select
                id="vm-net-select"
                value={networkAdapter}
                onChange={(e) => setNetworkAdapter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              >
                <option value="NAT">NAT</option>
                <option value="브리지 (자동)">브리지 (자동)</option>
                <option value="호스트 전용">호스트 전용</option>
                <option value="사용자 지정 (VMnet8)">사용자 지정 (VMnet8)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="vm-usb-select"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                USB 컨트롤러
              </label>
              <select
                id="vm-usb-select"
                value={usbController}
                onChange={(e) => setUsbController(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              >
                <option value="USB 3.2">USB 3.2</option>
                <option value="USB 3.1">USB 3.1</option>
                <option value="USB 2.0">USB 2.0</option>
                <option value="없음">없음</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="vm-iso-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              SATA DVD 디스크 (ISO 이미지 파일)
            </label>
            <input
              id="vm-iso-input"
              type="text"
              value={sataDvdIso}
              onChange={(e) => setSataDvdIso(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="vm-display-select"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              디스플레이 그래픽 가속
            </label>
            <select
              id="vm-display-select"
              value={display}
              onChange={(e) => setDisplay(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
            >
              <option value="자동 감지 (1GB vGPU)">자동 감지 (1GB vGPU)</option>
              <option value="자동 감지 (2GB vGPU)">자동 감지 (2GB vGPU)</option>
              <option value="가속 3D 그래픽 (4GB vGPU)">가속 3D 그래픽 (4GB vGPU)</option>
              <option value="기본 표준 VGA">기본 표준 VGA</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="vm-notes-textarea"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              메모
            </label>
            <input
              id="vm-notes-textarea"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white"
            >
              설정 저장
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface SnapshotModalProps {
  vm: VirtualMachine;
  onClose: () => void;
  onCreateSnapshot: (name: string, description: string) => void;
  onRevertSnapshot: (snapshotId: string) => void;
}

export function SnapshotModal({
  vm,
  onClose,
  onCreateSnapshot,
  onRevertSnapshot,
}: SnapshotModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('스냅샷 이름을 입력해 주세요.');
      return;
    }
    setError(null);
    onCreateSnapshot(name.trim(), description.trim());
    setName('');
    setDescription('');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-snapshot-title"
    >
      <div className="w-full max-w-lg rounded-xl border shadow-xl bg-white border-slate-200 text-slate-900 dark:bg-[#1a1d24] dark:border-white/10 dark:text-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-sky-500" />
            <h2 id="modal-snapshot-title" className="text-base font-bold">
              스냅샷 관리자 — {vm.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="스냅샷 관리자 닫기"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              현재 상태 새 스냅샷 찍기
            </div>
            {error && (
              <p role="alert" className="text-xs text-rose-500">
                {error}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="스냅샷 이름 (예: 패치 전 백업)"
                aria-label="새 스냅샷 이름"
                className="px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="설명 (선택 사항)"
                aria-label="새 스냅샷 설명"
                className="px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>스냅샷 생성</span>
            </button>
          </form>

          <div className="border-t border-slate-200 dark:border-white/10 pt-4">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
              저장된 스냅샷 ({vm.snapshots.length})
            </div>
            {vm.snapshots.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                아직 저장된 스냅샷이 없습니다. 위에서 새 스냅샷을 생성하세요.
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {vm.snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#13161c]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {snap.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {snap.description} · {snap.createdAt} · {snap.memoryGb} GB ·{' '}
                        {getPowerStateLabelKo(snap.powerState)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRevertSnapshot(snap.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-200/70 dark:hover:bg-white/10 shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>복원</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface CreateVmModalProps {
  onClose: () => void;
  onCreate: (vmData: {
    name: string;
    osFamily: OsFamily;
    group: 'local' | 'vcenter';
    memoryGb: number;
    nvmeDiskGb: number;
  }) => void;
}

export function CreateVmModal({ onClose, onCreate }: CreateVmModalProps) {
  const [name, setName] = useState('');
  const [osFamily, setOsFamily] = useState<OsFamily>('windows11');
  const [group, setGroup] = useState<'local' | 'vcenter'>('local');
  const [memoryGb, setMemoryGb] = useState('8');
  const [nvmeDiskGb, setNvmeDiskGb] = useState('128');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('새 가상 머신 이름을 입력해 주세요.');
      return;
    }
    const mem = Number(memoryGb);
    const disk = Number(nvmeDiskGb);
    if (!Number.isFinite(mem) || mem < 1 || !Number.isFinite(disk) || disk < 8) {
      setError('메모리는 최소 1 GB, 디스크는 최소 8 GB 이상이어야 합니다.');
      return;
    }
    onCreate({
      name: name.trim(),
      osFamily,
      group,
      memoryGb: mem,
      nvmeDiskGb: disk,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-create-vm-title"
    >
      <div className="w-full max-w-md rounded-xl border shadow-xl bg-white border-slate-200 text-slate-900 dark:bg-[#1a1d24] dark:border-white/10 dark:text-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
          <h2 id="modal-create-vm-title" className="text-base font-bold">
            새 가상 머신 만들기
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="새 가상 머신 창 닫기"
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-lg text-xs bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="new-vm-name"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              가상 머신 이름
            </label>
            <input
              id="new-vm-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: Windows 11 테스트 서버"
              autoFocus
              className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-vm-os"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                운영 체제 계열
              </label>
              <select
                id="new-vm-os"
                value={osFamily}
                onChange={(e) => setOsFamily(e.target.value as OsFamily)}
                className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              >
                <option value="windows11">Microsoft Windows 11</option>
                <option value="windows10">Microsoft Windows 10 x64</option>
                <option value="ubuntu">Ubuntu 24.04 LTS</option>
                <option value="linux">기타 Linux / ESXi</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-vm-group"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                저장 위치
              </label>
              <select
                id="new-vm-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as 'local' | 'vcenter')}
                className="w-full px-3 py-2 rounded-lg text-xs border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              >
                <option value="local">내 컴퓨터</option>
                <option value="vcenter">vCenter - 192.168.1.5</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="new-vm-ram"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                메모리 (GB)
              </label>
              <input
                id="new-vm-ram"
                type="number"
                min={1}
                max={256}
                value={memoryGb}
                onChange={(e) => setMemoryGb(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="new-vm-disk"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                NVMe 디스크 (GB)
              </label>
              <input
                id="new-vm-disk"
                type="number"
                min={8}
                max={4096}
                value={nvmeDiskGb}
                onChange={(e) => setNvmeDiskGb(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono border bg-slate-50 border-slate-300 text-slate-900 dark:bg-[#111419] dark:border-white/15 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-300"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white"
            >
              생성 완료
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
