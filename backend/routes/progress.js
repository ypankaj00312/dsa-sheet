const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Progress = require('../models/Progress');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user.id }).select('completedProblems lastVisitedTopic lastVisitedAt updatedAt');
    res.json(progress || { completedProblems: [], lastVisitedTopic: null, lastVisitedAt: null });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

router.patch('/problems/:problemId', auth, async (req, res) => {
  try {
    const { problemId } = req.params;
    const { completed } = req.body;

    if (!mongoose.Types.ObjectId.isValid(problemId)) {
      return res.status(400).json({ message: 'Invalid problem id' });
    }
    if (typeof completed !== 'boolean') {
      return res.status(400).json({ message: '`completed` must be a boolean' });
    }

    const update = completed
      ? { $addToSet: { completedProblems: problemId } }
      : { $pull: { completedProblems: problemId } };

    const progress = await Progress.findOneAndUpdate(
      { user: req.user.id },
      { ...update, $set: { updatedAt: Date.now() } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).select('completedProblems lastVisitedTopic lastVisitedAt updatedAt');
    res.json(progress);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

router.patch('/last-visited', auth, async (req, res) => {
  try {
    const { topicId } = req.body;
    if (topicId !== null && topicId !== undefined && !mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: 'Invalid topic id' });
    }

    const progress = await Progress.findOneAndUpdate(
      { user: req.user.id },
      { lastVisitedTopic: topicId || null, lastVisitedAt: topicId ? Date.now() : null, updatedAt: Date.now() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).select('completedProblems lastVisitedTopic lastVisitedAt updatedAt');
    res.json(progress);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { completedProblems } = req.body;
    if (!Array.isArray(completedProblems)) {
      return res.status(400).json({ message: '`completedProblems` must be an array' });
    }

    const dedupedValidIds = Array.from(
      new Set(completedProblems.filter(id => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id)))
    );

    const progress = await Progress.findOneAndUpdate(
      { user: req.user.id },
      { completedProblems: dedupedValidIds, updatedAt: Date.now() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).select('completedProblems lastVisitedTopic lastVisitedAt updatedAt');
    res.json(progress);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
