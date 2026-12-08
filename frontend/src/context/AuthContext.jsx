import { createContext, useContext, useState } from "react";

// 1. Create the context (a shared "box" any component can read from)
const AuthContext = createContext(null);

const STORAGE_KEY = "medislot_auth";

// Read saved login from the browser so a page refresh doesn't log the user out
function loadSavedAuth() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
}

// 2. The provider wraps the app and holds the state
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSavedAuth);

  // Called after a successful login (backend will send user + token later)
  function login(user, token) {
    const newAuth = { user, token, role: user.role };
    setAuth(newAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newAuth));
  }

  function logout() {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem(STORAGE_KEY);
  }

  const value = {
    user: auth.user,
    token: auth.token,
    role: auth.role,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3. A small custom hook so components can write: const { token } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}