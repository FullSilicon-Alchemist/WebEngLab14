export const DAILY_GOAL = 5;
export const COMBO_WINDOW_MS = 45000;

export const EFFORT_META = {
  low: { label: 'Low', xp: 15, weight: 1, dotClass: 'dot--low' },
  medium: { label: 'Medium', xp: 30, weight: 2, dotClass: 'dot--med' },
  high: { label: 'High', xp: 60, weight: 3, dotClass: 'dot--high' },
  boss: { label: 'Key', xp: 100, weight: 4, dotClass: 'dot--boss' }
};

export const LIST_LABELS = {
  study: 'Study',
  code: 'Build',
  work: 'Work',
  personal: 'Personal',
  health: 'Health'
};

export const RANKS = [
  'Starter',
  'Steady',
  'Focused',
  'Consistent',
  'Disciplined',
  'Composed',
  'Mastery'
];

export const MODE_THEME_COLORS = {
  paper: '#fafafa',
  mix: '#fafafa',
  play: '#121316'
};

export const STICKERS = [
  { id: 'first_check', title: 'First Task', desc: 'Complete your first task.', xp: 25 },
  { id: 'quiet_achiever', title: 'Quiet Focus', desc: 'Complete a task in Simple mode.', xp: 40 },
  { id: 'hot_streak', title: 'Momentum', desc: 'Complete tasks back-to-back.', xp: 50 },
  { id: 'big_win', title: 'Key Objective', desc: 'Complete a Key-priority task.', xp: 75 },
  { id: 'deep_focus', title: 'Focus Session', desc: 'Finish a Focus Timer session.', xp: 60 },
  { id: 'full_card', title: 'Daily Goal', desc: 'Complete 5 tasks in one day.', xp: 80 },
  { id: 'step_by_step', title: 'Step by Step', desc: 'Complete a task with subtasks.', xp: 35 },
  { id: 'clean_desk', title: 'All Clear', desc: 'Complete every open task on the list.', xp: 100 }
];

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function getLevelInfo(totalXp) {
  let level = 1;
  let remaining = Math.max(0, totalXp || 0);
  let needed = 100;

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 40;
  }

  const rank = RANKS[Math.min(level - 1, RANKS.length - 1)];
  const pct = Math.min(100, Math.round((remaining / needed) * 100));
  return { level, rank, currentXp: remaining, neededXp: needed, pct };
}
