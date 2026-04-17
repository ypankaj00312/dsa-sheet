const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  chapter: { type: String, required: true, index: true },
  title: { type: String, required: true },
  description: { type: String },
  problems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }]
});

module.exports = mongoose.model('Topic', topicSchema);
