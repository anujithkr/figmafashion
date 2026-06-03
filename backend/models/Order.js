import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: true
  },
  selectedSize: {
    type: String,
    required: true
  },
  selectedColor: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    required: true
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  orderItems: [orderItemSchema],
  shippingDetails: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true }
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'cancelled'],
    default: 'pending'
  },
  whatsappSent: {
    type: Boolean,
    default: false
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // Supports guest ordering or logged-in users
  }
}, {
  timestamps: true
});

// Create unique, readable order number before saving (e.g., ELEG-20260603-4591)
orderSchema.pre('validate', function (next) {
  if (!this.orderNumber) {
    const prefix = 'ELEG';
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    this.orderNumber = `${prefix}-${dateStr}-${randomSuffix}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);
export default Order;
