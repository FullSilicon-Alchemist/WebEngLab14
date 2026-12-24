import React from 'react';
import { DAILY_GOAL, STICKERS, getLevelInfo } from '../data/constants.js';

export function PlayDeck({ profile, onOpenStickers }) {
  const lvl = getLevelInfo(profile.xp);
  const unlockedCount = Object.keys(profile.unlockedStickers || {}).length;

  return (
    <section className="progress-strip" aria-label="Progress summary">
      <div className="progress-left">
        <span className="progress-level">
          Lv. {lvl.level} · {lvl.rank}
        </span>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Level progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={lvl.pct}
        >
          <div className="progress-fill" style={{ width: `${lvl.pct}%` }} />
        </div>
      </div>

      <div className="progress-meta">
        <span>{lvl.currentXp}/{lvl.neededXp} pts</span>
        <span className="progress-dots" title={`${Math.min(profile.dailyCompleted, DAILY_GOAL)} of ${DAILY_GOAL} daily tasks`}>
          {Array.from({ length: DAILY_GOAL }).map((_, i) => (
            <span key={i} className={`p-dot${i < profile.dailyCompleted ? ' is-done' : ''}`} />
          ))}
        </span>
        <span>{profile.streak}d streak</span>
        <button type="button" className="milestone-btn" onClick={onOpenStickers}>
          Milestones {unlockedCount}/{STICKERS.length}
        </button>
      </div>
    </section>
  );
}
