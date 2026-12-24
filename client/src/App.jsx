import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api.js';
import {
  COMBO_WINDOW_MS,
  EFFORT_META,
  LIST_LABELS,
  MODE_THEME_COLORS
} from './data/constants.js';
import { playTone } from './utils/sound.js';
import { Header } from './components/Header.jsx';
import { PlayDeck } from './components/PlayDeck.jsx';
import { FocusTimer } from './components/FocusTimer.jsx';
import { Composer } from './components/Composer.jsx';
import { ControlStrip } from './components/ControlStrip.jsx';
import { TaskItem } from './components/TaskItem.jsx';
import { StickerDialog } from './components/StickerDialog.jsx';
import { EditDialog } from './components/EditDialog.jsx';
import { WireframesView } from './components/WireframesView.jsx';

const DEFAULT_PROFILE = {
  mode: 'paper',
  xp: 55,
  totalCompleted: 1,
  dailyCompleted: 1,
  streak: 1,
  bestCombo: 1.0,
  focusSprints: 0,
  paperCompleted: 0,
  soundEnabled: false,
  unlockedStickers: {}
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [view, setView] = useState('tasks');

  // Filter & UI state
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('manual');
  const [expandedIds, setExpandedIds] = useState({});

  // Dialogs & feedback
  const [stickersOpen, setStickersOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [srMessage, setSrMessage] = useState('');

  // Quiet streak chain tracking (sent to server for milestone evaluation)
  const [comboCount, setComboCount] = useState(0);
  const [comboExpiresAt, setComboExpiresAt] = useState(0);

  // Focus Timer state
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerTaskName, setTimerTaskName] = useState('General session');
  const [timerDuration, setTimerDuration] = useState(1500);
  const [timerRemaining, setTimerRemaining] = useState(1500);
  const [timerRunning, setTimerRunning] = useState(false);

  // Drag state
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const composerInputRef = useRef(null);
  const mode = profile.mode || 'paper';

  const dateLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }, []);

  const announce = useCallback((msg) => {
    setSrMessage('');
    requestAnimationFrame(() => setSrMessage(msg));
  }, []);

  const pushToast = useCallback(
    (message, currentMode = mode) => {
      announce(message);
      if (currentMode === 'paper') return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-1), { id, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2400);
    },
    [announce, mode]
  );

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', MODE_THEME_COLORS[mode] || '#fafafa');
  }, [mode]);

  const fetchInitialData = useCallback(async () => {
    try {
      setApiError('');
      const [tasksRes, profileRes] = await Promise.all([api.getTasks(), api.getProfile()]);
      setTasks(tasksRes);
      setProfile(profileRes);
    } catch (err) {
      setApiError(err.message || 'Could not reach the Express/MongoDB backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Focus timer tick
  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          api.completeFocusTimer().then((res) => {
            setProfile(res.profile);
            playTone('levelup', { soundEnabled: res.profile.soundEnabled, mode: res.profile.mode });
            pushToast('Focus session complete (+50 pts)', res.profile.mode);
            if (res.leveledUp) {
              pushToast(`Reached Level ${res.newLevel}`, res.profile.mode);
            }
          }).catch(() => {});
          return timerDuration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timerDuration, pushToast]);

  const handleSetMode = useCallback(
    (nextMode) => {
      if (!['paper', 'mix', 'play'].includes(nextMode) || nextMode === mode) return;
      const apply = () => setProfile((prev) => ({ ...prev, mode: nextMode }));
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (document.startViewTransition && !reduced) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
      announce(`Switched view`);
      api.updateProfile({ mode: nextMode }).catch(() => {});
    },
    [mode, announce]
  );

  useEffect(() => {
    function onKeyDown(e) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (stickersOpen || editingTask) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '1') handleSetMode('paper');
      else if (e.key === '2') handleSetMode('mix');
      else if (e.key === '3') handleSetMode('play');
      else if (e.key === '/') {
        e.preventDefault();
        composerInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSetMode, stickersOpen, editingTask]);

  async function handleToggleSound() {
    const nextSound = !profile.soundEnabled;
    setProfile((prev) => ({ ...prev, soundEnabled: nextSound }));
    if (nextSound) playTone('add', { soundEnabled: true, mode });
    try {
      const updated = await api.updateProfile({ soundEnabled: nextSound });
      setProfile(updated);
    } catch {
      // keep state cleanly
    }
  }

  async function handleAddTask(payload) {
    try {
      const created = await api.createTask(payload);
      setTasks((prev) => [created, ...prev]);
      playTone('add', { soundEnabled: profile.soundEnabled, mode });
      announce(`Added task: ${created.title}`);
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleToggleComplete(taskId) {
    const existing = tasks.find((t) => t._id === taskId);
    if (!existing) return;

    let nextMult = 1.0;
    if (!existing.completed) {
      const now = Date.now();
      const nextCount = now < comboExpiresAt ? comboCount + 1 : 1;
      setComboCount(nextCount);
      setComboExpiresAt(now + COMBO_WINDOW_MS);
      nextMult = Math.min(3.0, 1 + Math.max(0, nextCount - 1) * 0.5);
    }

    try {
      const res = await api.toggleTask(taskId, { mode, comboMultiplier: nextMult });
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.task : t)));
      setProfile(res.profile);

      if (res.task.completed) {
        playTone('complete', { soundEnabled: res.profile.soundEnabled, mode });
        if (res.leveledUp) {
          pushToast(`Level ${res.newLevel} · ${res.newRank}`, mode);
        } else if ((res.newlyUnlockedStickers || []).length > 0) {
          pushToast(`Milestone unlocked: ${res.newlyUnlockedStickers[0].title}`, mode);
        }
      }
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleToggleSubtask(taskId, subId) {
    try {
      const res = await api.toggleSubtask(taskId, subId);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? res.task : t)));
      setProfile(res.profile);
      if (res.earnedXp > 0) {
        playTone('subtask', { soundEnabled: res.profile.soundEnabled, mode });
      }
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleCyclePriority(task) {
    const order = ['low', 'medium', 'high', 'boss'];
    const next = order[(order.indexOf(task.priority) + 1) % order.length];
    try {
      const updated = await api.updateTask(task._id, { priority: next });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? updated : t)));
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleSaveEdit(taskId, payload) {
    try {
      const updated = await api.updateTask(taskId, payload);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await api.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      announce('Task removed');
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleClearDone() {
    try {
      const res = await api.clearCompleted();
      if (res.deletedCount > 0) {
        setTasks((prev) => prev.filter((t) => !t.completed));
        pushToast(`Cleared ${res.deletedCount} completed ${res.deletedCount === 1 ? 'task' : 'tasks'}`);
      }
    } catch (err) {
      setApiError(err.message);
    }
  }

  async function handleResetDemo() {
    setTimerRunning(false);
    setTimerOpen(false);
    setComboCount(0);
    setComboExpiresAt(0);
    try {
      const res = await api.resetDemo(mode);
      setTasks(res.tasks);
      setProfile(res.profile);
      pushToast('Sample tasks restored');
    } catch (err) {
      setApiError(err.message);
    }
  }

  function handleStartFocus(task = null) {
    if (mode === 'paper') handleSetMode('mix');
    const target = task || tasks.find((t) => !t.completed) || tasks[0];
    setTimerTaskName(target ? target.title : 'General session');
    setTimerOpen(true);
  }

  async function handleDrop(e, targetId) {
    e.preventDefault();
    setDragOverId(null);
    if (!draggedId || draggedId === targetId) return;

    const next = [...tasks];
    const srcIdx = next.findIndex((t) => t._id === draggedId);
    const tgtIdx = next.findIndex((t) => t._id === targetId);
    if (srcIdx === -1 || tgtIdx === -1) return;

    const [moved] = next.splice(srcIdx, 1);
    next.splice(tgtIdx, 0, moved);
    setTasks(next);
    setSortBy('manual');
    setDraggedId(null);

    try {
      const ordered = await api.reorderTasks(next.map((t) => t._id));
      setTasks(ordered);
    } catch (err) {
      setApiError(err.message);
    }
  }

  const counts = useMemo(() => {
    const active = tasks.filter((t) => !t.completed).length;
    return { all: tasks.length, active, done: tasks.length - active };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    if (mode === 'paper') {
      return [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (a.order ?? 0) - (b.order ?? 0);
      });
    }

    const q = searchQuery.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (filterStatus === 'active' && t.completed) return false;
      if (filterStatus === 'completed' && !t.completed) return false;
      if (mode === 'play' && filterCategory !== 'all' && t.category !== filterCategory) return false;
      if (q && !t.title.toLowerCase().includes(q) && !(LIST_LABELS[t.category] || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'priority') {
        const diff = (EFFORT_META[b.priority]?.weight || 0) - (EFFORT_META[a.priority]?.weight || 0);
        if (diff !== 0) return diff;
      } else if (sortBy === 'due') {
        const da = a.due || '9999-12-31';
        const db = b.due || '9999-12-31';
        if (da !== db) return da.localeCompare(db);
      } else if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      return (a.order ?? 0) - (b.order ?? 0);
    });

    return list;
  }, [tasks, mode, filterStatus, filterCategory, searchQuery, sortBy]);

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">{srMessage}</div>

      <div className="page-wrap">
        <Header
          mode={mode}
          dateLabel={dateLabel}
          soundEnabled={profile.soundEnabled}
          onSetMode={handleSetMode}
          onToggleSound={handleToggleSound}
        />

        <main className="workspace">
          {apiError && (
            <div className="api-banner" role="alert">
              <span>{apiError}</span>
              <button type="button" className="subtle-btn" onClick={fetchInitialData}>Retry</button>
            </div>
          )}

          {view === 'wireframes' ? (
            <WireframesView onBack={() => setView('tasks')} />
          ) : (
            <>
              <PlayDeck
                profile={profile}
                onOpenStickers={() => setStickersOpen(true)}
              />

              <FocusTimer
                open={timerOpen && mode !== 'paper'}
                taskName={timerTaskName}
                durationSec={timerDuration}
                remainingSec={timerRemaining}
                running={timerRunning}
                onSelectPreset={(sec) => {
                  setTimerRunning(false);
                  setTimerDuration(sec);
                  setTimerRemaining(sec);
                }}
                onToggleRun={() => setTimerRunning((r) => !r)}
                onClose={() => {
                  setTimerRunning(false);
                  setTimerRemaining(timerDuration);
                  setTimerOpen(false);
                }}
              />

              <Composer
                mode={mode}
                inputRef={composerInputRef}
                onAddTask={handleAddTask}
              />

              <ControlStrip
                counts={counts}
                filterStatus={filterStatus}
                filterCategory={filterCategory}
                searchQuery={searchQuery}
                sortBy={sortBy}
                onChangeStatus={setFilterStatus}
                onChangeCategory={setFilterCategory}
                onChangeSearch={setSearchQuery}
                onChangeSort={setSortBy}
                onOpenFocus={() => handleStartFocus(null)}
                onClearDone={handleClearDone}
              />

              <section aria-label="Tasks">
                {loading ? (
                  <div className="empty-note">Loading tasks...</div>
                ) : visibleTasks.length === 0 ? (
                  <div className="empty-note">
                    {tasks.length === 0 ? 'No tasks yet.' : 'No matching tasks.'}
                  </div>
                ) : (
                  <ul className="task-list">
                    {visibleTasks.map((task) => (
                      <TaskItem
                        key={task._id}
                        task={task}
                        mode={mode}
                        expanded={Boolean(expandedIds[task._id])}
                        isDragging={draggedId === task._id}
                        isDragOver={dragOverId === task._id}
                        onToggleComplete={handleToggleComplete}
                        onToggleExpand={(id) =>
                          setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
                        }
                        onToggleSubtask={handleToggleSubtask}
                        onCyclePriority={handleCyclePriority}
                        onStartFocus={handleStartFocus}
                        onEdit={(t) => setEditingTask(t)}
                        onDelete={handleDeleteTask}
                        onDragStart={(e, id) => {
                          if (mode !== 'play') return;
                          setDraggedId(id);
                          if (e.dataTransfer) {
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', id);
                          }
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverId(null);
                        }}
                        onDragOver={(e, id) => {
                          if (!draggedId || draggedId === id) return;
                          e.preventDefault();
                          setDragOverId(id);
                        }}
                        onDragLeave={() => setDragOverId(null)}
                        onDrop={handleDrop}
                      />
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </main>

        <footer className="site-footer">
          <div className="footer-meta">
            <span>
              {mode === 'paper'
                ? `${counts.active} open`
                : `${counts.active} open · ${counts.done} done`}
            </span>
          </div>
          <div className="footer-links">
            <button
              type="button"
              className="text-link"
              onClick={() => setView((v) => (v === 'wireframes' ? 'tasks' : 'wireframes'))}
            >
              {view === 'wireframes' ? 'Tasks' : 'Wireframes'}
            </button>
            <button type="button" className="text-link" onClick={handleResetDemo}>
              Reset
            </button>
          </div>
        </footer>
      </div>

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">{t.message}</div>
        ))}
      </div>

      <StickerDialog
        open={stickersOpen}
        profile={profile}
        onClose={() => setStickersOpen(false)}
      />

      <EditDialog
        task={editingTask}
        onSave={handleSaveEdit}
        onClose={() => setEditingTask(null)}
      />
    </>
  );
}
