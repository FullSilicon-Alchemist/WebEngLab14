import mongoose from 'mongoose';
import { Task } from '../models/Task.js';
import { Profile } from '../models/Profile.js';

export const EFFORT_XP = {
  low: 15,
  medium: 30,
  high: 60,
  boss: 100
};

export const DAILY_GOAL = 5;

export const RANKS = [
  'Warming Up',
  'Finding Pace',
  'Steady Hand',
  'In Rhythm',
  'On a Roll',
  'Deep Groove',
  'Effortless'
];

export const STICKER_BONUSES = {
  first_check: { title: 'First Check', xp: 25 },
  quiet_achiever: { title: 'Quiet Achiever', xp: 40 },
  hot_streak: { title: 'In Rhythm', xp: 50 },
  big_win: { title: 'Milestone Cleared', xp: 75 },
  deep_focus: { title: 'Timer Bell', xp: 60 },
  full_card: { title: 'Full Punch Card', xp: 80 },
  step_by_step: { title: 'Step by Step', xp: 35 },
  clean_desk: { title: 'Clean Desk', xp: 100 }
};

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function getLevelInfo(totalXp) {
  let level = 1;
  let remaining = Math.max(0, totalXp);
  let needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 40;
  }
  const rank = RANKS[Math.min(level - 1, RANKS.length - 1)];
  return { level, rank, currentXp: remaining, neededXp: needed };
}

export function serializeProfile(doc) {
  const obj = doc.toObject();
  obj.unlockedStickers = obj.unlockedStickers instanceof Map
    ? Object.fromEntries(obj.unlockedStickers)
    : (obj.unlockedStickers || {});
  return obj;
}

export async function getOrCreateProfile() {
  let profile = await Profile.findOne({ key: 'default' });
  const today = todayISO(0);

  if (!profile) {
    profile = await Profile.create({
      key: 'default',
      mode: 'paper',
      xp: 55,
      totalCompleted: 1,
      dailyCompleted: 1,
      dailyDate: today,
      streak: 1,
      bestCombo: 1.0,
      focusSprints: 0,
      paperCompleted: 0,
      soundEnabled: false,
      unlockedStickers: new Map([['first_check', Date.now()]])
    });
  } else if (profile.dailyDate !== today) {
    const yesterday = todayISO(-1);
    profile.streak = profile.dailyDate === yesterday && profile.dailyCompleted > 0
      ? (profile.streak || 1) + 1
      : 1;
    profile.dailyDate = today;
    profile.dailyCompleted = 0;
    await profile.save();
  }

  return profile;
}

export async function evaluateStickers(profile, context = {}) {
  const newlyUnlocked = [];
  const tasks = await Task.find({}, { completed: 1 }).lean();

  function unlock(id) {
    if (profile.unlockedStickers.has(id)) return;
    const meta = STICKER_BONUSES[id];
    if (!meta) return;
    profile.unlockedStickers.set(id, Date.now());
    profile.xp += meta.xp;
    newlyUnlocked.push({ id, title: meta.title, xp: meta.xp });
  }

  if (profile.totalCompleted >= 1) unlock('first_check');
  if (profile.paperCompleted >= 1) unlock('quiet_achiever');
  if (profile.bestCombo >= 2.0) unlock('hot_streak');
  if (context.completedMilestone) unlock('big_win');
  if (profile.focusSprints >= 1) unlock('deep_focus');
  if (profile.dailyCompleted >= DAILY_GOAL) unlock('full_card');
  if (context.completedWithSubtasks) unlock('step_by_step');
  if (tasks.length > 0 && tasks.every((t) => t.completed)) unlock('clean_desk');

  return newlyUnlocked;
}

function getStarterTasks() {
  return [
    {
      title: 'Sketch Simple vs. Interactive wireframes for CS344 Lab 14',
      completed: true,
      priority: 'medium',
      category: 'study',
      due: todayISO(0),
      completedAt: new Date(Date.now() - 20000),
      order: 0,
      subtasks: []
    },
    {
      title: 'Refine mobile spacing and touch targets',
      completed: false,
      priority: 'high',
      category: 'code',
      due: todayISO(0),
      completedAt: null,
      order: 1,
      subtasks: [
        { title: 'Review light and dark neutral contrast', done: true },
        { title: 'Test 375px layout on small screens', done: false }
      ]
    },
    {
      title: 'Write design rationale and wireframes for Lab 14 architecture',
      completed: false,
      priority: 'boss',
      category: 'work',
      due: todayISO(1),
      completedAt: null,
      order: 2,
      subtasks: [
        { title: 'Document MongoDB schema & REST endpoints', done: false },
        { title: 'Verify Simple, Balanced, and Interactive views', done: false }
      ]
    },
    {
      title: 'Step outside for a 15-minute walk and water break',
      completed: false,
      priority: 'low',
      category: 'health',
      due: '',
      completedAt: null,
      order: 3,
      subtasks: []
    },
    {
      title: 'Review accessibility notes on keyboard focus and dialogs',
      completed: false,
      priority: 'medium',
      category: 'study',
      due: todayISO(2),
      completedAt: null,
      order: 4,
      subtasks: []
    }
  ];
}

export async function seedIfEmpty() {
  await getOrCreateProfile();
  const count = await Task.countDocuments();
  if (count === 0) {
    await Task.insertMany(getStarterTasks());
  }
}

export async function resetDemoData(keepMode = 'paper') {
  await Task.deleteMany({});
  const tasks = await Task.insertMany(getStarterTasks());

  await Profile.deleteMany({ key: 'default' });
  const profile = await Profile.create({
    key: 'default',
    mode: ['paper', 'mix', 'play'].includes(keepMode) ? keepMode : 'paper',
    xp: 55,
    totalCompleted: 1,
    dailyCompleted: 1,
    dailyDate: todayISO(0),
    streak: 1,
    bestCombo: 1.0,
    focusSprints: 0,
    paperCompleted: 0,
    soundEnabled: false,
    unlockedStickers: new Map([['first_check', Date.now()]])
  });

  return { tasks, profile: serializeProfile(profile) };
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pace_lab14';
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000
  });
  const target = uri.startsWith('mongodb+srv://') ? 'MongoDB Atlas' : 'MongoDB';
  console.log(`${target} connected successfully`);
  await seedIfEmpty();
}
