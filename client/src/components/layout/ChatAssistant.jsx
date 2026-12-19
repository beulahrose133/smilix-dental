import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, X, MessageSquare, CalendarCheck2 } from 'lucide-react';
import { CLINIC_INFO } from '../../data/clinicData';

const QUICK_REPLIES = [
  { label: 'Clinic timings & address', key: 'timings' },
  { label: 'Root canal comfort', key: 'rct' },
  { label: 'Smilix Clear Aligners', key: 'aligners' },
  { label: 'Book an appointment', key: 'book' },
];

const ANSWERS = {
  timings: `We are located at ${CLINIC_INFO.shortAddress}. Open Mon–Sat (9:00 AM – 9:00 PM) and Sunday (10:00 AM – 9:00 PM).`,
  rct: 'Our endodontists perform single-sitting root canals using microscopic magnification and local numbing.',
  aligners: 'Smilix Clear Aligners use 3D intraoral scanning so you can preview your future alignment before beginning.',
};

export const ChatAssistant = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Hello from Smilix Dental Navalur. How can we assist you today?',
    },
  ]);
  const navigate = useNavigate();

  const pushReply = (userText, botText, showBookAction = false) => {
    setMessages((prev) => [
      ...prev,
      { from: 'user', text: userText },
      { from: 'bot', text: botText, showBookAction },
    ]);
  };

  const handleQuickReply = (item) => {
    if (item.key === 'book') {
      pushReply(item.label, 'Click below to open our online appointment scheduler.', true);
      return;
    }
    pushReply(item.label, ANSWERS[item.key]);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    let reply =
      'Our Navalur specialists handle dental implants, root canals, clear aligners, and kids dentistry. Would you like to book a visit?';
    let showBook = true;

    if (lower.includes('time') || lower.includes('hour') || lower.includes('where') || lower.includes('address')) {
      reply = ANSWERS.timings;
      showBook = false;
    } else if (lower.includes('rct') || lower.includes('root') || lower.includes('pain')) {
      reply = ANSWERS.rct;
    } else if (lower.includes('aligner') || lower.includes('braces')) {
      reply = ANSWERS.aligners;
    }

    pushReply(trimmed, reply, showBook);
    setInput('');
  };

  return (
    <div className="fixed bottom-16 sm:bottom-6 right-4 sm:right-6 z-40 no-print">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
          >
            <div className="bg-brand-teal px-5 py-3.5 flex items-center justify-between text-white">
              <div>
                <p className="font-display text-sm font-bold text-white">Smilix Help Desk</p>
                <p className="text-[11px] text-sky-100">Navalur Patient Support</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close help chat"
                className="rounded-lg p-1.5 text-white/90 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 max-h-72 overflow-y-auto space-y-2.5 bg-slate-50">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs font-medium leading-relaxed ${
                      m.from === 'user'
                        ? 'bg-brand-teal text-white'
                        : 'bg-white text-slate-800 border border-slate-200'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.showBookAction && (
                    <button
                      onClick={() => {
                        setOpen(false);
                        navigate('/booking');
                      }}
                      className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-sky-50 border border-sky-200 text-brand-tealDark px-3 py-1.5 text-xs font-bold hover:bg-sky-100"
                    >
                      <CalendarCheck2 className="h-3.5 w-3.5" /> Open Appointment Page
                    </button>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr.key}
                    onClick={() => handleQuickReply(qr)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-brand-teal hover:text-brand-teal transition"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a question..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-teal"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="h-8 w-8 rounded-xl bg-brand-teal text-white flex items-center justify-center hover:bg-brand-tealDark"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Smilix Help Desk"
        className="inline-flex items-center gap-2 rounded-full bg-brand-teal text-white px-4 py-2.5 text-xs font-bold shadow-md hover:bg-brand-tealDark transition"
      >
        <MessageSquare className="h-4 w-4" />
        <span className="hidden sm:inline">Help Desk</span>
      </button>
    </div>
  );
};
