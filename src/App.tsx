import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import FIRPage from "./components/FIRPage";
import TouristDetails from "./components/TouristDetails";
import AlertsPanel from "./components/AlertsPanel"; // ✅ use same AlertsPanel as full page

import { User } from "./types";

const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogin = (token: string, user: User) => {
    setToken(token);
    setUser(user);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const ProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
    if (!token || !user) return <Navigate to="/login" replace />;
    return children;
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            token && user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/login"
          element={
            <Login
              onLogin={handleLogin}
              onSwitchToRegister={() => (window.location.href = "/register")}
            />
          }
        />
        <Route
          path="/register"
          element={<Register onSwitchToLogin={() => (window.location.href = "/login")} />}
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard user={user!} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fir"
          element={
            <ProtectedRoute>
              <FIRPage user={user!} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tourists"
          element={
            <ProtectedRoute>
              <TouristDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <AlertsPanel onAlertClick={() => {}} darkMode={false} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
