// src/components/FIRpage.tsx
import React, { useEffect, useState, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import axios from "axios";

export interface Alert {
  id: string;
  type: "high_risk" | "medium_risk" | "low_risk";
  message: string;
  latitude?: number;
  longitude?: number;
  place?: string;
  safeScore?: number;
  created_at?: string;
  userProfile?: {
    name: string;
    phone?: string;
    email?: string;
    nationality?: string;
    digitalId?: string;
    emergencyContacts?: string[];
  };
}

interface FIRpageProps {
  officerId: string | number;
  officerName: string;
}

const FIRpage: React.FC<FIRpageProps> = ({ officerId, officerName }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const descriptionInputRef = useRef<HTMLInputElement | null>(null);

  const formatAlert = (alertData: any): Alert => ({
    id: alertData._id,
    type: alertData.level || alertData.type || "high_risk",
    message: alertData.message,
    latitude: alertData.location?.latitude,
    longitude: alertData.location?.longitude,
    place: alertData.place || "Unknown Location",
    safeScore: alertData.safeScore ?? 0,
    created_at: alertData.created_at,
    userProfile: {
      name: alertData.userProfile?.name || alertData.tourist_name || "Unknown",
      phone: alertData.userProfile?.phone || alertData.tourist_phone || "",
      email: alertData.userProfile?.email || alertData.tourist_email || "",
      nationality:
        alertData.userProfile?.nationality || alertData.tourist_nationality || "",
      digitalId: alertData.userProfile?.digitalId || alertData.tourist_id || "",
      emergencyContacts:
        alertData.userProfile?.emergencyContacts ||
        alertData.emergencyContacts ||
        [],
    },
  });

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/alerts");
        const formatted: Alert[] = res.data.map(formatAlert);
        setAlerts((prev) => {
          const existingIds = new Set(prev.map((a) => a.id));
          const newAlerts = formatted.filter((a) => !existingIds.has(a.id));
          return [...newAlerts, ...prev];
        });
      } catch (err) {
        console.error("❌ Failed to fetch alerts:", err);
      }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedAlert && descriptionInputRef.current) {
      descriptionInputRef.current.focus();
    }
  }, [selectedAlert]);

  const handleSubmitFIR = async () => {
    if (!selectedAlert) return;
    setLoading(true);
    try {
      const firData = {
        tourist_id: selectedAlert.userProfile?.digitalId || selectedAlert.id,
        name: selectedAlert.userProfile?.name || "Unknown",
        place: selectedAlert.place || "Unknown",
        safescore: Number(selectedAlert.safeScore) || 0,
        description,
      };

      const res = await axios.post("http://localhost:8000/api/fir", firData);
      setSuccess(`✅ FIR filed successfully! FIR ID: ${res.data.id}`);
      setSelectedAlert(null);
      setDescription("");
    } catch (err: any) {
      console.error(err);
      alert(
        "Error filing FIR: " +
          (err.response?.data?.detail || err.message || "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------- Twilio / Backend Notification -------------------
  const handleEmergencyService = async (alert: Alert) => {
    try {
      const emergencyNumber = "+918088517528"; // Medical emergency fixed number
      await axios.post("http://localhost:8000/api/emergency", {
        alert_id: alert.id,
        tourist_id: alert.userProfile?.digitalId,
        name: alert.userProfile?.name,
        phone: emergencyNumber,
      });
      alert("✅ Emergency service contacted (Medical SOS)!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to contact emergency service.");
    }
  };

  const handleInformContacts = async (alert: Alert) => {
    try {
      const contacts = alert.userProfile?.emergencyContacts || [];
      if (contacts.length === 0) {
        alert("⚠️ No emergency contacts available for this tourist.");
        return;
      }

      await axios.post("http://localhost:8000/api/notify-contacts", {
        alert_id: alert.id,
        contacts: contacts,
        tourist_name: alert.userProfile?.name,
      });
      alert("✅ All emergency contacts notified!");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to notify emergency contacts.");
    }
  };

  const highRiskAlerts = alerts.filter((a) => a.type === "high_risk");

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-red-600 flex items-center mb-6">
          <AlertTriangle className="h-8 w-8 mr-2" />
          FIR Dashboard
        </h1>

        {success && <p className="text-green-600 font-semibold mb-4">{success}</p>}

        <div className="grid gap-4">
          {highRiskAlerts.length === 0 ? (
            <p className="text-gray-500">No high-risk alerts available.</p>
          ) : (
            highRiskAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 border rounded-lg shadow-md transition ${
                  selectedAlert?.id === alert.id
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200 hover:shadow-lg"
                }`}
              >
                <div className="flex justify-between items-center">
                  <p className="font-semibold text-gray-800">{alert.message}</p>
                  <span className="px-2 py-1 rounded text-xs font-bold bg-red-100 text-red-600">
                    HIGH RISK
                  </span>
                </div>
                <p className="text-gray-500 text-sm">
                  Tourist: {alert.userProfile?.name}
                </p>
                {alert.userProfile?.phone && (
                  <p className="text-gray-500 text-sm">
                    Phone: {alert.userProfile.phone}
                  </p>
                )}
                <p className="text-gray-500 text-sm">Place: {alert.place}</p>
                <p className="text-gray-500 text-sm">
                  Safe Score: {alert.safeScore}
                </p>
                <p className="text-gray-400 text-xs">{alert.created_at}</p>

                <div className="flex gap-3 mt-3">
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                    onClick={() => setSelectedAlert(alert)}
                  >
                    File FIR
                  </button>
                  <button
                    className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm"
                    onClick={() => handleEmergencyService(alert)}
                  >
                    Emergency Service
                  </button>
                  <button
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                    onClick={() => handleInformContacts(alert)}
                  >
                    Inform Contacts
                  </button>
                </div>

                {selectedAlert?.id === alert.id && (
                  <div className="mt-4 p-4 border rounded shadow-md bg-white">
                    <h2 className="font-semibold text-gray-700 mb-2">
                      File FIR for {selectedAlert.userProfile?.name}
                    </h2>
                    <input
                      type="text"
                      placeholder="Description"
                      className="w-full p-2 mb-2 border rounded"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      ref={descriptionInputRef}
                    />
                    <div className="flex gap-4 mt-2">
                      <button
                        className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
                        onClick={() => setSelectedAlert(null)}
                      >
                        Cancel
                      </button>
                      <button
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                        onClick={handleSubmitFIR}
                        disabled={!description || loading}
                      >
                        {loading ? "Submitting..." : "Submit FIR"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FIRpage;
