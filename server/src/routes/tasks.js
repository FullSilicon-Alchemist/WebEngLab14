import express from 'express';
import { Task } from '../models/Task.js';
import {
  EFFORT_XP,
  evaluateStickers,
  getLevelInfo,
  getOrCreateProfile,
  serializeProfile
} from '../config/db.js';

const router = express.Router();

// GET /api/tasks
router.get('/', async (_req, res, next) => {
  try {
    const tasks = await Task.find().sort({ order: 1, createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks
router.post('/', async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) {
      return res.status(400).json({ error: 'Task title is required.' });
    }

    const minDoc = await Task.findOne().sort({ order: 1 }).select('order').lean();
    const nextOrder = minDoc ? minDoc.order - 1 : 0;

    const task = await Task.create({
      title,
      priority: ['low', 'medium', 'high', 'boss'].includes(req.body.priority)
        ? req.body.priority
        : 'medium',
      category: ['study', 'code', 'work', 'personal', 'health'].includes(req.body.category)
        ? req.body.category
        : 'study',
      due: typeof req.body.due === 'string' ? req.body.due : '',
      order: nextOrder,
      subtasks: Array.isArray(req.body.subtasks) ? req.body.subtasks : []
    });

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// PUT /api/tasks/reorder
router.put('/reorder', async (req, res, next) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }

    const ops = orderedIds.map((id, idx) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: idx } }
      }
    }));

    if (ops.length > 0) {
      await Task.bulkWrite(ops);
    }

    const tasks = await Task.find().sort({ order: 1, createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/completed
router.delete('/completed', async (_req, res, next) => {
  try {
    const result = await Task.deleteMany({ completed: true });
    res.json({ deletedCount: result.deletedCount });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tasks/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body.title === 'string' && req.body.title.trim()) {
      updates.title = req.body.title.trim();
    }
    if (['low', 'medium', 'high', 'boss'].includes(req.body.priority)) {
      updates.priority = req.body.priority;
    }
    if (['study', 'code', 'work', 'personal', 'health'].includes(req.body.category)) {
      updates.category = req.body.category;
    }
    if (typeof req.body.due === 'string') {
      updates.due = req.body.due;
    }
    if (Array.isArray(req.body.subtasks)) {
      updates.subtasks = req.body.subtasks
        .filter((s) => s && typeof s.title === 'string' && s.title.trim())
        .map((s) => ({
          ...(s._id ? { _id: s._id } : {}),
          title: s.title.trim(),
          done: Boolean(s.done)
        }));
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    res.json(task);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks/:id/toggle
router.post('/:id/toggle', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const profile = await getOrCreateProfile();
    const prevLevel = getLevelInfo(profile.xp).level;
    const mode = ['paper', 'mix', 'play'].includes(req.body.mode) ? req.body.mode : profile.mode;
    const rawMult = Number(req.body.comboMultiplier);
    const multiplier = Number.isFinite(rawMult) ? Math.min(3.0, Math.max(1.0, rawMult)) : 1.0;

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    let earnedXp = 0;
    let newlyUnlockedStickers = [];
    const baseXp = EFFORT_XP[task.priority] || 30;

    if (task.completed) {
      profile.totalCompleted += 1;
      profile.dailyCompleted += 1;
      if (mode === 'paper') {
        profile.paperCompleted += 1;
      }
      if (multiplier > profile.bestCombo) {
        profile.bestCombo = multiplier;
      }
      earnedXp = Math.round(baseXp * multiplier);
      profile.xp += earnedXp;

      newlyUnlockedStickers = await evaluateStickers(profile, {
        completedMilestone: task.priority === 'boss',
        completedWithSubtasks: Array.isArray(task.subtasks) && task.subtasks.length > 0
      });
    } else {
      profile.totalCompleted = Math.max(0, profile.totalCompleted - 1);
      profile.dailyCompleted = Math.max(0, profile.dailyCompleted - 1);
      profile.xp = Math.max(0, profile.xp - baseXp);
    }

    await profile.save();
    const nextInfo = getLevelInfo(profile.xp);

    res.json({
      task,
      profile: serializeProfile(profile),
      earnedXp,
      leveledUp: nextInfo.level > prevLevel,
      newLevel: nextInfo.level,
      newRank: nextInfo.rank,
      newlyUnlockedStickers
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks/:id/subtasks/:subId/toggle
router.post('/:id/subtasks/:subId/toggle', async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const sub = task.subtasks.id(req.params.subId);
    if (!sub) {
      return res.status(404).json({ error: 'Step not found.' });
    }

    const profile = await getOrCreateProfile();
    const prevLevel = getLevelInfo(profile.xp).level;

    sub.done = !sub.done;
    await task.save();

    const earnedXp = sub.done ? 10 : 0;
    profile.xp = Math.max(0, profile.xp + (sub.done ? 10 : -10));
    await profile.save();

    const nextInfo = getLevelInfo(profile.xp);
    res.json({
      task,
      profile: serializeProfile(profile),
      earnedXp,
      leveledUp: nextInfo.level > prevLevel,
      newLevel: nextInfo.level,
      newRank: nextInfo.rank
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    res.json({ deletedId: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
