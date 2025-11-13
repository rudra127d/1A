const express = require('express');
const router = express.Router();
const Config = require('../models/Config');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

// Get UPI config (public)
router.get('/upi', async (req, res) => {
  try {
    let config = await Config.findOne({ key: 'upi_config' });
    
    if (!config) {
      // Create default config if not exists
      config = await Config.create({
        key: 'upi_config',
        upi1: 'example1@upi',
        upi2: 'example2@upi'
      });
    }
    
    res.json({
      upi1: config.upi1,
      upi2: config.upi2
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update UPI config (admin only)
router.put('/upi', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { upi1, upi2 } = req.body;

    if (!upi1 || !upi2) {
      return res.status(400).json({ message: 'Both UPI IDs are required' });
    }

    let config = await Config.findOne({ key: 'upi_config' });
    
    if (!config) {
      config = await Config.create({
        key: 'upi_config',
        upi1,
        upi2
      });
    } else {
      config.upi1 = upi1;
      config.upi2 = upi2;
      await config.save();
    }

    res.json({
      upi1: config.upi1,
      upi2: config.upi2
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
