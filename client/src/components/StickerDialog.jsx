import React, { useEffect, useRef } from 'react';
import { STICKERS } from '../data/constants.js';

export function StickerDialog({ open, profile, onClose }) {
  const dlgRef = useRef(null);

  useEffect(() => {
    const dlg = dlgRef.current;
    if (!dlg) return;
    if (open && !dlg.open) dlg.showModal();
    if (!open && dlg.open) dlg.close();
  }, [open]);

  const unlockedMap = profile.unlockedStickers || {};

  return (
    <dialog
      ref={dlgRef}
      className="sheet-dialog"
      aria-labelledby="milestones-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dlgRef.current) onClose();
      }}
    >
      <div className="dialog-head">
        <div>
          <h2 id="milestones-dialog-title">Milestones</h2>
          <p className="dialog-sub">Tracked quietly across Simple, Balanced, and Interactive views.</p>
        </div>
        <button type="button" className="task-action" aria-label="Close milestones" onClick={onClose}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <line x1="4" y1="4" x2="12" y2="12" />
            <line x1="12" y1="4" x2="4" y2="12" />
          </svg>
        </button>
      </div>

      <div className="ledger-stats">
        <div className="ledger-cell"><span>Points</span><strong>{profile.xp}</strong></div>
        <div className="ledger-cell"><span>Done</span><strong>{profile.totalCompleted}</strong></div>
        <div className="ledger-cell"><span>Streak</span><strong>{profile.streak}d</strong></div>
        <div className="ledger-cell"><span>Timers</span><strong>{profile.focusSprints}</strong></div>
      </div>

      <div className="milestone-grid">
        {STICKERS.map((s) => {
          const unlocked = Boolean(unlockedMap[s.id]);
          return (
            <div key={s.id} className={`milestone-card${unlocked ? ' is-unlocked' : ''}`}>
              <div className="milestone-icon" aria-hidden="true">
                {unlocked ? (
                  <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.2 8.4L6.4 11.5L12.8 4.8" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <circle cx="8" cy="8" r="4" />
                  </svg>
                )}
              </div>
              <div className="milestone-copy">
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </dialog>
  );
}
