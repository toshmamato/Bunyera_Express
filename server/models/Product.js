import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    uz: { type: String, required: true },
    ru: { type: String, default: '' },
    en: { type: String, default: '' }
  },
  description: {
    uz: { type: String, default: '' },
    ru: { type: String, default: '' },
    en: { type: String, default: '' }
  },
  price: { type: Number, required: true },
  image: { type: String, default: '/images/food-default.jpg' },
  category: { type: mongoose.Schema.Types.Mixed, required: true },
  isPopular: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  isHalal: { type: Boolean, default: true },
  prepTimeMinutes: { type: Number, default: 15 },
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 0 },
  modifiers: [
    {
      name: {
        uz: String,
        ru: String,
        en: String
      },
      price: { type: Number, default: 0 }
    }
  ]
}, { timestamps: true, strict: false });

export default mongoose.models.Product || mongoose.model('Product', productSchema);
