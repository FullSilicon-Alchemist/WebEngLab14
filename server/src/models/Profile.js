import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'default'
    },
    mode: {
      type: String,
      enum: ['paper', 'mix', 'play'],
      default: 'mix'
    },
    xp: {
      type: Number,
      default: 55
    },
    totalCompleted: {
      type: Number,
      default: 1
    },
    dailyCompleted: {
      type: Number,
      default: 1
    },
    dailyDate: {
      type: String,
      default: ''
    },
    streak: {
      type: Number,
      default: 1
    },
    bestCombo: {
      type: Number,
      default: 1.0
    },
    focusSprints: {
      type: Number,
      default: 0
    },
    paperCompleted: {
      type: Number,
      default: 0
    },
    soundEnabled: {
      type: Boolean,
      default: true
    },
    unlockedStickers: {
      type: Map,
      of: Number,
      default: () => new Map([['first_check', Date.now()]])
    }
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
