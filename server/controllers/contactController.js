import { Contact } from '../models/Contact.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  const contact = await Contact.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    subject: subject.trim(),
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting Smilix Dental. Our team will reach out shortly.',
    data: contact,
  });
});

export const getContacts = asyncHandler(async (_req, res) => {
  const contacts = await Contact.find().sort({ isRead: 1, createdAt: -1 });
  res.json({ success: true, count: contacts.length, data: contacts });
});

export const markContactRead = asyncHandler(async (req, res) => {
  const isRead = req.body.isRead !== undefined ? Boolean(req.body.isRead) : true;
  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { isRead },
    { new: true }
  );
  if (!contact) {
    throw new AppError('Contact message not found.', 404);
  }
  res.json({ success: true, data: contact });
});

export const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) {
    throw new AppError('Contact message not found.', 404);
  }
  res.json({ success: true, message: 'Contact message deleted.' });
});
