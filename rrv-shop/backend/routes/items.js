const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { authenticate, isAdmin } = require('../middleware/auth');

// Get all items (public)
router.get('/', async (req, res) => {
  try {
    const items = await Item.find({ isAvailable: true }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ message: 'Error fetching items' });
  }
});

// Get all items including unavailable (admin only)
router.get('/all', authenticate, isAdmin, async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    console.error('Get all items error:', error);
    res.status(500).json({ message: 'Error fetching items' });
  }
});

// Get single item
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ message: 'Error fetching item' });
  }
});

// Create item (admin only)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, price, imageUrl, description } = req.body;

    if (!name || !price || !imageUrl) {
      return res.status(400).json({ message: 'Name, price, and image are required' });
    }

    const item = new Item({
      name,
      price,
      imageUrl,
      description,
    });

    await item.save();
    res.status(201).json(item);
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ message: 'Error creating item' });
  }
});

// Update item (admin only)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, price, imageUrl, description, isAvailable } = req.body;

    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (name !== undefined) item.name = name;
    if (price !== undefined) item.price = price;
    if (imageUrl !== undefined) item.imageUrl = imageUrl;
    if (description !== undefined) item.description = description;
    if (isAvailable !== undefined) item.isAvailable = isAvailable;

    await item.save();
    res.json(item);
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ message: 'Error updating item' });
  }
});

// Delete item (admin only)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ message: 'Error deleting item' });
  }
});

module.exports = router;
