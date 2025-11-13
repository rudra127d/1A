const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

// Get all items (public)
router.get('/', async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single item (public)
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create item (admin only)
router.post('/', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { name, price, imageUrl } = req.body;

    if (!name || !price || !imageUrl) {
      return res.status(400).json({ message: 'Name, price, and imageUrl are required' });
    }

    if (price < 0) {
      return res.status(400).json({ message: 'Price must be positive' });
    }

    const item = await Item.create({ name, price, imageUrl });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update item (admin only)
router.put('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { name, price, imageUrl } = req.body;

    if (price !== undefined && price < 0) {
      return res.status(400).json({ message: 'Price must be positive' });
    }

    const item = await Item.findByIdAndUpdate(
      req.params.id,
      { name, price, imageUrl },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete item (admin only)
router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
