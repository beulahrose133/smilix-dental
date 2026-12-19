import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Treatments } from './pages/Treatments';
import { TreatmentDetail } from './pages/TreatmentDetail';
import { Doctors } from './pages/Doctors';
import { Booking } from './pages/Booking';
import { Contact } from './pages/Contact';
import { DesignSystem } from './pages/DesignSystem';
import { NotFound } from './pages/NotFound';

import { ProtectedRoute } from './pages/admin/ProtectedRoute';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminAppointments } from './pages/admin/AdminAppointments';
import { AdminAppointmentDetail } from './pages/admin/AdminAppointmentDetail';
import { AdminDoctors } from './pages/admin/AdminDoctors';
import { AdminTreatments } from './pages/admin/AdminTreatments';
import { AdminContacts } from './pages/admin/AdminContacts';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/treatments" element={<Treatments />} />
                <Route path="/treatments/:slug" element={<TreatmentDetail />} />
                <Route path="/doctors" element={<Doctors />} />
                <Route path="/booking" element={<Booking />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/design-system" element={<DesignSystem />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Admin Authentication */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Admin Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="appointments" element={<AdminAppointments />} />
                  <Route path="appointments/:id" element={<AdminAppointmentDetail />} />
                  <Route path="doctors" element={<AdminDoctors />} />
                  <Route path="treatments" element={<AdminTreatments />} />
                  <Route path="contacts" element={<AdminContacts />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
