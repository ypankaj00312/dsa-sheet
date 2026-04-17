const express = require('express');
const auth = require('../middleware/auth');
const Progress = require('../models/Progress');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user.id });
    res.json(progress || { completedProblems: [] });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { completedProblems } = req.body;
    const progress = await Progress.findOneAndUpdate(
      { user: req.user.id },
      { completedProblems, updatedAt: Date.now() },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(progress);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
