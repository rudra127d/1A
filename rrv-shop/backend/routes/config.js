const express = require('express');
const router = express.Router();
const Config = require('../models/Config');
const { authenticate, isAdmin } = require('../middleware/auth');

// Get UPI config (public - for payment)
router.get('/upi', async (req, res) => {
  try {
    const upi1 = await Config.getValue('upi1', 'rudra@upi');
    const upi2 = await Config.getValue('upi2', 'rrvshop@upi');

    res.json({ upi1, upi2 });
  } catch (error) {
    console.error('Get UPI config error:', error);
    res.status(500).json({ message: 'Error fetching UPI config' });
  }
});

// Update UPI config (admin only)
router.put('/upi', authenticate, isAdmin, async (req, res) => {
  try {
    const { upi1, upi2 } = req.body;

    if (!upi1 && !upi2) {
      return res.status(400).json({ message: 'At least one UPI ID is required' });
    }

    const updates = [];

    if (upi1) {
      updates.push(Config.setValue('upi1', upi1));
    }

    if (upi2) {
      updates.push(Config.setValue('upi2', upi2));
    }

    await Promise.all(updates);

    const updatedUpi1 = await Config.getValue('upi1');
    const updatedUpi2 = await Config.getValue('upi2');

    res.json({
      message: 'UPI configuration updated',
      upi1: updatedUpi1,
      upi2: updatedUpi2,
    });
  } catch (error) {
    console.error('Update UPI config error:', error);
    res.status(500).json({ message: 'Error updating UPI config' });
  }
});

module.exports = router;
