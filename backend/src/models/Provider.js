import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    photoUrl: { type: String },
    displayName: { type: String, required: true },
    categories: [{ type: String, index: true }],
    description: { type: String },
    basePrice: { type: Number, default: 0 },
    location: { type: String },
    availabilitySlots: [{ type: String }],
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const Provider = mongoose.model('Provider', providerSchema);
export default Provider;