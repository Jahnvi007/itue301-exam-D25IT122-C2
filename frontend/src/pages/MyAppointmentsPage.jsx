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

  if (loading) {
    return (
      <div className="page">
        <h2>My Appointments</h2>
        <p>Loading your appointments…</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>My Appointments</h2>
      {error && <p className="error-text">{error}</p>}

      <div className="form">
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>

        <label>
          Visit type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
      </div>

      {appointments.length === 0 ? (
        <p>You have no appointments yet.</p>
      ) : visibleAppointments.length === 0 ? (
        <p>No appointments match the selected filters.</p>
      ) : (
        visibleAppointments.map((appointment) => (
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
        ))
      )}
    </div>
  );
}

export default MyAppointmentsPage;
