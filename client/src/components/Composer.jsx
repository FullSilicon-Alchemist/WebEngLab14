import React, { useState } from 'react';
import { EFFORT_META } from '../data/constants.js';

export function Composer({ mode, inputRef, onAddTask }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('study');
  const [due, setDue] = useState('');
  const [extrasOpen, setExtrasOpen] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    await onAddTask({
      title: clean,
      priority: mode === 'paper' ? 'medium' : priority,
      category: mode === 'paper' ? 'personal' : category,
      due: mode === 'paper' ? '' : due
    });
    setTitle('');
    setDue('');
    inputRef.current?.focus();
  }

  return (
    <section className="composer" aria-label="New task">
      <form autoComplete="off" onSubmit={handleSubmit}>
        <div className="composer-line">
          <label htmlFor="task-input" className="sr-only">Add a new task</label>
          <input
            ref={inputRef}
            id="task-input"
            type="text"
            className="composer-input"
            placeholder="Add a task..."
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <button
            type="button"
            className="subtle-btn composer-details-btn"
            aria-expanded={extrasOpen}
            aria-controls="composer-extras"
            onClick={() => setExtrasOpen((prev) => !prev)}
          >
            Options
          </button>
          <button type="submit" className="primary-btn composer-submit" aria-label="Add task">
            <span aria-hidden="true">+</span>
            <span className="submit-text"> Add</span>
          </button>
        </div>

        <div id="composer-extras" className={`composer-extras${extrasOpen ? ' is-open' : ''}`}>
          <div className="extra-slot">
            <span className="slot-label">Priority</span>
            <div className="effort-group" role="radiogroup" aria-label="Task priority">
              {Object.entries(EFFORT_META).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  className={`effort-btn${priority === key ? ' is-selected' : ''}`}
                  aria-pressed={priority === key}
                  onClick={() => setPriority(key)}
                >
                  <i className={`dot ${meta.dotClass}`} />
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          <div className="extra-slot">
            <label htmlFor="task-category" className="slot-label">Tag</label>
            <select
              id="task-category"
              className="field-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="study">Study</option>
              <option value="code">Build</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="health">Health</option>
            </select>
          </div>

          <div className="extra-slot">
            <label htmlFor="task-due" className="slot-label">Due</label>
            <input
              id="task-due"
              type="date"
              className="field-date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </div>
        </div>
      </form>
    </section>
  );
}
