import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30",
];

function BookAppointmentPage() {
  // Doctor list from the API
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Controlled form inputs
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");

  const [message, setMessage] = useState("");
  const [messageIsSuccess, setMessageIsSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await fetch(`${API_URL}/api/v1/doctors`);
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        const list = Array.isArray(data) ? data : data.doctors || data.data || [];
        setDoctors(Array.isArray(list) ? list : []);
      } catch {
        setLoadError("Could not load doctors. Please try again later.");
      } finally {
        setLoadingDoctors(false);
      }
    }
    loadDoctors();
  }, []);

  // DERIVED during render: no separate state for the fee
  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);
  let payableFee = 0;
  if (selectedDoctor) {
    payableFee =
      visitType === "video"
        ? Math.round(selectedDoctor.consultationFee * 0.8)
        : selectedDoctor.consultationFee;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!doctorId || !date || !timeSlot) {
      setMessage("Please select a doctor, date and time slot.");
      setMessageIsSuccess(false);
      return;
    }

    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || "Unable to book the appointment. Please try again.");
        setMessageIsSuccess(false);
        return;
      }

      const appointmentNo =
        data.appointmentNo || data.appointment?.appointmentNo;
      if (!appointmentNo) {
        setMessage("The server did not return an appointment number.");
        setMessageIsSuccess(false);
        return;
      }

      setMessage(
        `Appointment booked! Your appointment number is ${appointmentNo}`,
      );
      setMessageIsSuccess(true);
    } catch {
      setMessage("Cannot reach the server. Is the backend running?");
      setMessageIsSuccess(false);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingDoctors) {
    return (
      <main className="page page-wide">
        <div className="loading-state">
          <span className="loading-spinner" aria-hidden="true" />
          <p>Loading doctors…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page page-wide">
      <header className="page-heading">
        <div>
          <span className="eyebrow">YOUR NEXT STEP TO BETTER HEALTH</span>
          <h1>Book an appointment</h1>
          <p>Choose a doctor and a time that works for you.</p>
        </div>
        <span className="heading-note">A few simple details, then you’re all set.</span>
      </header>

      {loadError && <p className="error-text page-alert" role="alert">{loadError}</p>}

      <div className="booking-layout">
        <form className="form surface booking-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <span className="section-step">01</span>
            <div>
              <h2>Appointment details</h2>
              <p>Tell us who you’d like to see and when.</p>
            </div>
          </div>

          <label>
            Doctor
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} · ₹{doctor.consultationFee}
                  {doctor.isAvailable === false ? " · Currently unavailable" : ""}
                </option>
              ))}
            </select>
          </label>

          <div className="booking-fields-row">
            <label>
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <label>
              Time slot
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                <option value="">Choose a time</option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Visit type
            <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
              <option value="in-person">In-person visit</option>
              <option value="video">Video consultation</option>
            </select>
          </label>

          {message && (
            <p
              className={messageIsSuccess ? "success-text" : "error-text"}
              role={messageIsSuccess ? "status" : "alert"}
            >
              {message}
            </p>
          )}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Booking your visit…" : "Confirm appointment"}
          </button>
          <p className="form-footnote">Your details are only used to arrange your visit.</p>
        </form>

        <aside className="booking-sidebar">
          <section className="surface booking-summary" aria-live="polite">
            <div className="summary-heading">
              <span className="summary-icon" aria-hidden="true">+</span>
              <div>
                <span className="eyebrow">AT A GLANCE</span>
                <h2>Your summary</h2>
              </div>
            </div>

            <div className="summary-list">
              <div>
                <span>Doctor</span>
                <strong>{selectedDoctor?.name || "Not selected"}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{date || "Choose a date"}</strong>
              </div>
              <div>
                <span>Time</span>
                <strong>{timeSlot || "Choose a time"}</strong>
              </div>
              <div>
                <span>Visit type</span>
                <strong>{visitType === "video" ? "Video consultation" : "In-person visit"}</strong>
              </div>
            </div>

            <div className="summary-fee">
              <span>Payable fee</span>
              <strong>{selectedDoctor ? `₹${payableFee}` : "—"}</strong>
            </div>
            {visitType === "video" && selectedDoctor && (
              <p className="video-savings">Video visits include a 20% fee reduction.</p>
            )}
          </section>

          <div className="booking-reassurance">
            <span className="reassurance-check" aria-hidden="true">✓</span>
            <p><strong>Easy to manage</strong><br />View or cancel a booked visit from My Appointments.</p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default BookAppointmentPage;