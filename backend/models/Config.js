const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true
  },
  upi1: {
    type: String,
    required: true
  },
  upi2: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Config', configSchema);
