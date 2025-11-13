const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Item = require('../models/Item');
const { authenticate, authorizeSupervisor } = require('../middleware/auth');

// Generate order ID
const generateOrderId = async () => {
  const year = new Date().getFullYear();
  const count = await Order.countDocuments();
  const orderNumber = String(count + 1).padStart(4, '0');
  return `RRV-${year}-${orderNumber}`;
};

// Create order (public)
router.post('/', async (req, res) => {
  try {
    const { customerName, items, totalAmount, upiOption } = req.body;

    if (!customerName || !items || !totalAmount || !upiOption) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Items must be a non-empty array' });
    }

    if (![1, 2].includes(upiOption)) {
      return res.status(400).json({ message: 'UPI option must be 1 or 2' });
    }

    // Validate items and calculate total
    let calculatedTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const dbItem = await Item.findById(item.itemId);
      
      if (!dbItem) {
        return res.status(404).json({ message: `Item ${item.itemId} not found` });
      }

      calculatedTotal += dbItem.price * item.quantity;
      orderItems.push({
        itemId: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: item.quantity
      });
    }

    // Validate total amount
    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      return res.status(400).json({ 
        message: 'Total amount mismatch',
        calculated: calculatedTotal,
        provided: totalAmount
      });
    }

    const orderId = await generateOrderId();

    const order = await Order.create({
      orderId,
      customerName,
      items: orderItems,
      totalAmount: calculatedTotal,
      upiOption,
      status: 'PENDING_PAYMENT'
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all orders (authenticated)
router.get('/', authenticate, async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate('items.itemId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single order (public - for user to check status)
router.get('/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate('items.itemId');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update order status (supervisor only)
router.patch('/:orderId/status', authenticate, authorizeSupervisor, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      { status },
      { new: true }
    ).populate('items.itemId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
