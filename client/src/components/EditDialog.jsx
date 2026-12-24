import React, { useEffect, useRef, useState } from 'react';

export function EditDialog({ task, onSave, onClose }) {
  const dlgRef = useRef(null);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('study');
  const [due, setDue] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [newStep, setNewStep] = useState('');

  useEffect(() => {
    const dlg = dlgRef.current;
    if (!dlg) return;
    if (task) {
      setTitle(task.title || '');
      setPriority(task.priority || 'medium');
      setCategory(task.category || 'study');
      setDue(task.due || '');
      setSubtasks((task.subtasks || []).map((s) => ({ ...s })));
      setNewStep('');
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [task]);

  function addStep() {
    const clean = newStep.trim();
    if (!clean) return;
    setSubtasks((prev) => [...prev, { title: clean, done: false }]);
    setNewStep('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!task || !title.trim()) return;
    await onSave(task._id, {
      title: title.trim(),
      priority,
      category,
      due,
      subtasks
    });
    onClose();
  }

  return (
    <dialog
      ref={dlgRef}
      className="sheet-dialog"
      aria-labelledby="edit-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dlgRef.current) onClose();
      }}
    >
      <div className="dialog-head">
        <h2 id="edit-dialog-title">Edit Task</h2>
        <button type="button" className="task-action" aria-label="Close edit dialog" onClick={onClose}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <line x1="4" y1="4" x2="12" y2="12" />
            <line x1="12" y1="4" x2="4" y2="12" />
          </svg>
        </button>
      </div>

      <form className="edit-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="edit-title">Task</label>
          <input
            id="edit-title"
            type="text"
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-grid-3">
          <div className="form-field">
            <label htmlFor="edit-priority">Priority</label>
            <select id="edit-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="boss">Key</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="edit-category">Tag</label>
            <select id="edit-category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="study">Study</option>
              <option value="code">Build</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="health">Health</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="edit-due">Due date</label>
            <input id="edit-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
        </div>

        <div className="form-field">
          <label>Subtasks</label>
          <div className="subtask-editor-list">
            {subtasks.map((sub, idx) => (
              <div key={sub._id || idx} className="subtask-edit-row">
                <span>{sub.title}</span>
                <button
                  type="button"
                  className="task-action"
                  aria-label={`Remove subtask ${sub.title}`}
                  onClick={() => setSubtasks((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <line x1="4" y1="4" x2="12" y2="12" />
                    <line x1="12" y1="4" x2="4" y2="12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <div className="subtask-add-row">
            <input
              type="text"
              placeholder="Add a subtask..."
              maxLength={100}
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addStep();
                }
              }}
            />
            <button type="button" className="subtle-btn" onClick={addStep}>Add</button>
          </div>
        </div>

        <div className="dialog-foot">
          <button type="button" className="subtle-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-btn">Save</button>
        </div>
      </form>
    </dialog>
  );
}
