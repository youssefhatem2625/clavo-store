import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: {
      type: String,
      required: true,
      enum: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    },
    originalName: { type: String, default: 'upload', trim: true },
    size: { type: Number, required: true, min: 1 },
    etag: { type: String, required: true },
    purpose: { type: String, default: 'general', trim: true },
  },
  { timestamps: true }
);

export const Media = mongoose.model('Media', mediaSchema);
