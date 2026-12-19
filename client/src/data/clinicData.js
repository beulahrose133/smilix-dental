export const CLINIC_INFO = {
  name: 'Smilix Dental Multispeciality Hospital',
  shortName: 'Smilix',
  tagline: 'Your healthiest smile, gently cared for.',
  address: 'First Floor, 102, Thalambur Road, Opposite Post Office (Near OMR), Navalur, Chennai 600130',
  shortAddress: '102 Thalambur Road, Navalur, Chennai 600130',
  phone: '+91 75503 26555',
  phoneRaw: '917550326555',
  emergencyPhone: '+91 75503 26555',
  whatsappNumber: '917550326555',
  email: 'drnivedhapravin@smilix.in',
  secondaryEmail: 'smilixdental@gmail.com',
  website: 'https://smilix.in',
  clinicalDirector: 'Dr. Nivedha Pravin',
  founder: 'Mr. Pravin Palaniyappan',
  timings: {
    weekdays: 'Mon – Sat: 09:00 AM – 09:00 PM',
    sunday: 'Sunday: 10:00 AM – 09:00 PM',
  },
  mapEmbedUrl:
    'https://www.google.com/maps?q=102+Thalambur+Road+Navalur+Chennai+600130&output=embed',
};

/**
 * Checks whether Smilix Dental Navalur is currently open in IST.
 * Mon–Sat: 9:00 AM – 9:00 PM | Sun: 10:00 AM – 9:00 PM
 */
export const getClinicOpenStatus = () => {
  const now = new Date();
  const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(istString);
  const day = istDate.getDay(); // 0 = Sun
  const minutes = istDate.getHours() * 60 + istDate.getMinutes();

  const startMins = day === 0 ? 10 * 60 : 9 * 60;
  const endMins = 21 * 60; // 9:00 PM
  const isOpen = minutes >= startMins && minutes < endMins;

  return {
    isOpen,
    label: isOpen ? 'Open today until 9 PM' : 'Opens tomorrow at 9 AM',
  };
};

export const TRUST_STATS = [
  { label: 'Smiles Cared For', value: 12400, suffix: '+' },
  { label: 'Years of Practice', value: 12, suffix: '+' },
  { label: 'Specialist Surgeons', value: 8, suffix: '' },
  { label: 'Patient Comfort Score', value: 99, suffix: '%' },
];

export const TESTIMONIALS = [
  {
    id: 't1',
    displayName: 'Anitha Subramanian',
    area: 'Sholinganallur, OMR',
    treatment: 'Dental Implants',
    rating: 5,
    quote:
      'From the moment you step in, it feels like a quiet wellness studio rather than a clinic. Dr. Nivedha and the surgical team explained every step gently—my implant healed without discomfort.',
  },
  {
    id: 't2',
    displayName: 'Karthik Venkatesh',
    area: 'Siruseri IT Park',
    treatment: 'Smilix Clear Aligners',
    rating: 5,
    quote:
      'Seeing the 3D digital scan of my smile alignment before starting gave me complete peace of mind. Clear pricing, unhurried visits, and genuinely warm care.',
  },
  {
    id: 't3',
    displayName: 'Nithya Ramachandran',
    area: 'Navalur, Thalambur Rd',
    treatment: 'Kids Dentistry',
    rating: 5,
    quote:
      'My six-year-old was anxious about her first dental visit, yet left smiling. Their calm voice, soft lighting, and patient pace made all the difference.',
  },
  {
    id: 't4',
    displayName: 'Pradeep Sundar',
    area: 'Kelambakkam',
    treatment: 'Microscopic Root Canal',
    rating: 5,
    quote:
      'I walked in with acute toothache and received same-day single-sitting care. Thoughtful, delicate, and completely pain-free.',
  },
];

export const HOME_FAQS = [
  {
    question: 'Where is Smilix Dental located in Navalur?',
    answer:
      'We are situated on the First Floor, 102 Thalambur Road, opposite the Post Office and minutes from OMR Main Road in Navalur, Chennai – 600130.',
  },
  {
    question: 'Are you open on Sundays and late evenings?',
    answer:
      'Yes. To accommodate Navalur families and OMR professionals, we are open Monday through Saturday from 9:00 AM to 9:00 PM, and Sundays from 10:00 AM to 9:00 PM.',
  },
  {
    question: 'How do you make root canals and implants comfortable?',
    answer:
      'We pair topical numbing gel and gentle anesthesia with 3D digital imaging, laser disinfection, and quiet single-sitting protocols so visits remain calm and unhurried.',
  },
  {
    question: 'Do you offer Smilix Clear Aligners and 3D smile previews?',
    answer:
      'Yes. We design custom transparent clear aligners using optical 3D intraoral scanning so you can preview your future alignment before beginning.',
  },
  {
    question: 'What sterilization protocols are followed?',
    answer:
      'Every instrument goes through a multi-stage ultrasonic cleanse and European Class-B vacuum autoclave cycle, opened from sealed sterile pouches right beside your chair.',
  },
];

export const SMILE_QUIZ_QUESTIONS = [
  {
    id: 'goal',
    question: 'What brings you to Smilix Dental today?',
    options: [
      { label: 'Restore a missing tooth with a natural implant', slug: 'dental-implants' },
      { label: 'Align teeth discreetly with Smilix Clear Aligners', slug: 'braces-and-aligners' },
      { label: 'Gentle brightening & polishing', slug: 'teeth-whitening' },
      { label: 'Calm relief from tooth sensitivity or ache', slug: 'root-canal-rct' },
      { label: 'Bespoke porcelain veneers & smile harmony', slug: 'smile-makeover' },
      { label: 'Gentle pediatric visit for my child', slug: 'kids-dentistry' },
    ],
  },
  {
    id: 'timeline',
    question: 'What is your preferred pace?',
    options: [
      { label: 'Immediate comfort & relief today', weight: 'urgent' },
      { label: 'Within 1–2 weeks for an upcoming occasion', weight: 'fast' },
      { label: 'Unhurried multi-month transformation', weight: 'planned' },
    ],
  },
  {
    id: 'priority',
    question: 'What matters most to you?',
    options: [
      { label: 'Natural, subtle aesthetics', weight: 'aesthetic' },
      { label: 'Minimal appointments & gentle comfort', weight: 'comfort' },
      { label: 'Long-term structural durability', weight: 'durability' },
    ],
  },
];

export const HOSPITAL_EQUIPMENT = [
  {
    title: '3D CBCT Low-Dose Imaging',
    subtitle: 'Sub-millimeter digital planning',
    description: 'Maps bone structure and nerve pathways calmly before implants or wisdom tooth care.',
  },
  {
    title: 'Optical 3D Aligner Scanner',
    subtitle: 'Impression-free smile preview',
    description: 'Crafts custom Smilix Clear Aligners, crowns, and bridges without messy moulds.',
  },
  {
    title: 'Soft-Tissue Dental Laser',
    subtitle: 'Gentle stitch-free precision',
    description: 'Enables bloodless gum contouring and deep root canal disinfection with rapid healing.',
  },
  {
    title: 'Class-B Autoclave Suite',
    subtitle: 'Hospital-grade sterile assurance',
    description: 'Individually sealed sterile pouches opened fresh for every guest.',
  },
];
