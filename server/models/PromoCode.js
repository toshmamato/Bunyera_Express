import mongoose from 'mongoose';

const promoCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  discountPercent: { type: Number, required: true, min: 1, max: 90 },
  maxDiscount: { type: Number, default: 50000 },
  minOrderAmount: { type: Number, default: 30000 },
  isActive: { type: Boolean, default: true },
  usageLimit: { type: Number, default: 100 },
  usedCount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.PromoCode || mongoose.model('PromoCode', promoCodeSchema);
