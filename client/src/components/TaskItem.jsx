import React from 'react';
import { EFFORT_META, LIST_LABELS, todayISO } from '../data/constants.js';

export function TaskItem({
  task,
  mode,
  expanded,
  isDragging,
  isDragOver,
  onToggleComplete,
  onToggleExpand,
  onToggleSubtask,
  onCyclePriority,
  onStartFocus,
  onEdit,
  onDelete,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop
}) {
  const eff = EFFORT_META[task.priority] || EFFORT_META.medium;
  const today = todayISO(0);
  const subtasks = task.subtasks || [];

  const classes = [
    'task-item',
    task.completed ? 'is-completed' : '',
    expanded ? 'is-expanded' : '',
    subtasks.length > 0 ? 'has-subtasks' : '',
    isDragging ? 'is-dragging' : '',
    isDragOver ? 'drag-over' : ''
  ]
    .filter(Boolean)
    .join(' ');

  function handleTitleClick() {
    if (mode === 'mix') onToggleExpand(task._id);
    else if (mode === 'play') onEdit(task);
    else onToggleComplete(task._id);
  }

  return (
    <li
      className={classes}
      draggable={mode === 'play'}
      onDragStart={(e) => onDragStart(e, task._id)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, task._id)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, task._id)}
    >
      <div className="task-row">
        <span className="task-drag-handle" aria-hidden="true" title="Drag to reorder">
          <svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor">
            <circle cx="5" cy="4" r="1.1" /><circle cx="11" cy="4" r="1.1" />
            <circle cx="5" cy="8" r="1.1" /><circle cx="11" cy="8" r="1.1" />
            <circle cx="5" cy="12" r="1.1" /><circle cx="11" cy="12" r="1.1" />
          </svg>
        </span>

        <button
          type="button"
          className="task-check"
          aria-label={task.completed ? `Reopen "${task.title}"` : `Complete "${task.title}"`}
          aria-pressed={task.completed}
          onClick={() => onToggleComplete(task._id)}
        >
          <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.2 8.4L6.4 11.5L12.8 4.8" />
          </svg>
        </button>

        <div className="task-content">
          <button type="button" className="task-title-btn" onClick={handleTitleClick}>
            {task.title}
          </button>

          <div className="task-meta">
            <span className="meta-item">
              <i className={`dot ${eff.dotClass}`} />
              {eff.label}
            </span>
            <span>·</span>
            <span>{LIST_LABELS[task.category] || task.category}</span>
            {task.due && (
              <>
                <span>·</span>
                <span className={!task.completed && task.due < today ? 'meta-item--overdue' : ''}>
                  {!task.completed && task.due < today
                    ? `Overdue (${task.due})`
                    : task.due === today
                      ? 'Today'
                      : task.due}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="task-right">
          <button
            type="button"
            className="task-action task-action--expand"
            aria-expanded={expanded}
            aria-label="Toggle task details"
            onClick={() => onToggleExpand(task._id)}
          >
            {expanded ? (
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 10l4-4 4 4" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6l4 4 4-4" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="task-action task-action--focus"
            title="Start timer"
            aria-label={`Start focus timer for ${task.title}`}
            onClick={() => onStartFocus(task)}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 1.5" />
              <path d="M9 2h6" />
            </svg>
          </button>

          <button
            type="button"
            className="task-action task-action--edit"
            title="Edit task"
            aria-label={`Edit ${task.title}`}
            onClick={() => onEdit(task)}
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>

          <button
            type="button"
            className="task-action task-action--delete"
            title="Delete task"
            aria-label={`Delete ${task.title}`}
            onClick={() => onDelete(task._id)}
          >
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <line x1="4" y1="4" x2="12" y2="12" />
              <line x1="12" y1="4" x2="4" y2="12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="task-drawer">
        {subtasks.length > 0 && (
          <ul className="subtask-list">
            {subtasks.map((sub) => (
              <li key={sub._id} className={`subtask-item${sub.done ? ' is-done' : ''}`}>
                <input
                  type="checkbox"
                  checked={sub.done}
                  aria-label={sub.title}
                  onChange={() => onToggleSubtask(task._id, sub._id)}
                />
                <span>{sub.title}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="drawer-actions">
          <button type="button" className="subtle-btn" onClick={() => onCyclePriority(task)}>
            Priority: {eff.label}
          </button>
          <button type="button" className="subtle-btn" onClick={() => onStartFocus(task)}>
            Timer
          </button>
          <button type="button" className="subtle-btn" onClick={() => onEdit(task)}>
            Edit
          </button>
        </div>
      </div>
    </li>
  );
}
