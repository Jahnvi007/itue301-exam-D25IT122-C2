import { useAuth } from "../context/AuthContext";

function DoctorPanel() {
  const { user } = useAuth();

  return (
    <div className="page">
      <h2>Doctor Dashboard</h2>
      <p>Welcome, Dr. {user?.name}.</p>
      <p>Appointment status management will appear here.</p>
    </div>
  );
}

export default DoctorPanel;