import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, sparse: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    telegramId: { type: String, default: null },
    address: { type: String, required: true },
    coords: {
      lat: { type: Number, default: 41.2858 },
      lng: { type: Number, default: 69.2036 }
    }
  },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: mongoose.Schema.Types.Mixed,
      price: Number,
      quantity: Number,
      selectedModifiers: [{ name: String, price: Number }]
    }
  ],
  totalAmount: { type: Number },
  pricing: {
    subtotal: Number,
    distanceKm: Number,
    deliveryFee: Number,
    discount: { type: Number, default: 0 },
    cashbackEarned: { type: Number, default: 0 },
    total: Number
  },
  promoCodeUsed: { type: String, default: null },
  paymentMethod: {
    type: String,
    default: 'cash'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending'
  },
  status: {
    type: String,
    default: 'new'
  },
  courierCoords: {
    lat: { type: Number, default: 41.2858 },
    lng: { type: Number, default: 69.2036 }
  },
  review: {
    foodRating: { type: Number, min: 1, max: 5 },
    courierRating: { type: Number, min: 1, max: 5 },
    comment: { type: String, default: "", maxlength: 1000 },
    productRatings: [{
      itemIndex: { type: Number, required: true },
      productId: { type: String, default: null },
      productName: { type: String, required: true },
      rating: { type: Number, min: 1, max: 5, required: true },
      comment: { type: String, default: "", maxlength: 500 },
    }],
  },
}, { timestamps: true, strict: false });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
