import React from 'react';

export function Header({
  mode,
  dateLabel,
  soundEnabled,
  onSetMode,
  onToggleSound
}) {
  return (
    <header className="site-header">
      <div className="header-left">
        <p className="date-stamp">{dateLabel}</p>
        <h1 className="site-title">Pace</h1>
      </div>

      <nav className="header-right" aria-label="Interface mode">
        <div className="mode-switch" role="radiogroup" aria-label="Workspace mode">
          {[
            { id: 'paper', label: 'Simple', title: 'Minimalist light view (Key 1)' },
            { id: 'mix', label: 'Balanced', title: 'Light view with expandable details (Key 2)' },
            { id: 'play', label: 'Interactive', title: 'Calm dark view with full controls (Key 3)' }
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              className="mode-tab"
              role="radio"
              aria-checked={mode === m.id}
              title={m.title}
              onClick={() => onSetMode(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="icon-toggle"
          aria-pressed={soundEnabled}
          aria-label="Toggle subtle sound"
          title={soundEnabled ? 'Mute sound' : 'Enable subtle sound'}
          onClick={onToggleSound}
        >
          {soundEnabled ? (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
          )}
        </button>
      </nav>
    </header>
  );
}
