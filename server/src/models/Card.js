const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    topic: { type: String, enum: ['DSA', 'OS', 'DBMS', 'HR', 'Other'], default: 'Other' },
    ease: { type: Number, default: 2.5 },
    intervalDays: { type: Number, default: 0 },
    dueDate: { type: Date, default: Date.now, index: true },
    reps: { type: Number, default: 0 },
    lapses: { type: Number, default: 0 },
    lastReviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Card', cardSchema);