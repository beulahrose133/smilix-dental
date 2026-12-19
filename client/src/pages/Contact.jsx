import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { contactService } from '../services/contactService';
import { useToast } from '../context/ToastContext';
import { CategoryBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.'),
  email: z.string().trim().email('Valid email is required.'),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((d) => /^[6-9]\d{9}$/.test(d), 'Enter a valid 10-digit Indian mobile number.'),
  subject: z.string().trim().min(2, 'Subject is required.'),
  message: z.string().trim().min(5, 'Please write at least 5 characters.'),
});

export const Contact = () => {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await contactService.submit(values);
      setSubmitted(true);
      reset();
      toast.success('Thank you. Our Navalur team will reach out shortly.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-brand-navy placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/15 transition';

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <CategoryBadge>Navalur, Chennai</CategoryBadge>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-brand-navy tracking-tight">
            Get in Touch With Smilix Dental
          </h1>
          <p className="text-base text-brand-slate leading-relaxed">
            Reach our patient care desk by phone, WhatsApp, or visit our Thalambur Road hospital near OMR Navalur.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2 shadow-soft">
            <div className="h-10 w-10 rounded-xl bg-sky-50 text-brand-sky flex items-center justify-center mb-1">
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-brand-navy">Clinic Address</h2>
            <p className="text-xs text-brand-slate leading-relaxed">{CLINIC_INFO.address}</p>
          </div>

          <a
            href={`tel:${CLINIC_INFO.phoneRaw}`}
            className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2 shadow-soft hover:border-brand-teal/40 hover:bg-sky-50/40 transition"
          >
            <div className="h-10 w-10 rounded-xl bg-teal-50 text-brand-teal flex items-center justify-center mb-1">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-brand-navy">Telephone</h2>
            <p className="text-sm font-bold text-brand-teal tabular-nums">{CLINIC_INFO.phone}</p>
            <p className="text-xs text-brand-slate">Direct clinic reception</p>
          </a>

          <a
            href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
              'Hello Smilix Dental Navalur, I have a question.'
            )}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2 shadow-soft hover:border-emerald-300 hover:bg-emerald-50/40 transition"
          >
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-1">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-brand-navy">WhatsApp</h2>
            <p className="text-sm font-bold text-emerald-700">Chat with Coordinator</p>
            <p className="text-xs text-brand-slate">Fast replies daily</p>
          </a>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-2 shadow-soft">
            <div className="h-10 w-10 rounded-xl bg-sky-50 text-brand-sky flex items-center justify-center mb-1">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-brand-navy">Working Hours</h2>
            <p className="text-xs font-bold text-brand-navy tabular-nums">
              {CLINIC_INFO.timings.weekdays}
            </p>
            <p className="text-xs text-brand-slate tabular-nums">{CLINIC_INFO.timings.sunday}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 shadow-soft">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy mb-1">
              Send a Message
            </h2>
            <p className="text-sm text-brand-slate mb-6">
              Have a dental concern or billing question? Our coordinator replies promptly.
            </p>

            {submitted ? (
              <div className="rounded-2xl bg-sky-50 border border-sky-100 p-8 text-center space-y-3">
                <div className="mx-auto h-12 w-12 rounded-full bg-brand-teal text-white flex items-center justify-center">
                  <Check className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-brand-navy">Message Received</h3>
                <p className="text-sm text-brand-slate">
                  Thank you for contacting Smilix Dental. We will call or email you soon.
                </p>
                <Button size="sm" variant="outline" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                      Full Name *
                    </label>
                    <input
                      {...register('name')}
                      placeholder="Priya Dharshini"
                      className={inputClass}
                    />
                    {errors.name && (
                      <p className="text-xs font-medium text-rose-600 mt-1">{errors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      {...register('phone')}
                      placeholder="98400 12345"
                      className={`${inputClass} tabular-nums`}
                    />
                    {errors.phone && (
                      <p className="text-xs font-medium text-rose-600 mt-1">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="text-xs font-medium text-rose-600 mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                      Subject *
                    </label>
                    <input
                      {...register('subject')}
                      placeholder="Aligners / Implants Consultation"
                      className={inputClass}
                    />
                    {errors.subject && (
                      <p className="text-xs font-medium text-rose-600 mt-1">
                        {errors.subject.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    {...register('message')}
                    placeholder="Share your dental concern or preferred callback time..."
                    className={inputClass}
                  />
                  {errors.message && (
                    <p className="text-xs font-medium text-rose-600 mt-1">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <Button type="submit" size="lg" loading={submitting} className="w-full">
                  <Send className="h-4 w-4" /> Send Message
                </Button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-soft h-[440px] bg-slate-100">
              <iframe
                title="Smilix Dental Hospital Navalur Map"
                src={CLINIC_INFO.mapEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-brand-slate">
              <span className="flex items-center gap-2 text-brand-navy font-semibold">
                <Mail className="h-4 w-4 text-brand-teal" /> {CLINIC_INFO.email}
              </span>
              <span>Opposite Post Office, Thalambur Rd, Navalur</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
