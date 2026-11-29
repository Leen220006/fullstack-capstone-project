/*jshint esversion: 8 */
const express = require('express');
const router = express.Router();
const connectToDatabase = require('./models/db');

// Search gifts by category, age_years, or name
router.get('/', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection('gifts');
    const query = {};

    if (req.query.name && req.query.name.trim() !== '') {
      query.name = { $regex: req.query.name, $options: 'i' };
    }
    if (req.query.category && req.query.category.trim() !== '') {
      query.category = req.query.category;
    }
    if (req.query.age_years) {
      query.age_years = { $lte: parseFloat(req.query.age_years) };
    }

    const gifts = await collection.find(query).toArray();
    res.json(gifts);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
