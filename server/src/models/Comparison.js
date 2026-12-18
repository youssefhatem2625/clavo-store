import mongoose from 'mongoose';

const comparisonSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    group: { type: String, enum: ['men', 'women'], required: true },
    name: { type: String, required: true, trim: true },
    clavoName: { type: String, required: true, trim: true },
    origPrice: { type: Number, required: true, min: 0 },
    clavoPrice: { type: Number, required: true, min: 0 },
    variant: {
      type: String,
      enum: ['noir', 'burgundy', 'duo', 'bridal', 'gym', 'gym-duo'],
      default: 'noir',
    },
    linkedProductSlug: { type: String, default: '', trim: true, lowercase: true },
    clavoImageUrl: { type: String, default: '' },
    clavoImageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    origImageUrl: { type: String, default: '' },
    origImageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

comparisonSchema.index({ group: 1, active: 1, sortOrder: 1 });

export const Comparison = mongoose.model('Comparison', comparisonSchema);
