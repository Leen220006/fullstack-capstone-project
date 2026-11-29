const express = require('express');
const router = express.Router();
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('../models/db');

const JWT_SECRET = process.env.JWT_SECRET || 'jwtsecret';

// Register user (/api/auth/register)
router.post('/register', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection('users');
    const existingUser = await collection.findOne({ email: req.body.email });

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const salt = await bcryptjs.genSalt(10);
    const hash = await bcryptjs.hash(req.body.password, salt);

    const newUser = await collection.insertOne({
      email: req.body.email,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      password: hash,
      createdAt: new Date(),
    });

    const payload = { user: { id: newUser.insertedId } };
    const authtoken = jwt.sign(payload, JWT_SECRET);

    res.json({ authtoken, email: req.body.email });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login user (/api/auth/login)
router.post('/login', async (req, res) => {
  try {
    const db = await connectToDatabase();
    const collection = db.collection('users');
    const user = await collection.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = await bcryptjs.compare(req.body.password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const payload = { user: { id: user._id } };
    const authtoken = jwt.sign(payload, JWT_SECRET);

    res.json({
      authtoken,
      userName: user.firstName,
      userEmail: user.email,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile (/api/auth/update)
router.put('/update', async (req, res) => {
  try {
    const email = req.headers.email || req.body.email;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const db = await connectToDatabase();
    const collection = db.collection('users');
    const existingUser = await collection.findOne({ email });

    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedFields = {
      firstName: req.body.name || req.body.firstName || existingUser.firstName,
      lastName: req.body.lastName || existingUser.lastName,
      updatedAt: new Date(),
    };

    await collection.updateOne({ email }, { $set: updatedFields });
    const payload = { user: { id: existingUser._id } };
    const authtoken = jwt.sign(payload, JWT_SECRET);

    res.json({ authtoken, email });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
