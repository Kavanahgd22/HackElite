// src/components/MapView.tsx
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";

interface Alert {
  _id: string;
  reason?: string;
  message?: string;
  location: any;
  timestamp: string;
  userProfile?: {
    name: string;
    phone: string;
    emergencyContacts: string[];
    digitalId: string;
  };
}

// 🔴 Custom red marker icon
const RedIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const MapView: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/alerts");

        // Normalize location for consistency
        const normalized = res.data.map((a: any) => {
          let loc = a.location;

          // If stored as JSON string → parse
          if (typeof loc === "string") {
            try {
              loc = JSON.parse(loc);
            } catch (e) {
              console.error("Invalid location format:", loc);
              loc = null;
            }
          }

          return { ...a, location: loc };
        });

        setAlerts(normalized);
      } catch (err) {
        console.error("❌ Failed to fetch alerts:", err);
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000); // refresh every 5s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-[600px] w-full border rounded-lg shadow">
      <MapContainer
        center={[12.9716, 77.5946]} // default: Bangalore
        zoom={12}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* ✅ Show red markers with popups */}
        {alerts.map(
          (alert) =>
            alert.location &&
            alert.location.latitude &&
            alert.location.longitude && (
              <Marker
                key={alert._id}
                position={[alert.location.latitude, alert.location.longitude]}
                icon={RedIcon}
              >
                <Popup>
                  <strong>🚨 {alert.reason || alert.message}</strong>
                  <br />
                  🧑 <b>{alert.userProfile?.name || "Unknown"}</b>
                  <br />
                  📞 {alert.userProfile?.phone}
                  <br />
                  📅 {new Date(alert.timestamp).toLocaleString()}
                  <br />
                  🆔 {alert.userProfile?.digitalId}
                </Popup>
              </Marker>
            )
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
