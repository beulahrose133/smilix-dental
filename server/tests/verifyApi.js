import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import app from '../app.js';
import { env } from '../config/env.js';
import { Treatment } from '../models/Treatment.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { Contact } from '../models/Contact.js';
import { Admin } from '../models/Admin.js';
import { Counter } from '../models/Counter.js';
import { treatmentsSeed, doctorsSeed, contactsSeed } from '../seed/seedData.js';

/**
 * Self-contained API & Mongoose schema/route/controller integration verification.
 * Validates Mongoose schemas, JWT auth, Express middleware, booking constraints,
 * double-booking guard, slot lookup, tracking, stats, and contact submission.
 */
const makeId = () => new mongoose.Types.ObjectId();

const run = async () => {
  assert.equal(treatmentsSeed.length, 8, 'Must have 8 dental treatments');
  assert.ok(doctorsSeed.length >= 5, 'Must have 5+ specialists');
  assert.ok(contactsSeed.length >= 3, 'Must have sample contacts');

  for (const t of treatmentsSeed) {
    const doc = new Treatment(t);
    await doc.validate();
  }
  for (const d of doctorsSeed) {
    const doc = new Doctor(d);
    await doc.validate();
  }

  const hashed = await bcrypt.hash('Admin@123', 10);
  const adminId = makeId();
  assert.equal(await bcrypt.compare('Admin@123', hashed), true);
  assert.equal(await bcrypt.compare('WrongPass', hashed), false);

  const store = {
    treatments: treatmentsSeed.map((t) => ({ _id: makeId(), ...t, createdAt: new Date() })),
    doctors: doctorsSeed.map((d) => ({ _id: makeId(), ...d, createdAt: new Date() })),
    appointments: [],
    contacts: contactsSeed.map((c) => ({ _id: makeId(), ...c, createdAt: new Date() })),
    admins: [
      {
        _id: adminId,
        name: 'Dr. Arjun Krishnan (Admin)',
        email: 'admin@smilix.com',
        password: hashed,
        role: 'superadmin',
        comparePassword: (pwd) => bcrypt.compare(pwd, hashed),
      },
    ],
    counter: 0,
  };

  const orig = {
    TreatmentFind: Treatment.find,
    TreatmentFindOne: Treatment.findOne,
    TreatmentFindById: Treatment.findById,
    TreatmentCount: Treatment.countDocuments,
    DoctorFind: Doctor.find,
    DoctorFindById: Doctor.findById,
    DoctorCount: Doctor.countDocuments,
    ApptFind: Appointment.find,
    ApptFindOne: Appointment.findOne,
    ApptFindById: Appointment.findById,
    ApptCount: Appointment.countDocuments,
    ApptCreate: Appointment.create,
    ApptAggregate: Appointment.aggregate,
    ContactCreate: Contact.create,
    ContactFind: Contact.find,
    ContactCount: Contact.countDocuments,
    ContactFindByIdAndUpdate: Contact.findByIdAndUpdate,
    AdminFindOne: Admin.findOne,
    AdminFindById: Admin.findById,
    CounterUpdate: Counter.findByIdAndUpdate,
  };

  const wrapQuery = (rows) => ({
    _rows: rows,
    select() { return this; },
    sort() { return this; },
    skip(n) { this._rows = this._rows.slice(n); return this; },
    limit(n) { this._rows = this._rows.slice(0, n); return this; },
    populate(field) {
      this._rows = this._rows.map((r) => {
        const clone = { ...r };
        if (field === 'treatment' || (Array.isArray(field) && field.some((f) => f.path === 'treatment'))) {
          clone.treatment = store.treatments.find((t) => String(t._id) === String(r.treatment)) || r.treatment;
        }
        if (field === 'doctor' || (Array.isArray(field) && field.some((f) => f.path === 'doctor'))) {
          clone.doctor = store.doctors.find((d) => String(d._id) === String(r.doctor)) || null;
        }
        return clone;
      });
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(this._rows).then(resolve, reject);
    },
  });

  const wrapSingle = (row) => {
    if (row && !row.populate) {
      row.populate = async function pop() {
        this.treatment = store.treatments.find((t) => String(t._id) === String(this.treatment)) || this.treatment;
        this.doctor = store.doctors.find((d) => String(d._id) === String(this.doctor)) || null;
        return this;
      };
      row.save = async function save() { return this; };
    }
    return {
      select() { return this; },
      populate() {
        if (row) {
          row.treatment = store.treatments.find((t) => String(t._id) === String(row.treatment)) || row.treatment;
          row.doctor = store.doctors.find((d) => String(d._id) === String(row.doctor)) || null;
        }
        return this;
      },
      then(resolve, reject) {
        return Promise.resolve(row).then(resolve, reject);
      },
    };
  };

  Treatment.find = (q = {}) => {
    let rows = [...store.treatments];
    if (q.isActive !== undefined) rows = rows.filter((t) => t.isActive === q.isActive);
    if (q.category) rows = rows.filter((t) => t.category === q.category);
    if (q.isFeatured !== undefined) rows = rows.filter((t) => t.isFeatured === q.isFeatured);
    return wrapQuery(rows);
  };
  Treatment.findOne = (q = {}) => wrapSingle(store.treatments.find((t) => t.slug === q.slug) || null);
  Treatment.findById = (id) => wrapSingle(store.treatments.find((t) => String(t._id) === String(id)) || null);
  Treatment.countDocuments = async () => store.treatments.length;

  Doctor.find = (q = {}) => {
    let rows = [...store.doctors];
    if (q.isActive !== undefined) rows = rows.filter((d) => d.isActive === q.isActive);
    return wrapQuery(rows);
  };
  Doctor.findById = (id) => wrapSingle(store.doctors.find((d) => String(d._id) === String(id)) || null);
  Doctor.countDocuments = async () => store.doctors.length;

  Counter.findByIdAndUpdate = async () => ({ seq: ++store.counter });

  Appointment.find = (q = {}) => {
    let rows = [...store.appointments];
    if (q.doctor) rows = rows.filter((a) => String(a.doctor) === String(q.doctor));
    if (q.appointmentDate && typeof q.appointmentDate === 'string') {
      rows = rows.filter((a) => a.appointmentDate === q.appointmentDate);
    }
    if (q.status && typeof q.status === 'string') rows = rows.filter((a) => a.status === q.status);
    if (q.$or) {
      const rx = q.$or[0].patientName;
      rows = rows.filter(
        (a) => rx.test(a.patientName) || rx.test(a.phone) || rx.test(a.bookingId)
      );
    }
    return wrapQuery(rows);
  };
  Appointment.findOne = (q = {}) => {
    const match = store.appointments.find((a) => {
      if (q.bookingId) return a.bookingId === q.bookingId;
      const aDocId = a.doctor?._id || a.doctor;
      return (
        String(aDocId) === String(q.doctor) &&
        a.appointmentDate === q.appointmentDate &&
        a.appointmentTime === q.appointmentTime &&
        a.status !== 'Cancelled'
      );
    });
    return wrapSingle(match || null);
  };
  Appointment.findById = (id) =>
    wrapSingle(store.appointments.find((a) => String(a._id) === String(id)) || null);
  Appointment.countDocuments = async (q = {}) => {
    if (q.appointmentDate) {
      return store.appointments.filter((a) => a.appointmentDate === q.appointmentDate).length;
    }
    return store.appointments.length;
  };
  Appointment.create = async (payload) => {
    const doc = { _id: makeId(), ...payload, createdAt: new Date() };
    store.appointments.push(doc);
    return wrapSingle(doc).then((r) => r);
  };
  Appointment.aggregate = async () => [];

  Contact.create = async (payload) => {
    const doc = { _id: makeId(), ...payload, isRead: false, createdAt: new Date() };
    store.contacts.push(doc);
    return doc;
  };
  Contact.find = () => wrapQuery(store.contacts);
  Contact.countDocuments = async () => store.contacts.filter((c) => !c.isRead).length;
  Contact.findByIdAndUpdate = async (id, upd) => {
    const found = store.contacts.find((c) => String(c._id) === String(id));
    if (found) Object.assign(found, upd);
    return found || null;
  };

  Admin.findOne = (q) => wrapSingle(store.admins.find((a) => a.email === q.email) || null);
  Admin.findById = (id) => wrapSingle(store.admins.find((a) => String(a._id) === String(id)) || null);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  const req = async (path, options = {}) => {
    const { headers: customHeaders, ...restOptions } = options;
    const res = await fetch(`${baseUrl}${path}`, {
      ...restOptions,
      headers: { 'Content-Type': 'application/json', ...(customHeaders || {}) },
    });
    return { status: res.status, data: await res.json() };
  };

  const futureDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() + 4 * 86400000));

  try {
    const health = await req('/health');
    assert.equal(health.status, 200);

    const tRes = await req('/treatments');
    assert.equal(tRes.status, 200);
    assert.equal(tRes.data.count, 8);

    const dRes = await req('/doctors');
    assert.equal(dRes.status, 200);
    assert.equal(dRes.data.count, 6);

    const treatmentId = String(store.treatments[0]._id);
    const doctorId = String(store.doctors[0]._id);

    const pastSlots = await req('/appointments/slots?date=2020-01-01');
    assert.equal(pastSlots.data.isPastDate, true);

    const badPhone = await req('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patientName: 'Test User',
        phone: '12345',
        email: 'test@example.com',
        treatment: treatmentId,
        doctor: doctorId,
        appointmentDate: futureDate,
        appointmentTime: '11:00 AM',
      }),
    });
    assert.equal(badPhone.status, 400);

    const booking = await req('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patientName: 'E2E Patient',
        phone: '9840099887',
        email: 'e2e@example.com',
        treatment: treatmentId,
        doctor: doctorId,
        appointmentDate: futureDate,
        appointmentTime: '11:00 AM',
      }),
    });
    assert.equal(booking.status, 201);
    const created = booking.data.data;
    assert.match(created.bookingId, /^SMX-\d{4}-00001$/);

    const dup = await req('/appointments', {
      method: 'POST',
      body: JSON.stringify({
        patientName: 'Second Patient',
        phone: '9840011223',
        email: 'second@example.com',
        treatment: treatmentId,
        doctor: doctorId,
        appointmentDate: futureDate,
        appointmentTime: '11:00 AM',
      }),
    });
    assert.equal(dup.status, 409);

    const tracked = await req(`/appointments/track/${created.bookingId}`);
    assert.equal(tracked.status, 200);
    assert.equal(tracked.data.data.patientName, 'E2E Patient');

    const contact = await req('/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Navalur Patient',
        email: 'patient@example.com',
        phone: '9840055443',
        subject: 'Whitening',
        message: 'Inquiry about Zoom teeth whitening slots.',
      }),
    });
    assert.equal(contact.status, 201);

    const unauth = await req('/admin/appointments');
    assert.equal(unauth.status, 401);

    const login = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@smilix.com', password: 'Admin@123' }),
    });
    assert.equal(login.status, 200);
    const decoded = jwt.verify(login.data.token, env.jwtSecret);
    assert.equal(decoded.id, String(adminId));

    const authHeaders = { Authorization: `Bearer ${login.data.token}` };

    const search = await req('/admin/appointments?search=9840099887', { headers: authHeaders });
    assert.equal(search.status, 200);
    assert.equal(search.data.data.length, 1);

    const statusUpdate = await req(`/admin/appointments/${created._id}/status`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Confirmed', note: 'Confirmed by front desk' }),
    });
    assert.equal(statusUpdate.status, 200);
    assert.equal(statusUpdate.data.data.status, 'Confirmed');

    const stats = await req('/admin/stats', { headers: authHeaders });
    assert.equal(stats.status, 200);
    assert.equal(stats.data.data.last7Days.length, 7);

    const inbox = await req('/admin/contacts', { headers: authHeaders });
    assert.equal(inbox.status, 200);
    assert.ok(inbox.data.count >= 5);

    console.log('ALL_API_AND_SCHEMA_VERIFICATIONS_PASSED');
  } finally {
    Object.assign(Treatment, {
      find: orig.TreatmentFind,
      findOne: orig.TreatmentFindOne,
      findById: orig.TreatmentFindById,
      countDocuments: orig.TreatmentCount,
    });
    Object.assign(Doctor, {
      find: orig.DoctorFind,
      findById: orig.DoctorFindById,
      countDocuments: orig.DoctorCount,
    });
    Object.assign(Appointment, {
      find: orig.ApptFind,
      findOne: orig.ApptFindOne,
      findById: orig.ApptFindById,
      countDocuments: orig.ApptCount,
      create: orig.ApptCreate,
      aggregate: orig.ApptAggregate,
    });
    Object.assign(Contact, {
      create: orig.ContactCreate,
      find: orig.ContactFind,
      countDocuments: orig.ContactCount,
      findByIdAndUpdate: orig.ContactFindByIdAndUpdate,
    });
    Object.assign(Admin, { findOne: orig.AdminFindOne, findById: orig.AdminFindById });
    Counter.findByIdAndUpdate = orig.CounterUpdate;
    server.close();
  }
};

run().catch((err) => {
  console.error('API verification failed:', err);
  process.exit(1);
});
