const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  completedProblems: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }], default: [] },
  lastVisitedTopic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
  lastVisitedAt: { type: Date, default: null },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Progress', progressSchema);
