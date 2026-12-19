import { Appointment } from '../models/Appointment.js';
import { Treatment } from '../models/Treatment.js';
import { Doctor } from '../models/Doctor.js';
import { Contact } from '../models/Contact.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateBookingId } from '../utils/generateBookingId.js';
import { sendBookingConfirmationEmail } from '../utils/sendEmail.js';

export const CLINIC_SLOTS = [
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
];

/**
 * Returns current YYYY-MM-DD in Asia/Kolkata (IST).
 */
export const getTodayIST = () => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
};

const addDaysIST = (dateStr, offsetDays) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
};

// Public: GET /api/appointments/slots?date=YYYY-MM-DD&doctor=id
export const getAvailableSlots = asyncHandler(async (req, res) => {
  const { date, doctor } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError('Valid date (YYYY-MM-DD) is required.', 400);
  }

  const todayIST = getTodayIST();
  if (date < todayIST) {
    return res.json({
      success: true,
      date,
      isPastDate: true,
      allSlots: CLINIC_SLOTS,
      bookedSlots: CLINIC_SLOTS,
      availableSlots: [],
    });
  }

  let bookedSlots = [];
  if (doctor && doctor !== 'any') {
    const existing = await Appointment.find({
      doctor,
      appointmentDate: date,
      status: { $ne: 'Cancelled' },
    }).select('appointmentTime');
    bookedSlots = existing.map((a) => a.appointmentTime);
  } else {
    const activeDoctorCount = Math.max(1, await Doctor.countDocuments({ isActive: true }));
    const slotCounts = await Appointment.aggregate([
      { $match: { appointmentDate: date, status: { $ne: 'Cancelled' } } },
      { $group: { _id: '$appointmentTime', count: { $sum: 1 } } },
    ]);
    bookedSlots = slotCounts
      .filter((s) => s.count >= activeDoctorCount)
      .map((s) => s._id);
  }

  const availableSlots = CLINIC_SLOTS.filter((slot) => !bookedSlots.includes(slot));

  res.json({
    success: true,
    date,
    isPastDate: false,
    allSlots: CLINIC_SLOTS,
    bookedSlots,
    availableSlots,
  });
});

// Public: POST /api/appointments
export const createAppointment = asyncHandler(async (req, res) => {
  const {
    patientName,
    phone,
    email,
    treatment,
    doctor,
    appointmentDate,
    appointmentTime,
    message,
  } = req.body;

  const todayIST = getTodayIST();
  if (appointmentDate < todayIST) {
    throw new AppError('Cannot book an appointment for a past date.', 400);
  }

  if (!CLINIC_SLOTS.includes(appointmentTime)) {
    throw new AppError('Selected time slot is outside clinic hours.', 400);
  }

  const treatmentDoc = await Treatment.findById(treatment);
  if (!treatmentDoc || !treatmentDoc.isActive) {
    throw new AppError('Selected treatment is not available.', 404);
  }

  let doctorDoc = null;
  if (doctor && doctor !== 'any') {
    doctorDoc = await Doctor.findById(doctor);
    if (!doctorDoc || !doctorDoc.isActive) {
      throw new AppError('Selected doctor is not available.', 404);
    }

    const conflict = await Appointment.findOne({
      doctor: doctorDoc._id,
      appointmentDate,
      appointmentTime,
      status: { $ne: 'Cancelled' },
    });
    if (conflict) {
      throw new AppError(
        `${doctorDoc.name} is already booked at ${appointmentTime} on ${appointmentDate}. Please pick another slot.`,
        409
      );
    }
  } else {
    const activeDoctorCount = Math.max(1, await Doctor.countDocuments({ isActive: true }));
    const existingCount = await Appointment.countDocuments({
      appointmentDate,
      appointmentTime,
      status: { $ne: 'Cancelled' },
    });
    if (existingCount >= activeDoctorCount) {
      throw new AppError(
        `All specialists are booked at ${appointmentTime} on ${appointmentDate}. Please pick another slot.`,
        409
      );
    }
  }

  const bookingId = await generateBookingId();

  const appointment = await Appointment.create({
    bookingId,
    patientName: patientName.trim(),
    phone: phone.replace(/\D/g, '').slice(-10),
    email: email.trim().toLowerCase(),
    treatment: treatmentDoc._id,
    doctor: doctorDoc ? doctorDoc._id : null,
    appointmentDate,
    appointmentTime,
    message: message ? message.trim() : '',
    status: 'Pending',
    statusHistory: [
      {
        status: 'Pending',
        note: 'Appointment booked online by patient.',
        updatedBy: 'Patient',
      },
    ],
  });

  await appointment.populate([
    { path: 'treatment', select: 'title slug category duration priceRange' },
    { path: 'doctor', select: 'name qualification specialization image' },
  ]);

  // Send confirmation email asynchronously without blocking booking response
  sendBookingConfirmationEmail({
    to: appointment.email,
    patientName: appointment.patientName,
    bookingId: appointment.bookingId,
    treatmentTitle: treatmentDoc.title,
    doctorName: doctorDoc?.name,
    appointmentDate,
    appointmentTime,
  });

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully!',
    data: appointment,
  });
});

// Public: GET /api/appointments/track/:bookingId
export const trackAppointment = asyncHandler(async (req, res) => {
  const bookingId = req.params.bookingId.trim().toUpperCase();
  const appointment = await Appointment.findOne({ bookingId })
    .select('-notes')
    .populate('treatment', 'title slug category duration image')
    .populate('doctor', 'name qualification specialization image availability');

  if (!appointment) {
    throw new AppError(`No appointment found with Booking ID "${bookingId}".`, 404);
  }

  res.json({ success: true, data: appointment });
});

// Admin: GET /api/admin/appointments
export const getAdminAppointments = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    date,
    dateFrom,
    dateTo,
    doctor,
    treatment,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 12,
  } = req.query;

  const query = {};

  if (status && status !== 'All') {
    query.status = status;
  }
  if (date) {
    query.appointmentDate = date;
  } else if (dateFrom || dateTo) {
    query.appointmentDate = {};
    if (dateFrom) query.appointmentDate.$gte = dateFrom;
    if (dateTo) query.appointmentDate.$lte = dateTo;
  }
  if (doctor && doctor !== 'All') {
    query.doctor = doctor;
  }
  if (treatment && treatment !== 'All') {
    query.treatment = treatment;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ patientName: regex }, { phone: regex }, { bookingId: regex }, { email: regex }];
  }

  const allowedSortFields = ['createdAt', 'appointmentDate', 'patientName', 'status', 'bookingId'];
  const safeSortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const safeSortDir = sortOrder === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .populate('treatment', 'title slug category duration priceRange')
      .populate('doctor', 'name qualification specialization image')
      .sort({ [safeSortField]: safeSortDir, _id: -1 })
      .skip(skip)
      .limit(limitNum),
    Appointment.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: appointments,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

// Admin: GET /api/admin/appointments/:id
export const getAdminAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('treatment')
    .populate('doctor');

  if (!appointment) {
    throw new AppError('Appointment not found.', 404);
  }

  res.json({ success: true, data: appointment });
});

// Admin: PATCH /api/admin/appointments/:id/status
export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const allowed = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
  if (!allowed.includes(status)) {
    throw new AppError('Invalid appointment status.', 400);
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new AppError('Appointment not found.', 404);
  }

  appointment.status = status;
  appointment.statusHistory.push({
    status,
    note: note || `Status changed to ${status}`,
    updatedBy: req.admin?.name || 'Admin',
    updatedAt: new Date(),
  });

  await appointment.save();
  await appointment.populate([
    { path: 'treatment', select: 'title slug category duration' },
    { path: 'doctor', select: 'name qualification specialization image' },
  ]);

  res.json({ success: true, message: `Status updated to ${status}.`, data: appointment });
});

// Admin: PUT /api/admin/appointments/:id
export const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new AppError('Appointment not found.', 404);
  }

  const editableFields = [
    'patientName',
    'phone',
    'email',
    'treatment',
    'doctor',
    'appointmentDate',
    'appointmentTime',
    'message',
    'notes',
    'status',
  ];

  const prevStatus = appointment.status;
  for (const field of editableFields) {
    if (req.body[field] !== undefined) {
      appointment[field] = req.body[field] === 'any' ? null : req.body[field];
    }
  }

  if (req.body.status && req.body.status !== prevStatus) {
    appointment.statusHistory.push({
      status: req.body.status,
      note: req.body.statusNote || `Updated to ${req.body.status}`,
      updatedBy: req.admin?.name || 'Admin',
      updatedAt: new Date(),
    });
  }

  await appointment.save();
  await appointment.populate([
    { path: 'treatment', select: 'title slug category duration' },
    { path: 'doctor', select: 'name qualification specialization image' },
  ]);

  res.json({ success: true, data: appointment });
});

// Admin: DELETE /api/admin/appointments/:id
export const deleteAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) {
    throw new AppError('Appointment not found.', 404);
  }
  res.json({ success: true, message: 'Appointment deleted.' });
});

// Admin: GET /api/admin/stats
export const getAdminStats = asyncHandler(async (_req, res) => {
  const today = getTodayIST();
  const startDate = addDaysIST(today, -6);

  const [
    total,
    todayCount,
    statusCountsRaw,
    last7DaysRaw,
    treatmentDistRaw,
    todaySchedule,
    recentAppointments,
    unreadContacts,
    activeDoctors,
    activeTreatments,
  ] = await Promise.all([
    Appointment.countDocuments(),
    Appointment.countDocuments({ appointmentDate: today }),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.aggregate([
      { $match: { appointmentDate: { $gte: startDate, $lte: today } } },
      { $group: { _id: '$appointmentDate', count: { $sum: 1 } } },
    ]),
    Appointment.aggregate([
      { $group: { _id: '$treatment', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'treatments',
          localField: '_id',
          foreignField: '_id',
          as: 'treatmentDoc',
        },
      },
      { $unwind: { path: '$treatmentDoc', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: { $ifNull: ['$treatmentDoc.title', 'Other'] },
          value: '$count',
        },
      },
      { $sort: { value: -1 } },
    ]),
    Appointment.find({ appointmentDate: today })
      .populate('treatment', 'title duration')
      .populate('doctor', 'name image')
      .sort({ appointmentTime: 1 })
      .limit(10),
    Appointment.find()
      .populate('treatment', 'title category')
      .populate('doctor', 'name')
      .sort({ createdAt: -1 })
      .limit(6),
    Contact.countDocuments({ isRead: false }),
    Doctor.countDocuments({ isActive: true }),
    Treatment.countDocuments({ isActive: true }),
  ]);

  const statusMap = { Pending: 0, Confirmed: 0, Completed: 0, Cancelled: 0 };
  statusCountsRaw.forEach((item) => {
    if (Object.prototype.hasOwnProperty.call(statusMap, item._id)) {
      statusMap[item._id] = item.count;
    }
  });

  const dateCountMap = new Map(last7DaysRaw.map((d) => [d._id, d.count]));
  const last7Days = [];
  for (let i = -6; i <= 0; i += 1) {
    const dStr = addDaysIST(today, i);
    const label = new Date(`${dStr}T00:00:00Z`).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    last7Days.push({
      date: dStr,
      label,
      appointments: dateCountMap.get(dStr) || 0,
    });
  }

  res.json({
    success: true,
    data: {
      summary: {
        total,
        today: todayCount,
        pending: statusMap.Pending,
        confirmed: statusMap.Confirmed,
        completed: statusMap.Completed,
        cancelled: statusMap.Cancelled,
        unreadContacts,
        activeDoctors,
        activeTreatments,
      },
      statusBreakdown: [
        { name: 'Pending', value: statusMap.Pending },
        { name: 'Confirmed', value: statusMap.Confirmed },
        { name: 'Completed', value: statusMap.Completed },
        { name: 'Cancelled', value: statusMap.Cancelled },
      ],
      last7Days,
      treatmentDistribution: treatmentDistRaw,
      todaySchedule,
      recentAppointments,
    },
  });
});
