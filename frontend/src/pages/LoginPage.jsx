import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    // Basic validation
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      // Expected response: { token, user: { name, role, ... } }
      login(data.user, data.token);
      navigate(data.user.role === "doctor" ? "/doctor" : "/book");
    } catch {
      setError("Cannot reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page login-page">
      <section className="login-welcome">
        <span className="eyebrow">WELCOME TO MEDISLOT</span>
        <h1>Healthcare that fits your day.</h1>
        <p className="welcome-copy">
          Book trusted care, keep track of your visits, and spend less time
          waiting.
        </p>

        <div className="welcome-benefits">
          <div className="benefit-item">
            <span className="benefit-check" aria-hidden="true">✓</span>
            <span>Book appointments in a few simple steps</span>
          </div>
          <div className="benefit-item">
            <span className="benefit-check" aria-hidden="true">✓</span>
            <span>See your visit details whenever you need them</span>
          </div>
          <div className="benefit-item">
            <span className="benefit-check" aria-hidden="true">✓</span>
            <span>Choose in-person or video consultations</span>
          </div>
        </div>

        <div className="welcome-note">
          <span className="welcome-note-mark" aria-hidden="true">+</span>
          <span>
            <strong>Your care, made simpler.</strong>
            <small>One convenient place for your clinic visits.</small>
          </span>
        </div>
      </section>

      <section className="surface login-card">
        <div className="login-card-heading">
          <span className="eyebrow">YOUR MEDISLOT ACCOUNT</span>
          <h2>Welcome back</h2>
          <p>Sign in to continue to your appointments.</p>
        </div>

        <form className="form login-form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              value={email}
              placeholder="you@example.com"
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              placeholder="Enter your password"
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className="error-text" role="alert">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="login-security-note">
          Your account details are protected and kept private.
        </p>
      </section>
    </main>
  );
}

export default LoginPage;