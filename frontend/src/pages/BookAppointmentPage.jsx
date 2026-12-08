import { useEffect, useState } from "react";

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

  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await fetch("/api/v1/doctors");
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        const list = Array.isArray(data) ? data : data.doctors || data.data || [];
        setDoctors(list);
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

  function handleSubmit(event) {
    event.preventDefault();
    if (!doctorId || !date || !timeSlot) {
      setMessage("Please select a doctor, date and time slot.");
      return;
    }
    // The booking API call is added in a later task
    setMessage("Booking API will be connected in a later task.");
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

        {message && <p className="error-text">{message}</p>}
        <button type="submit">Book Appointment</button>
      </form>
    </div>
  );
}

export default BookAppointmentPage;