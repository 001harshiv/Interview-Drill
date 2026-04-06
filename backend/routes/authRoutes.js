const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Sync user from Firebase to MongoDB or return existing
router.post('/sync', async (req, res) => {
  try {
    const { uid, email, name } = req.body;
    if (!uid || !email) return res.status(400).json({ error: 'Missing UID or Email' });

    let user = await User.findOne({ uid });
    if (!user) {
      user = new User({ uid, email, name });
      await user.save();
    }
    
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user details (Onboarding)
router.post('/onboard', async (req, res) => {
  try {
    const { uid, ...profileData } = req.body;
    let user = await User.findOne({ uid });
    
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Update with incoming data
    Object.assign(user, profileData);
    user.isOnboarded = true;
    
    await user.save();
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user profile
router.get('/:uid', async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.params.uid });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
