import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    type: { type: String, enum: ['course'], required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    slug: { type: String, required: true }
  }],
  totalAmount: { type: Number, required: true },
  originalAmount: { type: Number },
  discountAmount: { type: Number, default: 0 },
  promoCode: { type: String, default: '' },
  currency: { type: String, default: 'USD' },
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending',
    index: true
  },
  paymentMethod: { type: String, enum: ['stripe', 'paypal', 'demo'], default: 'demo' },
  paymentId: { type: String },
  paidAt: { type: Date },
  failedAt: { type: Date },
  refundedAt: { type: Date },
  refundReason: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true, versionKey: false });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Order', orderSchema);
