import { useNavigate } from 'react-router-dom';
import { Home, CalendarCheck2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[72vh] flex flex-col items-center justify-center text-center px-5 py-20 bg-white">
      <div className="h-20 w-20 rounded-3xl bg-sky-50 border border-sky-100 flex items-center justify-center mb-6">
        <svg viewBox="0 0 120 120" className="w-12 h-12">
          <path
            d="M40 20C28 20 19 30 21 45C23 60 30 78 36 92C39 99 45 99 48 90L55 72C57 67 63 67 65 72L72 90C75 99 81 99 84 92C90 78 97 60 99 45C101 30 92 20 80 20C72 20 67 24 60 24C53 24 48 20 40 20Z"
            fill="#F0F9FF"
            stroke="#0D9488"
            strokeWidth="3.5"
          />
          <path d="M50 62Q60 56 70 62" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      <h1 className="font-display text-6xl font-extrabold text-brand-navy tabular-nums">404</h1>
      <p className="mt-2 font-display text-2xl font-bold text-brand-teal">
        Page not found
      </p>
      <p className="mt-2 max-w-md text-sm text-brand-slate">
        The page you requested could not be found. Return to the Smilix Dental homepage or book a visit below.
      </p>
      <div className="mt-7 flex flex-wrap gap-3 justify-center">
        <Button onClick={() => navigate('/')}>
          <Home className="h-4 w-4" /> Return Home
        </Button>
        <Button variant="outline" onClick={() => navigate('/booking')}>
          <CalendarCheck2 className="h-4 w-4" /> Book Appointment
        </Button>
      </div>
    </div>
  );
};
