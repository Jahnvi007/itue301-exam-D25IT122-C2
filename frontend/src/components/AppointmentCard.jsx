import "./AppointmentCard.css";

// Colour map object: status -> pill colour
const statusColors = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#ea580c",
  completed: "#16a34a",
  cancelled: "#6b7280",
};

// "2026-12-08" or "2026-12-08T00:00:00.000Z" -> "08/12/2026"
function formatDate(date) {
  const [year, month, day] = String(date).slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  return (
    <div className="appointment-card">
      <div className="appointment-card-header">
        <h3>Appointment #{appointmentNo}</h3>
        <span
          className="status-pill"
          style={{ backgroundColor: statusColors[status] }}
        >
          {status}
        </span>
      </div>

      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)}</p>
      <p>Time: {timeSlot}</p>
      <p>
        Visit type: {visitType}{" "}
        {visitType === "video" && <span className="video-tag">VIDEO</span>}
      </p>
      <p>Fee: ₹{fee}</p>

      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </div>
  );
}

export default AppointmentCard;