import { Treatment } from '../models/Treatment.js';
import { Doctor } from '../models/Doctor.js';
import { Appointment } from '../models/Appointment.js';
import { Contact } from '../models/Contact.js';
import { Admin } from '../models/Admin.js';
import { Counter } from '../models/Counter.js';

const getRelativeISTDate = (offsetDays) => {
  const istNow = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const [y, m, d] = istNow.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  return dt.toISOString().slice(0, 10);
};

export const treatmentsSeed = [
  {
    title: 'Dental Implants',
    slug: 'dental-implants',
    category: 'Surgical',
    shortDescription:
      'Permanent titanium & zirconia tooth replacements engineered for natural bite strength and lifelike aesthetics.',
    description:
      'Our 3D CBCT-guided dental implants restore missing teeth from root to crown. Using Swiss-grade biocompatible titanium fixtures and custom-milled ceramic crowns, we deliver a seamless, lifetime tooth replacement with keyhole precision and minimal recovery time.',
    benefits: [
      '98.6% clinical long-term success rate',
      'Preserves jawbone density & facial contour',
      '3D computer-guided keyhole placement',
      'Matches natural enamel shade & translucency',
    ],
    procedureSteps: [
      { title: '3D CBCT Scan & Digital Planning', description: 'Low-dose 3D imaging maps bone density and nerve pathways.' },
      { title: 'Guided Implant Placement', description: 'Pain-free keyhole placement under local anesthesia.' },
      { title: 'Osseointegration Healing', description: 'Biocompatible titanium integrates naturally with jawbone.' },
      { title: 'Custom Zirconia Crown', description: 'Digital scan crafts a natural-looking permanent crown.' },
    ],
    duration: '45–60 mins per implant',
    recoveryTime: '2–3 days mild tenderness',
    painLevel: 2,
    priceRange: '₹22,000 – ₹45,000',
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'Is the dental implant procedure painful?', answer: 'No. With computer-guided anesthesia and keyhole placement, patients typically experience only mild pressure.' },
      { question: 'How long do dental implants last?', answer: 'With routine brushing and 6-month checkups, implants can last 25+ years or a lifetime.' },
    ],
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'Root Canal (RCT)',
    slug: 'root-canal-rct',
    category: 'General',
    shortDescription:
      'Single-sitting microscopic root canal therapy that eliminates toothache and saves your natural tooth comfortably.',
    description:
      'Forget painful root canals. At Smilix Dental, our endodontists use Zeiss dental microscopes, apex locators, and rotary nickel-titanium instruments to complete painless, sterile root canal therapy—often in a single 45-minute visit.',
    benefits: [
      'Single-sitting painless procedure',
      'Microscopic precision removes 100% infection',
      'Saves natural tooth from extraction',
      'Immediate pain relief from deep decay',
    ],
    procedureSteps: [
      { title: 'Digital X-Ray & Painless Numbing', description: 'Topical gel followed by gentle computerized anesthesia.' },
      { title: 'Microscopic Canal Cleaning', description: 'Infected pulp is gently cleared using flexible rotary files.' },
      { title: 'Laser Disinfection', description: 'Sterilizes microscopic tubules for long-term sealing.' },
      { title: 'Bioceramic Seal & Crown', description: 'Tooth is sealed and reinforced with a digital ceramic crown.' },
    ],
    duration: '45 mins (Single Sitting)',
    recoveryTime: 'Same day normal eating',
    painLevel: 1,
    priceRange: '₹4,500 – ₹9,500',
    image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'Can my root canal finish in one visit?', answer: 'Over 85% of routine cases are completed in a single 45-minute appointment.' },
      { question: 'Do I need a crown after RCT?', answer: 'Yes, back teeth especially benefit from a zirconia or E-max crown to prevent fractures.' },
    ],
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'Teeth Whitening',
    slug: 'teeth-whitening',
    category: 'Cosmetic',
    shortDescription:
      'In-office Philips Zoom LED laser whitening that brightens your smile up to 6 shades in just 45 minutes.',
    description:
      'Remove years of coffee, tea, and lifestyle stains safely without enamel sensitivity. Our desensitizing hydroxyapatite-infused whitening gel activated by cool blue LED light delivers instant, even luminosity.',
    benefits: [
      'Up to 6–8 shades brighter in one session',
      'Enamel-safe pH-balanced desensitizing gel',
      'Zero UV heat or gum irritation',
      'Includes take-home touch-up care guide',
    ],
    procedureSteps: [
      { title: 'Shade Mapping & Polish', description: 'Baseline VITA shade check and gentle ultrasonic stain removal.' },
      { title: 'Gum Barrier Protection', description: 'Protective liquid dam shields lips and gums completely.' },
      { title: '3x15 Min LED Light Cycles', description: 'Cool LED activates whitening gel gently and evenly.' },
      { title: 'Sensitivity-Shield Finish', description: 'Nano-hydroxyapatite serum seals enamel luster.' },
    ],
    duration: '45 mins',
    recoveryTime: 'Immediate (avoid dark drinks 24h)',
    painLevel: 1,
    priceRange: '₹7,500 – ₹14,000',
    image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'Will my teeth become sensitive after whitening?', answer: 'Our desensitizing serum minimizes sensitivity; mild tingling, if any, subsides within 12 hours.' },
      { question: 'How long do whitening results last?', answer: 'Results typically stay bright for 12–18 months with good oral hygiene.' },
    ],
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'Braces & Aligners',
    slug: 'braces-and-aligners',
    category: 'Orthodontics',
    shortDescription:
      'Invisible clear aligners and self-ligating ceramic braces designed with 3D smile simulation before you begin.',
    description:
      'Straighten crowded, gapped, or misaligned teeth discreetly. Using iTero 3D intraoral scanning, we show you a digital preview of your future smile on day one and customize either clear aligners or low-friction self-ligating braces.',
    benefits: [
      'See your 3D final smile preview before starting',
      'Removable, virtually invisible clear aligner options',
      'Fewer clinic visits with self-ligating brackets',
      'Corrects bite alignment & jaw balance',
    ],
    procedureSteps: [
      { title: 'iTero 3D Digital Scan', description: 'Goopy impressions replaced by a 3-minute 3D optical scan.' },
      { title: 'Custom Movement Simulation', description: 'Review week-by-week tooth movement on screen.' },
      { title: 'Precision Fitment', description: 'Receive custom aligner trays or aesthetic ceramic braces.' },
      { title: 'Retention & Glow', description: 'Sleek retainers lock your new smile permanently.' },
    ],
    duration: '6–18 months total plan',
    recoveryTime: 'None (1–2 days mild pressure)',
    painLevel: 1,
    priceRange: '₹35,000 – ₹1,45,000',
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'Are clear aligners as effective as braces?', answer: 'Yes, for mild to complex crowding, spacing, and bite issues when worn 20–22 hours daily.' },
      { question: 'Are EMI options available?', answer: 'Yes, 0% interest monthly installment plans are available at our Navalur clinic.' },
    ],
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'Smile Makeover',
    slug: 'smile-makeover',
    category: 'Cosmetic',
    shortDescription:
      'Bespoke Digital Smile Design combining ultra-thin porcelain veneers, gum contouring, and facial harmony.',
    description:
      'A Smile Makeover is a tailored combination of cosmetic artistry and clinical precision. Using Digital Smile Design (DSD), we harmonize tooth proportions with your lips and facial structure—often previewed with a "trial smile" before final veneers.',
    benefits: [
      'Trial smile mock-up before any tooth prep',
      'Ultra-thin E-max porcelain veneers (0.3mm)',
      'Fixes chips, gaps, discoloration & uneven edges',
      'Stain-resistant for 15+ years',
    ],
    procedureSteps: [
      { title: 'Studio Portrait & DSD Analysis', description: 'Facial symmetry & smile arc digital analysis.' },
      { title: 'Test-Drive Trial Smile', description: 'Wear a temporary mock-up to approve the look.' },
      { title: 'Minimal-Prep Veneer Crafting', description: 'Master ceramist hand-layers translucent porcelain.' },
      { title: 'Permanent Bonding', description: 'Laser-cured adhesive bonds veneers seamlessly.' },
    ],
    duration: '2–3 visits over 10 days',
    recoveryTime: 'Immediate confidence',
    painLevel: 1,
    priceRange: '₹14,000 per tooth onwards',
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'Do veneers require shaving down my natural teeth?', answer: 'We follow ultra-conservative minimal-prep protocols preserving over 90% of healthy enamel.' },
    ],
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'Kids Dentistry',
    slug: 'kids-dentistry',
    category: 'Kids',
    shortDescription:
      'Fear-free pediatric dental care with gentle specialists, cavity shields, and playful comfort for little smiles.',
    description:
      'Our dedicated pediatric suite makes dental visits fun for children aged 1 to 15. From painless fluoride varnishes and pit-and-fissure sealants to gentle habit-breaking appliances and tooth-colored fillings, our pedodontists build lifelong healthy habits.',
    benefits: [
      'Child-friendly calm sensory suite with ceiling TV',
      'Tell-Show-Do gentle behavioral approach',
      'Pain-free cavity sealants & fluoride protection',
      'Early jaw growth & space maintainer guidance',
    ],
    procedureSteps: [
      { title: 'Playful Welcome & Tour', description: 'Kids explore the chair and instruments comfortably.' },
      { title: 'Gentle Check & Cleaning', description: 'Bubblegum-flavored polish and digital screening.' },
      { title: 'Preventive Sealant / Care', description: 'Painless protective shield or tooth-colored restoration.' },
      { title: 'Brushing Star Certificate', description: 'Positive reinforcement reward after every visit.' },
    ],
    duration: '25–40 mins',
    recoveryTime: 'Immediate play & meals',
    painLevel: 1,
    priceRange: '₹800 – ₹4,500',
    image: 'https://images.unsplash.com/photo-1588776813677-77aaf5595b83?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1588776813677-77aaf5595b83?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'When should my child have their first dental checkup?', answer: 'By age 1 or within 6 months of the first milk tooth appearing.' },
    ],
    isFeatured: true,
    isActive: true,
  },
  {
    title: 'Cosmetic Dentistry',
    slug: 'cosmetic-dentistry',
    category: 'Cosmetic',
    shortDescription:
      'Laser gum sculpting, composite tooth bonding, and tooth-colored restorations for subtle yet transformative refinement.',
    description:
      'Enhance your smile naturally in a single appointment. Our cosmetic treatments repair chipped edges with seamless nano-hybrid composite bonding, balance gummy smiles with bloodless diode lasers, and replace old silver fillings with invisible ceramics.',
    benefits: [
      'Single-visit artistic composite bonding',
      'Bloodless, stitch-free laser gum contouring',
      'Mercury-free biocompatible aesthetic fillings',
      'Instant confidence boost with zero downtime',
    ],
    procedureSteps: [
      { title: 'Shade & Contour Consultation', description: 'Select exact natural tooth tint under daylight LED.' },
      { title: 'Artistic Sculpting / Laser Shaping', description: 'Precision micro-layering or gentle diode contouring.' },
      { title: 'High-Gloss Enamel Polish', description: 'Diamond-paste buffing for mirror-natural luster.' },
    ],
    duration: '30–60 mins',
    recoveryTime: 'Immediate',
    painLevel: 1,
    priceRange: '₹2,500 – ₹12,000',
    image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'How is bonding different from veneers?', answer: 'Composite bonding is completed in one visit without enamel reduction and is ideal for minor chips and small gaps.' },
    ],
    isFeatured: false,
    isActive: true,
  },
  {
    title: 'Tooth Extraction',
    slug: 'tooth-extraction',
    category: 'Surgical',
    shortDescription:
      'Atraumatic wisdom tooth removal and surgical extractions using piezo-ultrasonic instruments for faster healing.',
    description:
      'Whether dealing with an impacted wisdom tooth or a severely damaged tooth, our oral & maxillofacial surgeons perform atraumatic extractions with piezo-surgical precision, optional PRF socket healing, and thorough post-op comfort care.',
    benefits: [
      'Piezosurgery protects nerves & surrounding bone',
      'PRF growth-factor option speeds healing 2x',
      'Experienced maxillofacial surgical specialists',
      '24/7 post-op emergency helpline support',
    ],
    procedureSteps: [
      { title: 'Digital OPG / CBCT Assessment', description: 'Visualize root angles and nerve proximity accurately.' },
      { title: 'Deep Local Numbing', description: 'Ensure complete pain-free comfort prior to removal.' },
      { title: 'Atraumatic Sectioning', description: 'Gentle micro-instruments preserve surrounding bone.' },
      { title: 'PRF Clot & Care Kit', description: 'Dissolvable sutures and tailored recovery kit.' },
    ],
    duration: '20–45 mins',
    recoveryTime: '2–4 days soft diet',
    painLevel: 2,
    priceRange: '₹1,500 – ₹8,500',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=80',
    beforeImage: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
    afterImage: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
    faqs: [
      { question: 'When can I return to work after wisdom tooth surgery?', answer: 'Most patients resume desk work the next day; strenuous exercise should wait 48–72 hours.' },
    ],
    isFeatured: false,
    isActive: true,
  },
];

export const doctorsSeed = [
  {
    name: 'Dr. Nivedha Pravin',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
    qualification: 'BDS, MDS (Clinical Director & Aesthetic Dentistry)',
    experience: 12,
    specialization: ['Smile Makeover', 'Smilix Clear Aligners', 'Laser Dentistry'],
    availability: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      timings: '09:30 AM - 08:30 PM',
    },
    bio: 'Clinical Director at Smilix Dental Navalur leading boutique aesthetic dentistry, 3D digital clear aligner planning, and calm, patient-first restorative care.',
    rating: 5.0,
    languages: ['English', 'Tamil'],
    isActive: true,
  },
  {
    name: 'Dr. Arjun Krishnan',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80',
    qualification: 'BDS, MDS (Oral & Maxillofacial Surgery)',
    experience: 14,
    specialization: ['Dental Implants', 'Wisdom Tooth Surgery', 'Full Mouth Rehab'],
    availability: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      timings: '09:30 AM - 08:00 PM',
    },
    bio: 'Chief Implantologist at Smilix Dental Navalur with over 3,500+ successful guided implants and complex surgical cases. Known for calm bedside manner and minimally invasive protocols.',
    rating: 4.9,
    languages: ['English', 'Tamil', 'Hindi'],
    isActive: true,
  },
  {
    name: 'Dr. Kavya Rajagopal',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80',
    qualification: 'BDS, MDS (Orthodontics & Dentofacial Orthopedics)',
    experience: 9,
    specialization: ['Braces & Aligners', 'Clear Aligners', 'Smile Design'],
    availability: {
      days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      timings: '10:00 AM - 08:00 PM',
    },
    bio: 'Certified Diamond Clear Aligner provider crafting natural, balanced smiles for teens and IT professionals across OMR Chennai using 3D digital bite simulation.',
    rating: 4.9,
    languages: ['English', 'Tamil', 'Malayalam'],
    isActive: true,
  },
  {
    name: 'Dr. Vikramaditya Rao',
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80',
    qualification: 'BDS, MDS (Prosthodontics & Aesthetic Dentistry)',
    experience: 12,
    specialization: ['Smile Makeover', 'Teeth Whitening', 'Cosmetic Dentistry'],
    availability: {
      days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
      timings: '09:30 AM - 06:30 PM',
    },
    bio: 'Digital Smile Design specialist crafting ultra-thin porcelain veneers, ceramic crowns, and laser whitening transformations tailored to each patient’s facial proportions.',
    rating: 4.8,
    languages: ['English', 'Tamil', 'Telugu'],
    isActive: true,
  },
  {
    name: 'Dr. Divya Bharathi',
    image: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=800&q=80',
    qualification: 'BDS, MDS (Pedodontics & Preventive Dentistry)',
    experience: 8,
    specialization: ['Kids Dentistry', 'Preventive Sealants', 'Special Needs Care'],
    availability: {
      days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
      timings: '09:30 AM - 06:00 PM',
    },
    bio: 'Gentle pediatric specialist loved by children and parents alike along OMR. Focuses on tear-free visits, early cavity prevention, and calm sensory care.',
    rating: 5.0,
    languages: ['English', 'Tamil'],
    isActive: true,
  },
  {
    name: 'Dr. Siddharth Menon',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80',
    qualification: 'BDS, MDS (Periodontics & Laser Implantology)',
    experience: 10,
    specialization: ['Laser Gum Care', 'Cosmetic Dentistry', 'Dental Implants'],
    availability: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Sat'],
      timings: '10:30 AM - 08:00 PM',
    },
    bio: 'Periodontist & diode laser clinician specializing in painless gum depigmentation, crown lengthening, and regenerative bone grafting around implants.',
    rating: 4.8,
    languages: ['English', 'Tamil', 'Malayalam', 'Hindi'],
    isActive: true,
  },
];

export const contactsSeed = [
  {
    name: 'Raghavan Nair',
    email: 'raghavan.nair@example.com',
    phone: '9840123456',
    subject: 'Clear Aligner EMI Inquiry',
    message: 'Hi team, I live near Siruseri IT Park and would like to know the 0% EMI plan details for clear aligners.',
    isRead: false,
  },
  {
    name: 'Priya Dharshini',
    email: 'priya.d@example.com',
    phone: '9789054321',
    subject: 'Kids first dental checkup',
    message: 'Looking to book a Saturday morning pediatric visit for my 5-year-old daughter.',
    isRead: false,
  },
  {
    name: 'Karthik Subramanian',
    email: 'karthik.sub@example.com',
    phone: '9940211223',
    subject: 'Corporate dental insurance reimbursement',
    message: 'Do you provide itemized GST bills for corporate health insurance claims on root canal & crowns?',
    isRead: true,
  },
  {
    name: 'Ananya Venkatesh',
    email: 'ananya.v@example.com',
    phone: '9884077889',
    subject: 'Teeth whitening before wedding',
    message: 'Planning an in-office whitening session two weeks before my wedding. Is weekend slot open?',
    isRead: true,
  },
];

export const seedDatabase = async ({ reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      Treatment.deleteMany({}),
      Doctor.deleteMany({}),
      Appointment.deleteMany({}),
      Contact.deleteMany({}),
      Admin.deleteMany({}),
      Counter.deleteMany({}),
    ]);
  }

  const existingTreatments = await Treatment.countDocuments();
  if (existingTreatments > 0 && !reset) {
    return { skipped: true };
  }

  const treatments = await Treatment.insertMany(treatmentsSeed);
  const doctors = await Doctor.insertMany(doctorsSeed);
  await Contact.insertMany(contactsSeed);

  // Create default Admin account
  await Admin.create({
    name: 'Dr. Arjun Krishnan (Admin)',
    email: 'admin@smilix.com',
    password: 'Admin@123',
    role: 'superadmin',
  });

  // Create 18 realistic appointments across all 4 statuses and dates
  const samplePatients = [
    { name: 'Aarav Sharma', phone: '9840112233', email: 'aarav.s@example.com', offset: 0, time: '10:00 AM', status: 'Confirmed', tIdx: 0, dIdx: 0, msg: 'Consultation for upper molar implant.' },
    { name: 'Sneha Balasubramanian', phone: '9790445566', email: 'sneha.b@example.com', offset: 0, time: '11:00 AM', status: 'Pending', tIdx: 2, dIdx: 3, msg: 'Looking for Zoom whitening before family event.' },
    { name: 'Rohan Karthikeyan', phone: '9884556677', email: 'rohan.k@example.com', offset: 0, time: '12:00 PM', status: 'Confirmed', tIdx: 1, dIdx: 1, msg: 'Mild sensitivity on lower left tooth.' },
    { name: 'Lakshmi Narayanan', phone: '9444223344', email: 'lakshmi.n@example.com', offset: 0, time: '03:30 PM', status: 'Pending', tIdx: 3, dIdx: 2, msg: '3D scan for clear aligners.' },
    { name: 'Vivaan Prakash', phone: '9962334455', email: 'vivaan.p@example.com', offset: 0, time: '05:00 PM', status: 'Completed', tIdx: 5, dIdx: 4, msg: '6-month pediatric checkup for son.' },
    { name: 'Deepika Murugan', phone: '9841223399', email: 'deepika.m@example.com', offset: 1, time: '10:30 AM', status: 'Confirmed', tIdx: 4, dIdx: 3, msg: 'Veneer smile makeover consultation.' },
    { name: 'Harishankar V', phone: '9600118899', email: 'harishankar@example.com', offset: 1, time: '04:00 PM', status: 'Pending', tIdx: 7, dIdx: 0, msg: 'Impacted wisdom tooth pain since yesterday.' },
    { name: 'Nandini Rajendran', phone: '9840778811', email: 'nandini.r@example.com', offset: 2, time: '11:30 AM', status: 'Confirmed', tIdx: 6, dIdx: 5, msg: 'Laser gum contouring consultation.' },
    { name: 'Surya Prakash', phone: '9789112200', email: 'surya.p@example.com', offset: -1, time: '10:00 AM', status: 'Completed', tIdx: 1, dIdx: 1, msg: 'Single-sitting RCT follow-up.' },
    { name: 'Meera Krishnan', phone: '9445667788', email: 'meera.k@example.com', offset: -1, time: '02:30 PM', status: 'Completed', tIdx: 2, dIdx: 3, msg: 'In-office teeth whitening session.' },
    { name: 'Arvind Swaminathan', phone: '9940998877', email: 'arvind.s@example.com', offset: -2, time: '06:00 PM', status: 'Cancelled', tIdx: 0, dIdx: 0, msg: 'Rescheduling due to travel.' },
    { name: 'Keerthana Devi', phone: '9840554433', email: 'keerthana@example.com', offset: -2, time: '11:00 AM', status: 'Completed', tIdx: 3, dIdx: 2, msg: 'Aligner tray pickup #4.' },
    { name: 'Pranav Natarajan', phone: '9791223344', email: 'pranav.n@example.com', offset: -3, time: '05:30 PM', status: 'Completed', tIdx: 5, dIdx: 4, msg: 'Fluoride varnish & sealant.' },
    { name: 'Shruti Haasan Rao', phone: '9884110022', email: 'shruti.rao@example.com', offset: -3, time: '12:30 PM', status: 'Completed', tIdx: 4, dIdx: 3, msg: 'Digital Smile Design scan.' },
    { name: 'Gautam Adithya', phone: '9962889900', email: 'gautam.a@example.com', offset: -4, time: '03:00 PM', status: 'Completed', tIdx: 7, dIdx: 0, msg: 'Upper wisdom tooth extraction.' },
    { name: 'Divya Shree', phone: '9841665544', email: 'divya.shree@example.com', offset: -5, time: '04:30 PM', status: 'Cancelled', tIdx: 6, dIdx: 5, msg: 'Need weekend slot instead.' },
    { name: 'Manoj Kumar', phone: '9444990011', email: 'manoj.k@example.com', offset: -5, time: '10:30 AM', status: 'Completed', tIdx: 1, dIdx: 1, msg: 'Crown cementation after RCT.' },
    { name: 'Ishwarya Menon', phone: '9789776655', email: 'ishwarya.m@example.com', offset: 3, time: '06:30 PM', status: 'Pending', tIdx: 0, dIdx: 5, msg: 'Implant & bone graft inquiry.' },
  ];

  const year = new Date().getFullYear();
  const appointmentDocs = samplePatients.map((p, idx) => {
    const bookingId = `SMX-${year}-${String(idx + 1).padStart(5, '0')}`;
    const appointmentDate = getRelativeISTDate(p.offset);
    return {
      bookingId,
      patientName: p.name,
      phone: p.phone,
      email: p.email,
      treatment: treatments[p.tIdx]._id,
      doctor: doctors[p.dIdx]._id,
      appointmentDate,
      appointmentTime: p.time,
      message: p.msg,
      notes: p.status === 'Confirmed' ? 'Verified via phone call.' : '',
      status: p.status,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Booked online.',
          updatedBy: 'Patient',
          updatedAt: new Date(Date.now() - 86400000),
        },
        ...(p.status !== 'Pending'
          ? [
              {
                status: p.status,
                note: `Marked as ${p.status} by clinic desk.`,
                updatedBy: 'Dr. Arjun Krishnan (Admin)',
                updatedAt: new Date(),
              },
            ]
          : []),
      ],
    };
  });

  await Appointment.insertMany(appointmentDocs);
  await Counter.findByIdAndUpdate(
    `appointment_${year}`,
    { seq: appointmentDocs.length },
    { upsert: true }
  );

  return {
    skipped: false,
    treatments: treatments.length,
    doctors: doctors.length,
    appointments: appointmentDocs.length,
    contacts: contactsSeed.length,
  };
};
