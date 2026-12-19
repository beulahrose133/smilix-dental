/**
 * Generates and downloads an .ics calendar event for a confirmed dental appointment.
 */
export const downloadAppointmentICS = ({
  bookingId,
  patientName,
  treatmentTitle,
  doctorName,
  appointmentDate,
  appointmentTime,
}) => {
  if (!appointmentDate || !appointmentTime) return;

  const [timePart, meridiem] = appointmentTime.split(' ');
  const [rawHour, rawMin] = timePart.split(':').map(Number);
  let hour = rawHour;
  if (meridiem === 'PM' && hour !== 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;

  const dateCompact = appointmentDate.replace(/-/g, '');
  const pad = (n) => String(n).padStart(2, '0');
  const startLocal = `${dateCompact}T${pad(hour)}${pad(rawMin)}00`;

  const endTotalMins = hour * 60 + rawMin + 45;
  const endHour = Math.floor(endTotalMins / 60);
  const endMin = endTotalMins % 60;
  const endLocal = `${dateCompact}T${pad(endHour)}${pad(endMin)}00`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Smilix Dental Hospital//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${bookingId}@smilixdental.in`,
    `DTSTART;TZID=Asia/Kolkata:${startLocal}`,
    `DTEND;TZID=Asia/Kolkata:${endLocal}`,
    `SUMMARY:Smilix Dental: ${treatmentTitle} (${bookingId})`,
    `DESCRIPTION:Patient: ${patientName}\\nSpecialist: ${doctorName || 'Assigned Specialist'}\\nBooking ID: ${bookingId}`,
    'LOCATION:Smilix Dental Multispeciality Hospital, OMR Main Road, Navalur, Chennai 600130',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Smilix-${bookingId}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const exportAppointmentsCSV = (appointments = []) => {
  const headers = [
    'Booking ID',
    'Patient Name',
    'Phone',
    'Email',
    'Treatment',
    'Doctor',
    'Date',
    'Time',
    'Status',
  ];

  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = appointments.map((a) =>
    [
      a.bookingId,
      a.patientName,
      a.phone,
      a.email,
      a.treatment?.title || '—',
      a.doctor?.name || 'Any Available',
      a.appointmentDate,
      a.appointmentTime,
      a.status,
    ]
      .map(escape)
      .join(',')
  );

  const csv = [headers.map(escape).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `smilix-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
