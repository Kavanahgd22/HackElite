import React, { useEffect, useState, useRef } from "react";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { Alert as AlertType } from "../types";

interface AlertsPanelProps {
  onAlertClick: (alert: AlertType) => void;
  darkMode: boolean;
}

const getAlertColor = (type: AlertType["type"], darkMode: boolean) => {
  switch (type) {
    case "high_risk":
      return darkMode
        ? "border-l-red-500 bg-red-900 hover:bg-red-800"
        : "border-l-red-500 bg-red-50 hover:bg-red-100";
    case "medium_risk":
      return darkMode
        ? "border-l-yellow-500 bg-yellow-900 hover:bg-yellow-800"
        : "border-l-yellow-500 bg-yellow-50 hover:bg-yellow-100";
    case "low_risk":
      return darkMode
        ? "border-l-green-500 bg-green-900 hover:bg-green-800"
        : "border-l-green-500 bg-green-50 hover:bg-green-100";
    default:
      return darkMode
        ? "border-l-gray-500 bg-gray-800 hover:bg-gray-700"
        : "border-l-gray-500 bg-gray-50 hover:bg-gray-100";
  }
};

const AlertsPanel: React.FC<AlertsPanelProps> = ({ onAlertClick, darkMode }) => {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Fetch initial alerts from backend
    const fetchAlerts = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/alerts");
        const data = await res.json();
        const formattedAlerts = data.map((alert: any) => ({
          id: alert.id || alert._id,
          message: alert.message,
          latitude: alert.latitude,
          longitude: alert.longitude,
          type: alert.type || "high_risk",
          created_at: alert.created_at,
          tourist_id: alert.tourist_id,
          tourist_name: alert.tourist_name || "Unknown",
          tourist_email: alert.tourist_email,
          tourist_phone: alert.tourist_phone,
          tourist_nationality: alert.tourist_nationality,
        }));
        setAlerts(formattedAlerts);
      } catch (err) {
        console.error("❌ Failed to fetch alerts:", err);
      }
    };

    fetchAlerts();

    // WebSocket connection for live alerts
    ws.current = new WebSocket("ws://localhost:8000/ws");
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_alert") {
        const sosAlert: AlertType = {
          id: data.alert.id || data.alert._id,
          message: data.alert.message,
          latitude: data.alert.latitude,
          longitude: data.alert.longitude,
          type: data.alert.type || "high_risk",
          created_at: data.alert.created_at,
          tourist_id: data.alert.tourist_id,
          tourist_name: data.alert.tourist_name || "Unknown",
          tourist_email: data.alert.tourist_email,
          tourist_phone: data.alert.tourist_phone,
          tourist_nationality: data.alert.tourist_nationality,
        };
        setAlerts((prev) => [sosAlert, ...prev]);
      }
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  return (
    <div
      className={`rounded-lg shadow p-4 h-96 overflow-y-auto ${
        darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"
      }`}
    >
      <h2 className="text-lg font-semibold flex items-center mb-4">
        <AlertTriangle className="h-5 w-5 mr-2 text-red-500" />
        Active Alerts ({alerts.length})
      </h2>
      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-400">
          <CheckCircle className="h-12 w-12 text-green-500 mb-2" />
          <p className="text-sm">No active alerts</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`border-l-4 rounded-lg p-3 cursor-pointer ${getAlertColor(
                alert.type,
                darkMode
              )}`}
              onClick={() => onAlertClick(alert)}
            >
              <div className="flex flex-col">
                <p className="text-sm font-semibold">
                  {alert.type.replace("_", " ")} – {alert.tourist_name}
                </p>
                {alert.tourist_email && (
                  <p className="text-xs text-gray-500">{alert.tourist_email}</p>
                )}
                {alert.tourist_phone && (
                  <p className="text-xs text-gray-500">{alert.tourist_phone}</p>
                )}
                {alert.tourist_nationality && (
                  <p className="text-xs text-gray-500">
                    Nationality: {alert.tourist_nationality}
                  </p>
                )}
                <p className="text-sm mt-1">{alert.message}</p>
                <p className="text-xs mt-1">
                  {new Date(alert.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AlertsPanel;
