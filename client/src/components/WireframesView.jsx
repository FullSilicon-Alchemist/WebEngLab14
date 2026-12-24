import React from 'react';

export function WireframesView({ onBack }) {
  return (
    <section className="wf-view" aria-label="Wireframes and design notes">
      <div className="wf-head">
        <h2>Wireframes &amp; Reconciliation</h2>
        <button type="button" className="subtle-btn" onClick={onBack}>
          ← Back to tasks
        </button>
      </div>

      <p className="wf-sub">
        Pace reconciles minimalist light design (Simple) and rich interactive dark design (Interactive)
        using restrained neutral palettes, progressive disclosure (Balanced), and silent MongoDB progress tracking.
      </p>

      <div className="wf-grid-3">
        <article className="wf-card">
          <span className="wf-tag">Simple · Light</span>
          <div className="wf-frame">
            <svg viewBox="0 0 320 200" role="img" aria-label="Simple mode wireframe">
              <rect width="320" height="200" fill="#fafafa" />
              <rect x="24" y="18" width="44" height="10" rx="2" fill="#18181b" />
              <rect x="206" y="16" width="90" height="15" rx="4" fill="#f4f4f5" stroke="#e4e4e7" />
              <rect x="208" y="18" width="28" height="11" rx="3" fill="#ffffff" />
              <line x1="24" y1="40" x2="296" y2="40" stroke="#e4e4e7" />
              <rect x="24" y="56" width="110" height="5" rx="2" fill="#a1a1aa" />
              <line x1="24" y1="68" x2="296" y2="68" stroke="#d4d4d8" />
              <circle cx="31" cy="88" r="5" fill="none" stroke="#d4d4d8" strokeWidth="1.4" />
              <rect x="44" y="85" width="142" height="5" rx="2" fill="#27272a" />
              <line x1="24" y1="104" x2="296" y2="104" stroke="#e4e4e7" />
              <circle cx="31" cy="122" r="5" fill="none" stroke="#d4d4d8" strokeWidth="1.4" />
              <rect x="44" y="119" width="168" height="5" rx="2" fill="#27272a" />
              <line x1="24" y1="138" x2="296" y2="138" stroke="#e4e4e7" />
              <circle cx="31" cy="156" r="5" fill="#4f7761" />
              <rect x="44" y="153" width="112" height="5" rx="2" fill="#a1a1aa" />
            </svg>
          </div>
          <p className="wf-note">Minimal light canvas, single input line, zero chrome.</p>
        </article>

        <article className="wf-card">
          <span className="wf-tag">Balanced · Bridge</span>
          <div className="wf-frame">
            <svg viewBox="0 0 320 200" role="img" aria-label="Balanced mode wireframe">
              <rect width="320" height="200" fill="#fafafa" />
              <rect x="24" y="18" width="44" height="10" rx="2" fill="#18181b" />
              <rect x="206" y="16" width="90" height="15" rx="4" fill="#f4f4f5" stroke="#e4e4e7" />
              <rect x="237" y="18" width="28" height="11" rx="3" fill="#ffffff" />
              <line x1="24" y1="40" x2="296" y2="40" stroke="#e4e4e7" />
              <rect x="24" y="52" width="272" height="16" rx="4" fill="none" />
              <line x1="24" y1="70" x2="296" y2="70" stroke="#d4d4d8" />
              <rect x="24" y="82" width="272" height="54" rx="6" fill="#ffffff" stroke="#e4e4e7" />
              <circle cx="36" cy="96" r="5" fill="none" stroke="#d4d4d8" strokeWidth="1.4" />
              <rect x="48" y="93" width="136" height="5" rx="2" fill="#27272a" />
              <line x1="48" y1="110" x2="284" y2="110" stroke="#e4e4e7" />
              <rect x="48" y="117" width="46" height="11" rx="3" fill="#f4f4f5" />
              <rect x="100" y="117" width="40" height="11" rx="3" fill="#f4f4f5" />
              <circle cx="31" cy="156" r="5" fill="none" stroke="#d4d4d8" strokeWidth="1.4" />
              <rect x="44" y="153" width="150" height="5" rx="2" fill="#27272a" />
            </svg>
          </div>
          <p className="wf-note">Light UI with inline click-to-expand task details.</p>
        </article>

        <article className="wf-card wf-card--dark">
          <span className="wf-tag">Interactive · Dark</span>
          <div className="wf-frame">
            <svg viewBox="0 0 320 200" role="img" aria-label="Interactive mode wireframe">
              <rect width="320" height="200" fill="#121316" />
              <rect x="20" y="16" width="42" height="10" rx="2" fill="#eceef2" />
              <rect x="208" y="14" width="92" height="15" rx="4" fill="#20232a" stroke="#282c34" />
              <rect x="270" y="16" width="28" height="11" rx="3" fill="#181a1f" />
              {/* Single calm inline progress strip */}
              <rect x="20" y="38" width="280" height="22" rx="5" fill="#181a1f" stroke="#282c34" />
              <rect x="28" y="47" width="42" height="4" rx="2" fill="#eceef2" />
              <rect x="78" y="47" width="60" height="4" rx="2" fill="#282c34" />
              <rect x="78" y="47" width="38" height="4" rx="2" fill="#7c93b5" />
              <circle cx="206" cy="49" r="2.5" fill="#659479" />
              <circle cx="214" cy="49" r="2.5" fill="#659479" />
              <circle cx="222" cy="49" r="2.5" fill="#373c47" />
              <rect x="242" y="44" width="50" height="10" rx="3" fill="#20232a" />
              {/* Composer */}
              <rect x="20" y="68" width="280" height="32" rx="6" fill="#181a1f" stroke="#282c34" />
              {/* Cards */}
              <rect x="20" y="108" width="280" height="34" rx="6" fill="#181a1f" stroke="#282c34" />
              <circle cx="32" cy="125" r="5" fill="none" stroke="#373c47" strokeWidth="1.4" />
              <rect x="44" y="119" width="136" height="5" rx="2" fill="#eceef2" />
              <rect x="44" y="129" width="64" height="4" rx="2" fill="#8f96a3" />
              <rect x="20" y="148" width="280" height="34" rx="6" fill="#181a1f" stroke="#282c34" />
              <circle cx="32" cy="165" r="5" fill="#659479" />
              <rect x="44" y="162" width="118" height="5" rx="2" fill="#5e6470" />
            </svg>
          </div>
          <p className="wf-note">Calm dark theme, inline progress strip, full controls &amp; timer.</p>
        </article>
      </div>

      <div className="wf-table-wrap">
        <table className="wf-matrix">
          <thead>
            <tr>
              <th>Dimension</th>
              <th>Requirement Set 1 (Simple)</th>
              <th>Requirement Set 2 (Interactive)</th>
              <th>Reconciliation</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Color</strong></td>
              <td>Clean neutral light</td>
              <td>Calm charcoal dark with muted accents</td>
              <td>Soft token swap with View Transitions crossfade persisted in MongoDB.</td>
            </tr>
            <tr>
              <td><strong>Controls</strong></td>
              <td>Single input, minimal text</td>
              <td>Filters, sort, tags, subtasks, timer, reorder</td>
              <td>Progressive disclosure via Balanced mode + full command strip in Interactive mode.</td>
            </tr>
            <tr>
              <td><strong>Gamification</strong></td>
              <td>Zero distraction</td>
              <td>Levels, streaks, daily goal, milestones</td>
              <td>Silent backend ledger tracks progress in Simple mode; surfaces in one quiet strip in Interactive mode.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
