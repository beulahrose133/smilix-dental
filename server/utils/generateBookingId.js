import { Counter } from '../models/Counter.js';

/**
 * Generates an atomic sequential booking ID in the format SMX-YYYY-00001.
 */
export const generateBookingId = async () => {
  const year = new Date().getFullYear();
  const key = `appointment_${year}`;

  const counter = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const padded = String(counter.seq).padStart(5, '0');
  return `SMX-${year}-${padded}`;
};
