import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Mail,
  MessageSquare,
  Phone,
  Printer,
  Search,
  Share2,
  Stethoscope,
  User,
} from 'lucide-react';
import { treatmentService } from '../services/treatmentService';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { CategoryBadge, StatusBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { CLINIC_INFO } from '../data/clinicData';
import { formatDisplayDate, formatIndianPhone, getTodayISTString } from '../utils/formatters';
import { downloadAppointmentICS } from '../utils/calendar';

const STEPS = ['Treatment', 'Specialist', 'Date & Time', 'Your Details', 'Review'];

const patientSchema = z.object({
  patientName: z
    .string()
    .trim()
    .min(2, 'Please enter patient full name (at least 2 characters).')
    .max(80, 'Name is too long.'),
  phone: z
    .string()
    .transform((val) => val.replace(/\D/g, ''))
    .refine((digits) => /^[6-9]\d{9}$/.test(digits), {
      message: 'Enter a valid 10-digit Indian mobile number starting with 6–9.',
    }),
  email: z.string().trim().email('Please enter a valid email address.'),
  message: z.string().max(600, 'Notes must be under 600 characters.').optional(),
});

const DRAFT_KEY = 'smilix_booking_draft_v1';

export const Booking = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() =>
    searchParams.get('tab') === 'track' ? 'track' : 'book'
  );

  const [treatments, setTreatments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [step, setStep] = useState(1);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('any');
  const [selectedDate, setSelectedDate] = useState(() => getTodayISTString());
  const [selectedTime, setSelectedTime] = useState('');

  const [slotsData, setSlotsData] = useState({ allSlots: [], bookedSlots: [], availableSlots: [] });
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const todayIST = getTodayISTString();
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [y, m] = todayIST.split('-').map(Number);
    return { year: y, month: m - 1 };
  });

  const [trackQuery, setTrackQuery] = useState('');
  const [trackResult, setTrackResult] = useState(null);
  const [tracking, setTracking] = useState(false);

  const toast = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    getValues,
  } = useForm({
    resolver: zodResolver(patientSchema),
    mode: 'onChange',
    defaultValues: { patientName: '', phone: '', email: '', message: '' },
  });

  const watchedForm = watch();

  useEffect(() => {
    setActiveTab(searchParams.get('tab') === 'track' ? 'track' : 'book');
  }, [searchParams]);

  // Load treatments & doctors once and apply draft/query params
  useEffect(() => {
    let active = true;
    Promise.all([treatmentService.getAll(), doctorService.getAll()])
      .then(([tRes, dRes]) => {
        if (!active) return;
        const tList = tRes.data || [];
        const dList = dRes.data || [];
        setTreatments(tList);
        setDoctors(dList);

        let restored = {};
        try {
          restored = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
        } catch {
          restored = {};
        }

        const paramTreatment = searchParams.get('treatment');
        const paramDoctor = searchParams.get('doctor');
        const paramDate = searchParams.get('date');

        if (paramTreatment) {
          const found = tList.find((t) => t.slug === paramTreatment || t._id === paramTreatment);
          if (found) setSelectedTreatmentId(found._id);
        } else if (
          restored.selectedTreatmentId &&
          tList.some((t) => t._id === restored.selectedTreatmentId)
        ) {
          setSelectedTreatmentId(restored.selectedTreatmentId);
        }

        if (paramDoctor) {
          const foundDoc = dList.find((d) => d._id === paramDoctor);
          if (foundDoc) setSelectedDoctorId(foundDoc._id);
        } else if (
          restored.selectedDoctorId &&
          (restored.selectedDoctorId === 'any' ||
            dList.some((d) => d._id === restored.selectedDoctorId))
        ) {
          setSelectedDoctorId(restored.selectedDoctorId);
        }

        if (paramDate && paramDate >= todayIST) {
          setSelectedDate(paramDate);
        } else if (restored.selectedDate && restored.selectedDate >= todayIST) {
          setSelectedDate(restored.selectedDate);
        }

        if (restored.selectedTime) setSelectedTime(restored.selectedTime);
        if (restored.patientName) setValue('patientName', restored.patientName);
        if (restored.phone) setValue('phone', restored.phone);
        if (restored.email) setValue('email', restored.email);
        if (restored.message) setValue('message', restored.message);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams, setValue, toast, todayIST]);

  useEffect(() => {
    if (confirmedBooking) return;
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        selectedTreatmentId,
        selectedDoctorId,
        selectedDate,
        selectedTime,
        patientName: watchedForm.patientName,
        phone: watchedForm.phone,
        email: watchedForm.email,
        message: watchedForm.message,
      })
    );
  }, [
    selectedTreatmentId,
    selectedDoctorId,
    selectedDate,
    selectedTime,
    watchedForm.patientName,
    watchedForm.phone,
    watchedForm.email,
    watchedForm.message,
    confirmedBooking,
  ]);

  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    setLoadingSlots(true);
    appointmentService
      .getSlots(selectedDate, selectedDoctorId)
      .then((res) => {
        if (!active) return;
        setSlotsData(res);
        setSelectedTime((prev) => (prev && res.bookedSlots?.includes(prev) ? '' : prev));
      })
      .catch((err) => toast.error(err.message))
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate, selectedDoctorId, toast]);

  const selectedTreatment = useMemo(
    () => treatments.find((t) => t._id === selectedTreatmentId),
    [treatments, selectedTreatmentId]
  );

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d._id === selectedDoctorId) || null,
    [doctors, selectedDoctorId]
  );

  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      cells.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return cells;
  }, [calendarMonth]);

  const monthLabel = new Date(
    Date.UTC(calendarMonth.year, calendarMonth.month, 1)
  ).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  const shiftMonth = (delta) => {
    setCalendarMonth((prev) => {
      const dt = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
    });
  };

  const goNext = () => {
    if (step === 1 && !selectedTreatmentId) {
      toast.error('Please select a treatment to continue.');
      return;
    }
    if (step === 3 && (!selectedDate || !selectedTime)) {
      toast.error('Please choose a date and time slot.');
      return;
    }
    if (step === 4) {
      handleSubmit(() => setStep(5))();
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const confirmBooking = async () => {
    const formValues = getValues();
    setSubmitting(true);
    try {
      const res = await appointmentService.create({
        patientName: formValues.patientName,
        phone: formValues.phone.replace(/\D/g, ''),
        email: formValues.email,
        message: formValues.message || '',
        treatment: selectedTreatmentId,
        doctor: selectedDoctorId === 'any' ? null : selectedDoctorId,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
      });
      setConfirmedBooking(res.data);
      localStorage.removeItem(DRAFT_KEY);
      toast.success(`Appointment confirmed: ${res.data.bookingId}`);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
      } catch {
        // ignore in headless browsers
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackQuery.trim()) {
      toast.error('Enter your Booking ID (e.g., SMX-2026-00001).');
      return;
    }
    setTracking(true);
    setTrackResult(null);
    try {
      const res = await appointmentService.track(trackQuery.trim());
      setTrackResult(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTracking(false);
    }
  };

  const copyBookingId = (id) => {
    navigator.clipboard?.writeText(id);
    toast.success(`Copied ${id}`);
  };

  const resetWizard = () => {
    setConfirmedBooking(null);
    setStep(1);
    setSelectedTime('');
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 py-3 text-sm text-brand-navy placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15 transition';

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Mode Switch */}
        <div className="text-center max-w-2xl mx-auto mb-8 no-print space-y-2.5">
          <CategoryBadge>Online Booking · Navalur, Chennai</CategoryBadge>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-brand-navy tracking-tight">
            Book Your Dental Visit
          </h1>
          <p className="text-sm sm:text-base text-brand-slate tabular-nums">
            {CLINIC_INFO.shortAddress} · Open daily till 9:00 PM
          </p>

          <div className="pt-2 inline-flex rounded-full bg-white p-1 border border-slate-200 shadow-sm">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition ${
                activeTab === 'book'
                  ? 'bg-brand-teal text-white shadow-sm'
                  : 'text-brand-slate hover:text-brand-navy'
              }`}
            >
              New Appointment
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ tab: 'track' })}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition ${
                activeTab === 'track'
                  ? 'bg-brand-teal text-white shadow-sm'
                  : 'text-brand-slate hover:text-brand-navy'
              }`}
            >
              Track Booking
            </button>
          </div>
        </div>

        {/* TRACK TAB */}
        {activeTab === 'track' && (
          <div className="max-w-lg mx-auto rounded-3xl bg-white border border-slate-200 p-7 sm:p-8 shadow-soft">
            <h2 className="font-display text-2xl font-bold text-brand-navy mb-1">
              Track Appointment
            </h2>
            <p className="text-xs text-brand-slate mb-5">
              Enter your booking reference ID (e.g.,{' '}
              <span className="font-mono font-semibold text-brand-navy">SMX-2026-00001</span>).
            </p>
            <form onSubmit={handleTrack} className="flex gap-2.5">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value.toUpperCase())}
                  placeholder="SMX-2026-00001"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm font-mono uppercase text-brand-navy focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15"
                />
              </div>
              <Button type="submit" loading={tracking}>
                Track
              </Button>
            </form>

            {trackResult && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-sky-50/50 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-brand-teal tabular-nums">
                    {trackResult.bookingId}
                  </span>
                  <StatusBadge status={trackResult.status} />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-brand-slate">Patient</p>
                    <p className="font-semibold text-brand-navy">{trackResult.patientName}</p>
                  </div>
                  <div>
                    <p className="text-brand-slate">Treatment</p>
                    <p className="font-semibold text-brand-navy">
                      {trackResult.treatment?.title}
                    </p>
                  </div>
                  <div>
                    <p className="text-brand-slate">Doctor</p>
                    <p className="font-semibold text-brand-navy">
                      {trackResult.doctor?.name || 'Any Available Specialist'}
                    </p>
                  </div>
                  <div>
                    <p className="text-brand-slate">Schedule</p>
                    <p className="font-semibold text-brand-navy tabular-nums">
                      {formatDisplayDate(trackResult.appointmentDate)} ·{' '}
                      {trackResult.appointmentTime}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUCCESS SCREEN */}
        {activeTab === 'book' && confirmedBooking && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200 p-7 sm:p-10 shadow-soft"
          >
            <div className="text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-brand-teal" />
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-brand-navy">
                Appointment Confirmed
              </h2>
              <p className="mt-2 text-sm text-brand-slate">
                Please present this booking ID at our Navalur reception desk.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200 px-5 py-2">
                <span className="font-mono text-base font-bold text-brand-teal tabular-nums">
                  {confirmedBooking.bookingId}
                </span>
                <button
                  type="button"
                  onClick={() => copyBookingId(confirmedBooking.bookingId)}
                  aria-label="Copy booking ID"
                  className="p-1 text-brand-teal hover:opacity-75 no-print"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-8 grid sm:grid-cols-12 gap-6 items-center rounded-2xl border border-slate-200 p-6 bg-slate-50/70">
              <div className="sm:col-span-8 space-y-2.5 text-sm">
                <p>
                  <span className="text-brand-slate">Patient:</span>{' '}
                  <strong className="font-semibold text-brand-navy">
                    {confirmedBooking.patientName}
                  </strong>
                </p>
                <p>
                  <span className="text-brand-slate">Treatment:</span>{' '}
                  <strong className="font-semibold text-brand-navy">
                    {confirmedBooking.treatment?.title}
                  </strong>
                </p>
                <p>
                  <span className="text-brand-slate">Specialist:</span>{' '}
                  <strong className="font-semibold text-brand-navy">
                    {confirmedBooking.doctor?.name || 'Assigned Specialist'}
                  </strong>
                </p>
                <p>
                  <span className="text-brand-slate">Date &amp; Time:</span>{' '}
                  <strong className="font-semibold text-brand-teal tabular-nums">
                    {formatDisplayDate(confirmedBooking.appointmentDate)} ·{' '}
                    {confirmedBooking.appointmentTime}
                  </strong>
                </p>
                <p className="text-xs text-brand-slate">{CLINIC_INFO.shortAddress}</p>
              </div>
              <div className="sm:col-span-4 flex flex-col items-center justify-center bg-white p-3.5 rounded-2xl border border-slate-200">
                <QRCodeSVG
                  value={`SMILIX:${confirmedBooking.bookingId}|${confirmedBooking.appointmentDate}|${confirmedBooking.appointmentTime}`}
                  size={96}
                />
                <span className="mt-1.5 text-[11px] font-medium text-brand-slate">
                  Reception Pass
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 justify-center no-print">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  downloadAppointmentICS({
                    bookingId: confirmedBooking.bookingId,
                    patientName: confirmedBooking.patientName,
                    treatmentTitle: confirmedBooking.treatment?.title || 'Dental Consultation',
                    doctorName: confirmedBooking.doctor?.name,
                    appointmentDate: confirmedBooking.appointmentDate,
                    appointmentTime: confirmedBooking.appointmentTime,
                  })
                }
              >
                <CalendarPlus className="h-4 w-4 text-brand-teal" /> Add to Calendar
              </Button>
              <a
                href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                  `Hi Smilix Dental! My booking ID is ${confirmedBooking.bookingId} on ${confirmedBooking.appointmentDate} at ${confirmedBooking.appointmentTime}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-brand-teal hover:border-brand-teal hover:bg-sky-50 transition"
              >
                <Share2 className="h-3.5 w-3.5" /> WhatsApp
              </a>
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print Receipt
              </Button>
              <Button size="sm" onClick={resetWizard}>
                New Booking
              </Button>
            </div>
          </motion.div>
        )}

        {/* STEP WIZARD */}
        {activeTab === 'book' && !confirmedBooking && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-9 shadow-soft">
            {/* Clean Progress Stepper */}
            <div className="mb-8">
              <div className="flex items-center justify-between text-xs mb-3 overflow-x-auto gap-4">
                {STEPS.map((label, index) => {
                  const num = index + 1;
                  const active = step === num;
                  const done = step > num;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => num < step && setStep(num)}
                      className={`whitespace-nowrap flex items-center gap-1.5 font-semibold transition-colors tabular-nums ${
                        active
                          ? 'text-brand-teal'
                          : done
                          ? 'text-brand-navy cursor-pointer hover:text-brand-teal'
                          : 'text-slate-400'
                      }`}
                    >
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                          active
                            ? 'bg-brand-teal text-white'
                            : done
                            ? 'bg-sky-100 text-brand-teal'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {done ? '✓' : num}
                      </span>
                      {label}
                    </button>
                  );
                })}
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-teal transition-all duration-300 ease-out"
                  style={{ width: `${(step / STEPS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* STEP 1: TREATMENT */}
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy mb-1">
                  Select a Treatment
                </h2>
                <p className="text-sm text-brand-slate mb-6">
                  Choose the treatment or consultation you would like to book.
                </p>
                {loadingCatalog ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <Skeleton key={i} className="h-44 rounded-2xl" />
                    ))}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {treatments.map((t) => {
                      const active = selectedTreatmentId === t._id;
                      return (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() => setSelectedTreatmentId(t._id)}
                          className={`text-left rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col ${
                            active
                              ? 'border-brand-teal ring-2 ring-brand-teal/20 bg-sky-50/70 shadow-sm'
                              : 'border-slate-200 bg-white hover:border-brand-teal/50'
                          }`}
                        >
                          <img
                            src={t.image}
                            alt={t.title}
                            className="h-28 w-full object-cover"
                          />
                          <div className="p-4 flex-1 flex flex-col justify-between">
                            <div>
                              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-sky">
                                {t.category}
                              </span>
                              <p className="font-display text-base font-bold text-brand-navy mt-0.5 leading-snug">
                                {t.title}
                              </p>
                            </div>
                            <p className="text-xs font-medium text-brand-slate mt-2 tabular-nums">
                              {t.duration}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: DOCTOR */}
            {step === 2 && (
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy mb-1">
                  Choose a Specialist (Optional)
                </h2>
                <p className="text-sm text-brand-slate mb-6">
                  Select an MDS specialist or let our desk assign the earliest available doctor.
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedDoctorId('any')}
                    className={`text-left rounded-2xl border p-4 flex items-center gap-3.5 transition ${
                      selectedDoctorId === 'any'
                        ? 'border-brand-teal ring-2 ring-brand-teal/20 bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:border-brand-teal/50'
                    }`}
                  >
                    <div className="h-14 w-14 rounded-full bg-sky-100 text-brand-teal flex items-center justify-center shrink-0">
                      <Stethoscope className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-display text-base font-bold text-brand-navy">
                        Any Available Doctor
                      </p>
                      <p className="text-xs text-brand-slate">Earliest available slot</p>
                    </div>
                  </button>

                  {doctors.map((doc) => {
                    const active = selectedDoctorId === doc._id;
                    return (
                      <button
                        key={doc._id}
                        type="button"
                        onClick={() => setSelectedDoctorId(doc._id)}
                        className={`text-left rounded-2xl border p-4 flex items-center gap-3.5 transition ${
                          active
                            ? 'border-brand-teal ring-2 ring-brand-teal/20 bg-sky-50/70'
                            : 'border-slate-200 bg-white hover:border-brand-teal/50'
                        }`}
                      >
                        <img
                          src={doc.image}
                          alt={doc.name}
                          className="h-14 w-14 rounded-full object-cover object-top shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-base font-bold text-brand-navy truncate">
                            {doc.name}
                          </p>
                          <p className="text-xs font-semibold text-brand-teal truncate">
                            {doc.specialization[0]}
                          </p>
                          <p className="text-xs text-brand-slate tabular-nums">
                            {doc.experience}+ yrs · {doc.availability?.days?.slice(0, 3).join(', ')}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3: DATE & TIME */}
            {step === 3 && (
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-display text-lg font-bold text-brand-navy flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-brand-teal" /> {monthLabel}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => shiftMonth(-1)}
                        aria-label="Previous month"
                        className="p-2 rounded-full border border-slate-200 bg-white text-brand-navy hover:border-brand-teal transition"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => shiftMonth(1)}
                        aria-label="Next month"
                        className="p-2 rounded-full border border-slate-200 bg-white text-brand-navy hover:border-brand-teal transition"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-brand-slate mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 tabular-nums">
                    {calendarDays.map((dateStr, idx) => {
                      if (!dateStr) return <div key={`empty-${idx}`} />;
                      const isPast = dateStr < todayIST;
                      const isSelected = dateStr === selectedDate;
                      const dayNum = Number(dateStr.split('-')[2]);
                      return (
                        <button
                          key={dateStr}
                          type="button"
                          disabled={isPast}
                          onClick={() => {
                            setSelectedDate(dateStr);
                            setSelectedTime('');
                          }}
                          className={`h-10 rounded-full text-xs font-semibold transition ${
                            isPast
                              ? 'text-slate-300 cursor-not-allowed line-through'
                              : isSelected
                              ? 'bg-brand-teal text-white shadow-sm'
                              : 'text-brand-navy hover:bg-sky-100'
                          }`}
                        >
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-display text-lg font-bold text-brand-navy flex items-center gap-2 tabular-nums">
                      <Clock className="h-4 w-4 text-brand-teal" />{' '}
                      {formatDisplayDate(selectedDate)}
                    </span>
                    <span className="text-xs font-semibold text-brand-slate">IST</span>
                  </div>

                  {loadingSlots ? (
                    <div className="grid grid-cols-3 gap-2.5">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <Skeleton key={i} className="h-10 rounded-full" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2.5 tabular-nums">
                      {(slotsData.allSlots || []).map((slot) => {
                        const booked = slotsData.bookedSlots?.includes(slot);
                        const active = selectedTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={booked}
                            onClick={() => setSelectedTime(slot)}
                            className={`py-2.5 px-2 rounded-full text-xs font-semibold border transition ${
                              booked
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                                : active
                                ? 'bg-brand-teal border-brand-teal text-white shadow-sm'
                                : 'border-slate-200 bg-white text-brand-navy hover:border-brand-teal hover:bg-sky-50'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 4: PATIENT DETAILS */}
            {step === 4 && (
              <div className="max-w-xl mx-auto space-y-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                    Patient Details
                  </h2>
                  <p className="text-sm text-brand-slate">
                    Used solely to confirm and coordinate your Navalur appointment.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                    Patient Full Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      {...register('patientName')}
                      placeholder="e.g., Aarav Sharma"
                      className={inputClass}
                    />
                  </div>
                  {errors.patientName && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600">
                      {errors.patientName.message}
                    </p>
                  )}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                      Mobile Number (India) *
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        {...register('phone')}
                        onChange={(e) => {
                          const formatted = formatIndianPhone(e.target.value);
                          setValue('phone', formatted, { shouldValidate: true });
                        }}
                        placeholder="98400 12345"
                        className={`${inputClass} tabular-nums`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        {...register('email')}
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1.5 text-xs font-semibold text-rose-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                    Additional Notes (Optional)
                  </label>
                  <div className="relative">
                    <MessageSquare className="h-4 w-4 text-slate-400 absolute left-4 top-3.5" />
                    <textarea
                      rows={3}
                      {...register('message')}
                      placeholder="Any tooth sensitivity, medical history, or preferred language..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: REVIEW */}
            {step === 5 && (
              <div className="max-w-xl mx-auto space-y-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                    Review &amp; Confirm
                  </h2>
                  <p className="text-sm text-brand-slate">
                    Please verify your appointment summary below before confirming.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-sky-50/50 p-6 space-y-3 text-sm text-brand-navy">
                  <div className="flex justify-between gap-4">
                    <span className="text-brand-slate">Treatment</span>
                    <span className="font-bold text-right">{selectedTreatment?.title}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-brand-slate">Specialist</span>
                    <span className="font-bold text-right">
                      {selectedDoctor ? selectedDoctor.name : 'Any Available Specialist'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-brand-slate">Schedule</span>
                    <span className="font-bold text-brand-teal tabular-nums text-right">
                      {formatDisplayDate(selectedDate)} · {selectedTime}
                    </span>
                  </div>
                  <div className="border-t border-slate-200 my-2" />
                  <div className="flex justify-between gap-4">
                    <span className="text-brand-slate">Patient</span>
                    <span className="font-bold text-right">{watchedForm.patientName}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-brand-slate">Phone</span>
                    <span className="font-bold tabular-nums text-right">
                      +91 {watchedForm.phone}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-brand-slate">Email</span>
                    <span className="font-bold text-right">{watchedForm.email}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-9 pt-6 border-t border-slate-200 flex items-center justify-between">
              <Button
                variant="outline"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1}
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>

              {step < 5 ? (
                <Button onClick={goNext}>Continue</Button>
              ) : (
                <Button loading={submitting} onClick={confirmBooking}>
                  Confirm Appointment
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
