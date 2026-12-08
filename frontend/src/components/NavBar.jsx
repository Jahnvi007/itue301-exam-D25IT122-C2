import { Link, NavLink, useNavigate } from "react-router-dom";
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
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" aria-label="MediSlot home">
          <span className="brand-mark" aria-hidden="true">+</span>
          <span className="brand-copy">
            <strong>MediSlot</strong>
            <small>CLINIC CARE</small>
          </span>
        </Link>

        <div className="navbar-links">
          {!token && (
            <NavLink to="/" end className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }>
              Login
            </NavLink>
          )}
          {token && (
            <NavLink to="/book" className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }>
              Book appointment
            </NavLink>
          )}
          {token && (
            <NavLink to="/my-appointments" className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }>
              My appointments
            </NavLink>
          )}
          {token && role === "doctor" && (
            <NavLink to="/doctor" className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }>
              Doctor panel
            </NavLink>
          )}
        </div>

        {token && (
          <div className="navbar-account">
            <span className="account-role">{role || "Patient"} account</span>
            <button className="logout-button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default NavBar;