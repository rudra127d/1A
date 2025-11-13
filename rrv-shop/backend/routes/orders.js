const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Item = require('../models/Item');
const Config = require('../models/Config');
const { authenticate, isSupervisorOrAdmin } = require('../middleware/auth');

// Create order (public)
router.post('/', async (req, res) => {
  try {
    const { customerName, items, upiOption } = req.body;

    if (!customerName || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Customer name and items are required' });
    }

    if (!upiOption || ![1, 2].includes(upiOption)) {
      return res.status(400).json({ message: 'Valid UPI option (1 or 2) is required' });
    }

    // Validate and calculate total amount
    let totalAmount = 0;
    const orderItems = [];

    for (const orderItem of items) {
      const item = await Item.findById(orderItem.itemId);
      if (!item) {
        return res.status(400).json({ message: `Item ${orderItem.itemId} not found` });
      }
      if (!item.isAvailable) {
        return res.status(400).json({ message: `Item ${item.name} is not available` });
      }

      const quantity = orderItem.quantity || 1;
      totalAmount += item.price * quantity;

      orderItems.push({
        itemId: item._id,
        name: item.name,
        price: item.price,
        quantity,
      });
    }

    // Generate order ID
    const orderId = await Order.generateOrderId();

    // Create order
    const order = new Order({
      orderId,
      customerName,
      items: orderItems,
      totalAmount,
      upiOption,
      status: 'PENDING_PAYMENT',
    });

    await order.save();

    // Get UPI ID for payment
    const upiId = await Config.getValue(`upi${upiOption}`, `default${upiOption}@upi`);

    res.status(201).json({
      order,
      upiPaymentUrl: `upi://pay?pa=${upiId}&pn=RRV%20Shop&am=${totalAmount}&cu=INR&tn=Order%20${orderId}`,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Error creating order' });
  }
});

// Get all orders (supervisor/admin only)
router.get('/', authenticate, isSupervisorOrAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};

    const orders = await Order.find(filter)
      .populate('items.itemId')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

// Get single order
router.get('/:orderId', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate('items.itemId');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Error fetching order' });
  }
});

// Update order status (supervisor/admin only)
router.patch('/:orderId/status', authenticate, isSupervisorOrAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ message: 'Valid status is required' });
    }

    const order = await Order.findOne({ orderId: req.params.orderId });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Error updating order status' });
  }
});

module.exports = router;
