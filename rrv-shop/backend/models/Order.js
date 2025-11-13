const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true,
  },
  customerName: {
    type: String,
    required: true,
    trim: true,
  },
  items: [{
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
    },
    name: String,
    price: Number,
    quantity: {
      type: Number,
      default: 1,
      min: 1,
    },
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  upiOption: {
    type: Number,
    required: true,
    enum: [1, 2],
  },
  status: {
    type: String,
    enum: ['PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED'],
    default: 'PENDING_PAYMENT',
  },
}, {
  timestamps: true,
});

// Generate order ID in format RRV-2025-0001
orderSchema.statics.generateOrderId = async function() {
  const year = new Date().getFullYear();
  const prefix = `RRV-${year}-`;

  // Find the last order for this year
  const lastOrder = await this.findOne({
    orderId: new RegExp(`^${prefix}`)
  }).sort({ orderId: -1 });

  let nextNumber = 1;
  if (lastOrder) {
    const lastNumber = parseInt(lastOrder.orderId.split('-')[2]);
    nextNumber = lastNumber + 1;
  }

  return `${prefix}${String(nextNumber).padStart(4, '0')}`;
};

module.exports = mongoose.model('Order', orderSchema);
