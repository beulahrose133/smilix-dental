import { Doctor } from '../models/Doctor.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDoctors = asyncHandler(async (req, res) => {
  const { specialization, includeInactive } = req.query;
  const query = {};

  if (includeInactive !== 'true') {
    query.isActive = true;
  }
  if (specialization && specialization !== 'All') {
    query.specialization = { $in: [new RegExp(specialization.trim(), 'i')] };
  }

  const doctors = await Doctor.find(query).sort({ experience: -1, createdAt: 1 });
  res.json({ success: true, count: doctors.length, data: doctors });
});

export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor || !doctor.isActive) {
    throw new AppError('Doctor not found.', 404);
  }
  res.json({ success: true, data: doctor });
});

export const createDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.create(req.body);
  res.status(201).json({ success: true, data: doctor });
});

export const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!doctor) {
    throw new AppError('Doctor not found.', 404);
  }
  res.json({ success: true, data: doctor });
});

export const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) {
    throw new AppError('Doctor not found.', 404);
  }
  res.json({ success: true, message: 'Doctor deleted.' });
});
