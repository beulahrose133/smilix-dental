import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      required: true,
    },
    note: { type: String, trim: true, default: '' },
    updatedBy: { type: String, trim: true, default: 'System' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const appointmentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    patientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    treatment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Treatment',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null,
    },
    // Stored as YYYY-MM-DD in IST clinic calendar for reliable slot lookups
    appointmentDate: { type: String, required: true, trim: true, index: true },
    appointmentTime: { type: String, required: true, trim: true },
    message: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

appointmentSchema.index({ doctor: 1, appointmentDate: 1, appointmentTime: 1 });
appointmentSchema.index({ patientName: 'text', phone: 'text', bookingId: 'text' });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
