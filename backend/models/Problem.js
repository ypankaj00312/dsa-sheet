const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  description: { type: String },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  youtubeLink: { type: String },
  practiceLink: { type: String },
  articleLink: { type: String },
  topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true }
});

module.exports = mongoose.model('Problem', problemSchema);
