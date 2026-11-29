const express = require('express');
const router = express.Router();
const connectToDatabase = require('../models/db');

// Get all gifts (/api/gifts)
router.get('/', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection('gifts');
    const gifts = await collection.find({}).toArray();
    res.json(gifts);
  } catch (e) {
    next(e);
  }
});

// Get single gift by ID (/api/gifts/:id)
router.get('/:id', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection('gifts');
    const id = req.params.id;
    const gift = await collection.findOne({ id });

    if (!gift) {
      return res.status(404).send('Gift not found');
    }

    res.json(gift);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
