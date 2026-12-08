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
        <div>
          <span className="card-eyebrow">APPOINTMENT</span>
          <h2>#{appointmentNo}</h2>
        </div>
        <span
          className="status-pill"
          style={{ backgroundColor: statusColors[status] || "#6b7280" }}
        >
          {status}
        </span>
      </div>

      <div className="appointment-details">
        <div className="appointment-detail">
          <span>Doctor</span>
          <strong>{doctorName}</strong>
        </div>
        <div className="appointment-detail">
          <span>Date</span>
          <strong>{formatDate(date)}</strong>
        </div>
        <div className="appointment-detail">
          <span>Time</span>
          <strong>{timeSlot}</strong>
        </div>
        <div className="appointment-detail">
          <span>Visit type</span>
          <strong>{visitType}</strong>
        </div>
      </div>

      <div className="appointment-card-footer">
        <div className="appointment-fee">
          <span>Consultation fee</span>
          <strong>₹{fee}</strong>
        </div>
        <div className="appointment-actions">
          {visitType === "video" && <span className="video-tag">VIDEO</span>}
          {status === "booked" && (
            <button
              type="button"
              onClick={() => onCancel(appointmentNo)}
              aria-label={`Cancel appointment ${appointmentNo}`}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default AppointmentCard;