const express = require('express');
const Topic = require('../models/Topic');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const topics = await Topic.find()
      .sort({ chapter: 1, title: 1 })
      .populate({ path: 'problems', options: { sort: { title: 1 } } });
    res.json(topics);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
