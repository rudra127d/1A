import mongoose from 'mongoose';

const configSchema = new mongoose.Schema({
  upi1: { type: String, required: true },
  upi2: { type: String, required: true }
});

export default mongoose.model('Config', configSchema);
