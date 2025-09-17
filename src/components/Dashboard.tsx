import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import MapView from "./MapView";
import AlertsPanel from "./AlertsPanel";
import { User as LucideUser, Users, Bell, FileText, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { Alert, User } from "../types";

// Animations
const fadeInUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };
const fadeInLeft = { hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0 } };
const fadeInRight = { hidden: { opacity: 0, x: 50 }, visible: { opacity: 1, x: 0 } };

// Skeleton Loader
const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

// Stat Card
interface StatCardProps {
  title: string;
  value: number | string;
  color: string;
  icon: JSX.Element;
}
const StatCard: React.FC<StatCardProps> = ({ title, value, color, icon }) => (
  <motion.div
    variants={fadeInUp}
    whileHover={{ scale: 1.05, boxShadow: "0px 10px 25px rgba(0,0,0,0.15)" }}
    className="bg-white rounded-2xl shadow-lg p-5 flex items-center space-x-4 cursor-pointer transition-transform duration-300"
  >
    <div className={`p-4 rounded-full ${color} text-white shadow-md`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </motion.div>
);

// Navbar
interface NavbarProps {
  user: User;
  onLogout: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}
const Navbar: React.FC<NavbarProps> = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const navigate = useNavigate();
  return (
    <nav
      className={`bg-white dark:bg-gray-900 shadow-lg p-4 flex justify-between items-center sticky top-0 z-50 rounded-b-2xl transition-colors duration-300`}
    >
      <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">Tourist Tracker</h1>
      <div className="flex items-center space-x-6">
        <span className={`font-medium ${darkMode ? "text-white" : "text-gray-700"}`}>
          {user.name}
        </span>

        {/* ✅ Navigate to Tourists page */}
        <button
          onClick={() => navigate("/tourists")}
          className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-indigo-600 transition-colors"
        >
          <Users className="h-5 w-5" />
          <span>Tourists</span>
        </button>

        {/* ✅ Navigate to Alerts page */}
        <button
          onClick={() => navigate("/alerts")}
          className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-red-500 transition-colors"
        >
          <Bell className="h-5 w-5" />
          <span>Alerts</span>
        </button>

        {/* ✅ Navigate to FIR page */}
        <button
          onClick={() => navigate("/fir")}
          className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-green-500 transition-colors"
        >
          <FileText className="h-5 w-5" />
          <span>File FIR</span>
        </button>

        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="flex items-center p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {darkMode ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
        </button>

        <button
          onClick={onLogout}
          className="ml-4 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-md transition duration-300"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

// Dashboard
interface DashboardProps {
  user: User;
  onLogout: () => void;
}
const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [touristsCount, setTouristsCount] = useState<number>(0);
  const ws = useRef<WebSocket | null>(null);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const alertsRes = await fetch("http://localhost:8000/api/alerts");
        const data = await alertsRes.json();
        const formattedAlerts = data.map((alert: any) => ({
          id: alert._id,
          message: alert.message,
          latitude: alert.latitude,
          longitude: alert.longitude,
          type: "high_risk",
          created_at: alert.created_at,
          tourist_id: alert.tourist_id,
          tourist_name: alert.tourist_name || "Unknown",
        }));
        setAlerts(formattedAlerts);
        setTouristsCount(formattedAlerts.length);
      } catch (err) {
        console.error("❌ Failed to fetch alerts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();

    // WebSocket for live alerts
    ws.current = new WebSocket("ws://localhost:8000/ws");
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_alert") {
        const sosAlert = {
          id: data.alert._id,
          message: data.alert.message,
          latitude: data.alert.latitude,
          longitude: data.alert.longitude,
          type: "high_risk",
          created_at: data.alert.created_at,
          tourist_id: data.alert.tourist_id,
          tourist_name: data.alert.tourist_name || "Unknown",
        };
        setAlerts((prev) => [sosAlert, ...prev]);
      }
    };

    return () => ws.current?.close();
  }, []);

  return (
    <div
      className={`min-h-screen ${
        darkMode
          ? "bg-gray-800"
          : "bg-gradient-to-tr from-indigo-50 via-purple-50 to-pink-50"
      } transition-colors duration-500`}
    >
      <Navbar
        user={user}
        onLogout={onLogout}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />
      <div className="p-6 space-y-6">
        {/* Stats */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
        >
          <StatCard
            title="Total Tourists"
            value={loading ? "..." : touristsCount}
            color="bg-blue-500"
            icon={<LucideUser className="h-6 w-6" />}
          />
          <StatCard
            title="Active Alerts"
            value={loading ? "..." : alerts.length}
            color="bg-red-500"
            icon={<Bell className="h-6 w-6" />}
          />
          <StatCard
            title="Safe Tourists"
            value={loading ? "..." : touristsCount - alerts.length}
            color="bg-green-500"
            icon={<LucideUser className="h-6 w-6" />}
          />
        </motion.div>

        {/* Map + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="lg:col-span-2 rounded-2xl overflow-hidden shadow-lg bg-white dark:bg-gray-900"
            variants={fadeInLeft}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.7 }}
          >
            {loading ? (
              <Skeleton className="h-[500px] w-full rounded-2xl" />
            ) : (
              <MapView selectedAlert={selectedAlert} />
            )}
          </motion.div>
          <motion.div
            className="lg:col-span-1 rounded-2xl overflow-hidden shadow-lg bg-white dark:bg-gray-900"
            variants={fadeInRight}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.7 }}
          >
            {loading ? (
              <Skeleton className="h-[500px] w-full rounded-2xl" />
            ) : (
              <AlertsPanel onAlertClick={setSelectedAlert} darkMode={darkMode} />
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
