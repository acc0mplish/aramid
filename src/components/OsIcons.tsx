import React from 'react';
import type { OsFamily, PowerState } from '../utils/vmState';

export function WorkstationAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="12.5"
        height="12.5"
        rx="2.6"
        stroke="#f59e0b"
        strokeWidth="2.2"
      />
      <rect
        x="8.5"
        y="8.5"
        width="12.5"
        height="12.5"
        rx="2.6"
        stroke="#38bdf8"
        strokeWidth="2.2"
        className="opacity-90"
      />
      <rect
        x="8.5"
        y="8.5"
        width="7"
        height="7"
        rx="1"
        stroke="#fb923c"
        strokeWidth="2"
      />
    </svg>
  );
}

export function VmTreeItemIcon({
  osFamily,
  powerState,
}: {
  osFamily: OsFamily;
  powerState: PowerState;
}) {
  const badgeColor =
    osFamily === 'windows10' || osFamily === 'windows11'
      ? '#0ea5e9'
      : osFamily === 'ubuntu'
      ? '#f97316'
      : osFamily === 'windowsXp'
      ? '#22c55e'
      : '#38bdf8';

  return (
    <span className="relative inline-flex items-center justify-center w-4 h-4 shrink-0" aria-hidden="true">
      <svg viewBox="0 0 18 18" fill="none" className="w-4 h-4 text-slate-500 dark:text-slate-400">
        <rect
          x="2"
          y="2"
          width="10"
          height="11"
          rx="1.6"
          stroke="currentColor"
          strokeWidth="1.35"
        />
        <path
          d="M5 15.5h9a1.5 1.5 0 0 0 1.5-1.5V6"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
      <span
        data-testid="vm-icon-badge"
        className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-[2px] ring-1 ring-[#f1f5f9] dark:ring-[#090a0d]"
        style={{
          backgroundColor: powerState === 'poweredOff' ? '#64748b' : badgeColor,
        }}
      />
    </span>
  );
}

export function OsHeaderGlyph({
  osFamily,
  className = 'w-5 h-5',
}: {
  osFamily: OsFamily;
  className?: string;
}) {
  if (osFamily === 'windows10' || osFamily === 'windows11' || osFamily === 'windowsXp') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M3 4.6 10.8 3.5v7.8H3V4.6zm8.9-1.25L21 2v9.3h-9.1V3.35zM3 12.6h7.8v7.9L3 19.4v-6.8zm8.9 0H21V22l-9.1-1.3v-8.1z" />
      </svg>
    );
  }

  if (osFamily === 'ubuntu') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="6.3" r="1.5" fill="currentColor" />
        <circle cx="7.1" cy="14.8" r="1.5" fill="currentColor" />
        <circle cx="16.9" cy="14.8" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
      <rect x="3" y="13.5" width="18" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.9" />
      <circle cx="7" cy="7.25" r="1" fill="currentColor" />
      <circle cx="7" cy="16.75" r="1" fill="currentColor" />
    </svg>
  );
}

export function WindowsPerspectiveLogo({
  variant = 'win10',
  className = 'w-28 h-28',
}: {
  variant?: 'win10' | 'win11';
  className?: string;
}) {
  if (variant === 'win11') {
    return (
      <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <rect x="12" y="12" width="45" height="45" fill="#00a4ef" />
        <rect x="63" y="12" width="45" height="45" fill="#00a4ef" />
        <rect x="12" y="63" width="45" height="45" fill="#00a4ef" />
        <rect x="63" y="63" width="45" height="45" fill="#00a4ef" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 140" fill="none" className={className} aria-hidden="true">
      {/* Authentic angled 4-pane Windows 10 boot logo */}
      <polygon points="16,31 64,24 64,67 16,67" fill="#00adef" />
      <polygon points="70,23 126,15 126,67 70,67" fill="#00adef" />
      <polygon points="16,73 64,73 64,116 16,109" fill="#00adef" />
      <polygon points="70,73 126,73 126,125 70,117" fill="#00adef" />
    </svg>
  );
}

export function WindowsBootSpinner() {
  const delays = ['0ms', '250ms', '500ms', '750ms', '1000ms'];
  return (
    <div className="relative w-9 h-9" aria-hidden="true">
      {delays.map((delay, index) => (
        <div
          key={index}
          className="win-spinner-dot absolute inset-0"
          style={{ animationDelay: delay }}
        >
          <span className="block w-1.5 h-1.5 rounded-full bg-white mx-auto" />
        </div>
      ))}
    </div>
  );
}
