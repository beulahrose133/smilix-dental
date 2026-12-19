import mongoose from 'mongoose';

const procedureStepSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const treatmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Cosmetic', 'Surgical', 'Kids', 'Orthodontics', 'General'],
    },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    benefits: [{ type: String, trim: true }],
    procedureSteps: [procedureStepSchema],
    duration: { type: String, required: true, trim: true },
    recoveryTime: { type: String, default: 'Minimal (1-2 days)', trim: true },
    painLevel: { type: Number, min: 1, max: 5, default: 2 },
    priceRange: { type: String, default: 'Consultation on visit', trim: true },
    image: { type: String, required: true, trim: true },
    beforeImage: { type: String, trim: true },
    afterImage: { type: String, trim: true },
    faqs: [faqSchema],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Treatment = mongoose.model('Treatment', treatmentSchema);
