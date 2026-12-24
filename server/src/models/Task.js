import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  done: {
    type: Boolean,
    default: false
  }
});

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140
    },
    completed: {
      type: Boolean,
      default: false
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'boss'],
      default: 'medium'
    },
    category: {
      type: String,
      enum: ['study', 'code', 'work', 'personal', 'health'],
      default: 'study'
    },
    due: {
      type: String,
      default: ''
    },
    completedAt: {
      type: Date,
      default: null
    },
    order: {
      type: Number,
      default: 0
    },
    subtasks: {
      type: [subtaskSchema],
      default: []
    }
  },
  { timestamps: true }
);

export const Task = mongoose.model('Task', taskSchema);
