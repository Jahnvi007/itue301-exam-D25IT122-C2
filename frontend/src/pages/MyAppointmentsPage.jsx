import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadAppointments() {
      try {
        const response = await fetch(`${API_URL}/api/v1/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }
        if (!response.ok) {
          throw new Error("Unable to load appointments");
        }

        const data = await response.json();
        const list = Array.isArray(data)
          ? data
          : data.appointments || data.data || [];
        setAppointments(Array.isArray(list) ? list : []);
      } catch {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadAppointments();
  }, [token, logout, navigate]);

  async function handleCancel(appointmentNo) {
    const appointment = appointments.find(
      (item) => item.appointmentNo === appointmentNo,
    );

    if (!appointment?._id) {
      setError("Unable to cancel this appointment. Please try again.");
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/v1/appointments/${appointment._id}/cancel`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.message || "Unable to cancel this appointment. Please try again.",
        );
      }

      // Replace only the appointment that was cancelled; keep the rest of the list.
      const updatedAppointment = data.appointment || data;
      if (!updatedAppointment || typeof updatedAppointment !== "object") {
        throw new Error("The server returned an invalid appointment.");
      }

      setAppointments((currentAppointments) =>
        currentAppointments.map((item) =>
          item._id === appointment._id ? updatedAppointment : item,
        ),
      );
    } catch (cancelError) {
      setError(cancelError.message);
    }
  }

  const visibleAppointments = appointments.filter(
    (appointment) =>
      (status === "All" || appointment.status === status) &&
      (type === "All" || appointment.visitType === type),
  );

  const activeCount = appointments.filter((appointment) =>
    ["booked", "checked-in", "in-consultation"].includes(appointment.status),
  ).length;
  const completedCount = appointments.filter(
    (appointment) => appointment.status === "completed",
  ).length;

  if (loading) {
    return (
      <main className="page page-wide">
        <header className="page-heading">
          <div>
            <span className="eyebrow">YOUR CARE, IN ONE PLACE</span>
            <h1>My appointments</h1>
            <p>Review your upcoming and past clinic visits.</p>
          </div>
        </header>
        <div className="surface loading-panel">
          <span className="loading-spinner" aria-hidden="true" />
          <p>Loading your appointments…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page page-wide">
      <header className="page-heading appointment-heading">
        <div>
          <span className="eyebrow">YOUR CARE, IN ONE PLACE</span>
          <h1>My appointments</h1>
          <p>Review your upcoming and past clinic visits.</p>
        </div>
        <div className="appointment-total">
          <strong>{appointments.length}</strong>
          <span>{appointments.length === 1 ? "appointment" : "appointments"}</span>
        </div>
      </header>

      {error && <p className="error-text page-alert" role="alert">{error}</p>}

      <section className="appointment-stats" aria-label="Appointment overview">
        <div className="surface stat-card">
          <span className="stat-dot stat-dot-teal" aria-hidden="true" />
          <div><strong>{appointments.length}</strong><span>Total visits</span></div>
        </div>
        <div className="surface stat-card">
          <span className="stat-dot stat-dot-blue" aria-hidden="true" />
          <div><strong>{activeCount}</strong><span>Active visits</span></div>
        </div>
        <div className="surface stat-card">
          <span className="stat-dot stat-dot-green" aria-hidden="true" />
          <div><strong>{completedCount}</strong><span>Completed</span></div>
        </div>
      </section>

      <section className="surface filter-toolbar" aria-label="Filter appointments">
        <div className="filter-copy">
          <strong>Find an appointment</strong>
          <span>Filters update your list instantly.</span>
        </div>
        <div className="filter-controls">
          <label className="filter-field">
            <span>Status</span>
            <select
              className="filter-select"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="booked">Booked</option>
              <option value="checked-in">Checked-in</option>
              <option value="in-consultation">In consultation</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <label className="filter-field">
            <span>Visit type</span>
            <select
              className="filter-select"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="All">All visit types</option>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>
      </section>

      {appointments.length === 0 ? (
        <section className="surface empty-state">
          <span className="empty-state-icon" aria-hidden="true">+</span>
          <h2>No appointments yet</h2>
          <p>Your booked visits will appear here so they’re easy to find.</p>
        </section>
      ) : visibleAppointments.length === 0 ? (
        <section className="surface empty-state compact-empty-state">
          <h2>No matching appointments</h2>
          <p>Try changing one or both filters to see more visits.</p>
        </section>
      ) : (
        <div className="appointment-grid">
          {visibleAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || appointment.doctorName}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default MyAppointmentsPage;
