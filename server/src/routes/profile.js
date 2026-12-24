import express from 'express';
import {
  evaluateStickers,
  getLevelInfo,
  getOrCreateProfile,
  resetDemoData,
  serializeProfile
} from '../config/db.js';

const router = express.Router();

// GET /api/profile
router.get('/', async (_req, res, next) => {
  try {
    const profile = await getOrCreateProfile();
    res.json(serializeProfile(profile));
  } catch (err) {
    next(err);
  }
});

// PATCH /api/profile
router.patch('/', async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile();
    if (['paper', 'mix', 'play'].includes(req.body.mode)) {
      profile.mode = req.body.mode;
    }
    if (typeof req.body.soundEnabled === 'boolean') {
      profile.soundEnabled = req.body.soundEnabled;
    }
    await profile.save();
    res.json(serializeProfile(profile));
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/focus-complete
router.post('/focus-complete', async (_req, res, next) => {
  try {
    const profile = await getOrCreateProfile();
    const prevLevel = getLevelInfo(profile.xp).level;

    profile.focusSprints += 1;
    profile.xp += 50;
    const newlyUnlockedStickers = await evaluateStickers(profile);
    await profile.save();

    const nextInfo = getLevelInfo(profile.xp);
    res.json({
      profile: serializeProfile(profile),
      earnedXp: 50,
      leveledUp: nextInfo.level > prevLevel,
      newLevel: nextInfo.level,
      newRank: nextInfo.rank,
      newlyUnlockedStickers
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/profile/reset
router.post('/reset', async (req, res, next) => {
  try {
    const data = await resetDemoData(req.body.mode);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
