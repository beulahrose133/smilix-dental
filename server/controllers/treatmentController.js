import { Treatment } from '../models/Treatment.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getTreatments = asyncHandler(async (req, res) => {
  const { category, search, featured, includeInactive } = req.query;
  const query = {};

  if (includeInactive !== 'true') {
    query.isActive = true;
  }
  if (category && category !== 'All') {
    query.category = category;
  }
  if (featured === 'true') {
    query.isFeatured = true;
  }
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { shortDescription: regex }, { category: regex }];
  }

  const treatments = await Treatment.find(query).sort({ isFeatured: -1, createdAt: 1 });
  res.json({ success: true, count: treatments.length, data: treatments });
});

export const getTreatmentBySlug = asyncHandler(async (req, res) => {
  const treatment = await Treatment.findOne({ slug: req.params.slug, isActive: true });
  if (!treatment) {
    throw new AppError('Treatment not found.', 404);
  }
  res.json({ success: true, data: treatment });
});

export const createTreatment = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.slug && payload.title) {
    payload.slug = payload.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  const treatment = await Treatment.create(payload);
  res.status(201).json({ success: true, data: treatment });
});

export const updateTreatment = asyncHandler(async (req, res) => {
  const treatment = await Treatment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!treatment) {
    throw new AppError('Treatment not found.', 404);
  }
  res.json({ success: true, data: treatment });
});

export const deleteTreatment = asyncHandler(async (req, res) => {
  const treatment = await Treatment.findByIdAndDelete(req.params.id);
  if (!treatment) {
    throw new AppError('Treatment not found.', 404);
  }
  res.json({ success: true, message: 'Treatment deleted.' });
});
