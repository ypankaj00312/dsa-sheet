const express = require('express');
const Topic = require('../models/Topic');
const Problem = require('../models/Problem');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const topics = await Topic.find().populate('problems');
    res.json(topics);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
