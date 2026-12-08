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

  if (loadingDoctors) return <p className="page">Loading doctors…</p>;

  return (
    <div className="page">
      <h2>Book Appointment</h2>
      {loadError && <p className="error-text">{loadError}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            <option value="">-- Select doctor --</option>
            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.name} (₹{doctor.consultationFee})
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>

        <label>
          Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            <option value="">-- Select time --</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </label>

        <label>
          Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>

        <p className="fee-text">Payable fee: ₹{payableFee}</p>

        {message && (
          <p className={messageIsSuccess ? "success-text" : "error-text"}>
            {message}
          </p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? "Booking…" : "Book Appointment"}
        </button>
      </form>
    </div>
  );
}

export default BookAppointmentPage;