import React from 'react';

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const PRESETS = [
  { sec: 10, label: '10s' },
  { sec: 300, label: '5m' },
  { sec: 900, label: '15m' },
  { sec: 1500, label: '25m' }
];

export function FocusTimer({
  open,
  taskName,
  durationSec,
  remainingSec,
  running,
  onSelectPreset,
  onToggleRun,
  onClose
}) {
  if (!open) return null;

  return (
    <section className="timer-bar" aria-label="Focus timer">
      <div className="timer-task">
        <span className="timer-label">Timer</span>
        <span className="timer-name">{taskName || 'General session'}</span>
      </div>

      <div className="timer-right">
        <span className="timer-clock">{formatClock(remainingSec)}</span>
        <div className="timer-presets" role="group" aria-label="Timer duration">
          {PRESETS.map((p) => (
            <button
              key={p.sec}
              type="button"
              className={`chip-btn${durationSec === p.sec ? ' is-active' : ''}`}
              onClick={() => onSelectPreset(p.sec)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <button type="button" className="primary-btn" onClick={onToggleRun}>
          {running ? 'Pause' : remainingSec < durationSec && remainingSec > 0 ? 'Resume' : 'Start'}
        </button>
        <button type="button" className="task-action" aria-label="Close focus timer" onClick={onClose}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <line x1="4" y1="4" x2="12" y2="12" />
            <line x1="12" y1="4" x2="4" y2="12" />
          </svg>
        </button>
      </div>
    </section>
  );
}
