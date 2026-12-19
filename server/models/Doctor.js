import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    experience: { type: Number, required: true, min: 0 },
    specialization: [{ type: String, required: true, trim: true }],
    availability: {
      days: {
        type: [String],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      timings: {
        type: String,
        default: '09:30 AM - 08:00 PM',
      },
    },
    bio: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5, default: 4.9 },
    languages: { type: [String], default: ['English', 'Tamil'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Doctor = mongoose.model('Doctor', doctorSchema);
