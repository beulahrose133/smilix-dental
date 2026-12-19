import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Treatment } from '../models/Treatment.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { Contact } from '../models/Contact.js';
import { Admin } from '../models/Admin.js';
import { Counter } from '../models/Counter.js';
import { treatmentsSeed, doctorsSeed, contactsSeed } from '../seed/seedData.js';

const oid = () => new mongoose.Types.ObjectId();

const getRelISTDate = (offsetDays) => {
  const istNow = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const [y, m, d] = istNow.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + offsetDays)).toISOString().slice(0, 10);
};

/**
 * Installs a lightweight in-memory Mongoose store ONLY when local MongoDB is unreachable
 * in development, so `npm run dev` works seamlessly without requiring a local mongod install.
 */
export const activateMemoryFallback = async () => {
  const hashed = await bcrypt.hash('Admin@123', 10);
  const adminId = oid();
  const treatments = treatmentsSeed.map((t) => ({ _id: oid(), ...t, createdAt: new Date() }));
  const doctors = doctorsSeed.map((d) => ({ _id: oid(), ...d, createdAt: new Date() }));
  const contacts = contactsSeed.map((c) => ({ _id: oid(), ...c, createdAt: new Date() }));

  const samplePatients = [
    { name: 'Aarav Sharma', phone: '9840112233', email: 'aarav.s@example.com', offset: 0, time: '10:00 AM', status: 'Confirmed', tIdx: 0, dIdx: 0 },
    { name: 'Sneha Balasubramanian', phone: '9790445566', email: 'sneha.b@example.com', offset: 0, time: '11:00 AM', status: 'Pending', tIdx: 2, dIdx: 3 },
    { name: 'Rohan Karthikeyan', phone: '9884556677', email: 'rohan.k@example.com', offset: 0, time: '12:00 PM', status: 'Confirmed', tIdx: 1, dIdx: 1 },
    { name: 'Lakshmi Narayanan', phone: '9444223344', email: 'lakshmi.n@example.com', offset: 0, time: '03:30 PM', status: 'Pending', tIdx: 3, dIdx: 2 },
    { name: 'Vivaan Prakash', phone: '9962334455', email: 'vivaan.p@example.com', offset: 0, time: '05:00 PM', status: 'Completed', tIdx: 5, dIdx: 4 },
    { name: 'Deepika Murugan', phone: '9841223399', email: 'deepika.m@example.com', offset: 1, time: '10:30 AM', status: 'Confirmed', tIdx: 4, dIdx: 3 },
    { name: 'Harishankar V', phone: '9600118899', email: 'harishankar@example.com', offset: 1, time: '04:00 PM', status: 'Pending', tIdx: 7, dIdx: 0 },
    { name: 'Surya Prakash', phone: '9789112200', email: 'surya.p@example.com', offset: -1, time: '10:00 AM', status: 'Completed', tIdx: 1, dIdx: 1 },
    { name: 'Arvind Swaminathan', phone: '9940998877', email: 'arvind.s@example.com', offset: -2, time: '06:00 PM', status: 'Cancelled', tIdx: 0, dIdx: 0 },
  ];

  const year = new Date().getFullYear();
  const appointments = samplePatients.map((p, idx) => ({
    _id: oid(),
    bookingId: `SMX-${year}-${String(idx + 1).padStart(5, '0')}`,
    patientName: p.name,
    phone: p.phone,
    email: p.email,
    treatment: treatments[p.tIdx]._id,
    doctor: doctors[p.dIdx]._id,
    appointmentDate: getRelISTDate(p.offset),
    appointmentTime: p.time,
    message: 'Routine dental consultation.',
    notes: '',
    status: p.status,
    statusHistory: [{ status: p.status, note: `Initial status: ${p.status}`, updatedBy: 'System', updatedAt: new Date() }],
    createdAt: new Date(),
  }));

  const store = {
    treatments,
    doctors,
    appointments,
    contacts,
    admins: [
      {
        _id: adminId,
        name: 'Dr. Nivedha Pravin (Admin)',
        email: 'admin@smilix.com',
        password: hashed,
        role: 'superadmin',
        comparePassword: (pwd) => bcrypt.compare(pwd, hashed),
      },
    ],
    counter: appointments.length,
  };

  const populateRow = (r) => {
    if (!r) return r;
    const tId = r.treatment?._id || r.treatment;
    const dId = r.doctor?._id || r.doctor;
    const clone = { ...r };
    if (tId) clone.treatment = store.treatments.find((t) => String(t._id) === String(tId)) || r.treatment;
    if (dId) clone.doctor = store.doctors.find((d) => String(d._id) === String(dId)) || null;
    else clone.doctor = null;
    clone.populate = async () => clone;
    clone.save = async () => {
      const idx = store.appointments.findIndex((a) => String(a._id) === String(clone._id));
      if (idx >= 0) store.appointments[idx] = { ...clone, treatment: tId, doctor: dId };
      return clone;
    };
    return clone;
  };

  const wrapQuery = (rows, doPopulate = false) => {
    const q = {
      _rows: rows,
      select() { return this; },
      sort() { return this; },
      skip(n) { this._rows = this._rows.slice(n); return this; },
      limit(n) { this._rows = this._rows.slice(0, n); return this; },
      populate() { this._rows = this._rows.map(populateRow); return this; },
      then(resolve, reject) {
        const out = doPopulate ? this._rows.map(populateRow) : this._rows;
        return Promise.resolve(out).then(resolve, reject);
      },
    };
    return q;
  };

  const wrapSingle = (row) => {
    let val = row;
    return {
      select() { return this; },
      populate() {
        val = val ? populateRow(val) : null;
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve(val).then(resolve, reject);
      },
    };
  };

  Treatment.find = (q = {}) => {
    let rows = [...store.treatments];
    if (q.isActive !== undefined) rows = rows.filter((t) => t.isActive === q.isActive);
    if (q.category) rows = rows.filter((t) => t.category === q.category);
    if (q.isFeatured !== undefined) rows = rows.filter((t) => t.isFeatured === q.isFeatured);
    if (q.$or) {
      const rx = q.$or[0].title;
      rows = rows.filter((t) => rx.test(t.title) || rx.test(t.shortDescription) || rx.test(t.category));
    }
    return wrapQuery(rows);
  };
  Treatment.findOne = (q = {}) => wrapSingle(store.treatments.find((t) => t.slug === q.slug) || null);
  Treatment.findById = (id) => wrapSingle(store.treatments.find((t) => String(t._id) === String(id)) || null);
  Treatment.countDocuments = async () => store.treatments.length;
  Treatment.create = async (payload) => {
    const doc = { _id: oid(), isActive: true, ...payload, createdAt: new Date() };
    store.treatments.push(doc);
    return doc;
  };
  Treatment.findByIdAndUpdate = async (id, upd) => {
    const found = store.treatments.find((t) => String(t._id) === String(id));
    if (found) Object.assign(found, upd);
    return found || null;
  };
  Treatment.findByIdAndDelete = async (id) => {
    const idx = store.treatments.findIndex((t) => String(t._id) === String(id));
    return idx >= 0 ? store.treatments.splice(idx, 1)[0] : null;
  };

  Doctor.find = (q = {}) => {
    let rows = [...store.doctors];
    if (q.isActive !== undefined) rows = rows.filter((d) => d.isActive === q.isActive);
    return wrapQuery(rows);
  };
  Doctor.findById = (id) => wrapSingle(store.doctors.find((d) => String(d._id) === String(id)) || null);
  Doctor.countDocuments = async () => store.doctors.length;
  Doctor.create = async (payload) => {
    const doc = { _id: oid(), isActive: true, ...payload, createdAt: new Date() };
    store.doctors.push(doc);
    return doc;
  };
  Doctor.findByIdAndUpdate = async (id, upd) => {
    const found = store.doctors.find((d) => String(d._id) === String(id));
    if (found) Object.assign(found, upd);
    return found || null;
  };
  Doctor.findByIdAndDelete = async (id) => {
    const idx = store.doctors.findIndex((d) => String(d._id) === String(id));
    return idx >= 0 ? store.doctors.splice(idx, 1)[0] : null;
  };

  Counter.findByIdAndUpdate = async () => ({ seq: ++store.counter });

  Appointment.find = (q = {}) => {
    let rows = [...store.appointments];
    if (q.doctor) rows = rows.filter((a) => String(a.doctor?._id || a.doctor) === String(q.doctor));
    if (q.treatment) rows = rows.filter((a) => String(a.treatment?._id || a.treatment) === String(q.treatment));
    if (q.appointmentDate && typeof q.appointmentDate === 'string') {
      rows = rows.filter((a) => a.appointmentDate === q.appointmentDate);
    }
    if (q.status && typeof q.status === 'string') rows = rows.filter((a) => a.status === q.status);
    if (q.status?.$ne) rows = rows.filter((a) => a.status !== q.status.$ne);
    if (q.$or) {
      const rx = q.$or[0].patientName;
      rows = rows.filter((a) => rx.test(a.patientName) || rx.test(a.phone) || rx.test(a.bookingId));
    }
    return wrapQuery(rows);
  };
  Appointment.findOne = (q = {}) => {
    const match = store.appointments.find((a) => {
      if (q.bookingId) return a.bookingId === q.bookingId;
      return (
        String(a.doctor?._id || a.doctor) === String(q.doctor) &&
        a.appointmentDate === q.appointmentDate &&
        a.appointmentTime === q.appointmentTime &&
        a.status !== 'Cancelled'
      );
    });
    return wrapSingle(match ? populateRow(match) : null);
  };
  Appointment.findById = (id) => {
    const found = store.appointments.find((a) => String(a._id) === String(id));
    return wrapSingle(found ? populateRow(found) : null);
  };
  Appointment.countDocuments = async (q = {}) => {
    let rows = [...store.appointments];
    if (q.appointmentDate) rows = rows.filter((a) => a.appointmentDate === q.appointmentDate);
    if (q.appointmentTime) rows = rows.filter((a) => a.appointmentTime === q.appointmentTime);
    if (q.status?.$ne) rows = rows.filter((a) => a.status !== q.status.$ne);
    return rows.length;
  };
  Appointment.create = async (payload) => {
    const doc = { _id: oid(), ...payload, createdAt: new Date() };
    store.appointments.unshift(doc);
    return populateRow(doc);
  };
  Appointment.findByIdAndDelete = async (id) => {
    const idx = store.appointments.findIndex((a) => String(a._id) === String(id));
    return idx >= 0 ? store.appointments.splice(idx, 1)[0] : null;
  };
  Appointment.aggregate = async (pipeline) => {
    if (pipeline?.[0]?.$group?._id === '$status') {
      const counts = {};
      store.appointments.forEach((a) => {
        counts[a.status] = (counts[a.status] || 0) + 1;
      });
      return Object.entries(counts).map(([_id, count]) => ({ _id, count }));
    }
    if (pipeline?.[1]?.$lookup?.from === 'treatments') {
      const counts = {};
      store.appointments.forEach((a) => {
        const t = store.treatments.find((x) => String(x._id) === String(a.treatment?._id || a.treatment));
        const name = t?.title || 'Other';
        counts[name] = (counts[name] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }
    if (pipeline?.[0]?.$match?.appointmentDate?.$gte) {
      const counts = {};
      store.appointments.forEach((a) => {
        counts[a.appointmentDate] = (counts[a.appointmentDate] || 0) + 1;
      });
      return Object.entries(counts).map(([_id, count]) => ({ _id, count }));
    }
    return [];
  };

  Contact.create = async (payload) => {
    const doc = { _id: oid(), ...payload, isRead: false, createdAt: new Date() };
    store.contacts.unshift(doc);
    return doc;
  };
  Contact.find = () => wrapQuery(store.contacts);
  Contact.countDocuments = async (q = {}) =>
    q.isRead === false ? store.contacts.filter((c) => !c.isRead).length : store.contacts.length;
  Contact.findByIdAndUpdate = async (id, upd) => {
    const found = store.contacts.find((c) => String(c._id) === String(id));
    if (found) Object.assign(found, upd);
    return found || null;
  };
  Contact.findByIdAndDelete = async (id) => {
    const idx = store.contacts.findIndex((c) => String(c._id) === String(id));
    return idx >= 0 ? store.contacts.splice(idx, 1)[0] : null;
  };

  Admin.findOne = (q) => wrapSingle(store.admins.find((a) => a.email === q.email) || null);
  Admin.findById = (id) => wrapSingle(store.admins.find((a) => String(a._id) === String(id)) || null);

  console.log('In-memory development store active (8 treatments, 6 doctors, 9 sample bookings).');
  console.log('Admin Login: admin@smilix.com / Admin@123');
};
