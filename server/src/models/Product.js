import mongoose from 'mongoose';

const sizeOptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    badge: { type: String, default: '', trim: true },
    badgeTone: {
      type: String,
      enum: ['dark', 'burgundy', 'amber', 'sky', 'emerald', 'rose', 'gold'],
      default: 'dark',
    },
    category: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Men', 'Women', 'All'], default: 'All' },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    sizes: {
      type: [sizeOptionSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Product must have at least one size option.',
      },
    },
    tags: { type: [String], default: [] },
    variant: {
      type: String,
      enum: ['noir', 'burgundy', 'duo', 'bridal', 'gym', 'gym-duo'],
      default: 'noir',
    },
    imageUrl: { type: String, default: '' },
    imageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    active: { type: Boolean, default: true },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ active: 1, sortOrder: 1 });

export const Product = mongoose.model('Product', productSchema);
