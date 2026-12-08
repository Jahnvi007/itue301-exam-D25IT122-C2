import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./NavBar.css";

function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <span className="navbar-brand">MediSlot</span>

      <div className="navbar-links">
        {!token && <Link to="/">Login</Link>}
        {token && <Link to="/book">Book Appointment</Link>}
        {token && <Link to="/my-appointments">My Appointments</Link>}
        {token && role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
        {token && <button onClick={handleLogout}>Logout</button>}
      </div>
    </nav>
  );
}

export default NavBar;