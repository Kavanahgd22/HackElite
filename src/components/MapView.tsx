// src/components/MapView.tsx
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";

interface Alert {
  _id: string;
  type: string;
  message: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  status: string;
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

        console.log("🚨 Alerts from backend:", res.data);

        // ✅ Normalize backend data so frontend always has latitude & longitude
        const normalized = res.data.map((a: any) => ({
          ...a,
          latitude: a.latitude ?? a.location?.latitude,
          longitude: a.longitude ?? a.location?.longitude,
        }));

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

        {/* ✅ Show red markers only if valid coords */}
        {alerts.map(
          (alert) =>
            alert.latitude &&
            alert.longitude && (
              <Marker
                key={alert._id}
                position={[alert.latitude, alert.longitude]}
                icon={RedIcon}
              >
                <Popup>
                  <strong>{alert.type}</strong>
                  <p>{alert.message}</p>
                  <small>
                    {new Date(alert.created_at).toLocaleString()}
                  </small>
                </Popup>
              </Marker>
            )
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
