import { useState } from "react";
import AppointmentCard from "../components/AppointmentCard";

function MyAppointmentsPage() {
  // Will be filled from the backend API later; empty until then
  const [appointments] = useState([]);

  // The parent owns the cancel logic (the card itself never calls an API)
  function handleCancel(appointmentNo) {
    console.log("Cancel requested for", appointmentNo);
  }

  return (
    <div className="page">
      <h2>My Appointments</h2>

      {appointments.length === 0 ? (
        <p>You have no appointments yet.</p>
      ) : (
        appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorName}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
        ))
      )}
    </div>
  );
}

export default MyAppointmentsPage;