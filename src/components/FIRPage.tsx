// src/components/FIRpage.tsx
import React, { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

export interface Alert {
  id: number;
  type: string;
  tourist_id?: string;
  message: string;
  latitude?: number;
  longitude?: number;
  status?: string;
  created_at?: string;
}

interface FIRpageProps {
  officerId: number;
  officerName: string;
}

const FIRpage: React.FC<FIRpageProps> = ({ officerId, officerName }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [report, setReport] = useState("");
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  // --- DEMO DATA ---
  useEffect(() => {
    setAlerts([
      {
        id: 1,
        type: "high_risk",
        tourist_id: "T1001",
        message: "🚨 Tourist fainted near waterfall trail",
        latitude: 12.9716,
        longitude: 77.5946,
        status: "active",
        created_at: "2025-09-15 11:30 AM",
      },
      {
        id: 2,
        type: "medium_risk",
        tourist_id: "T1002",
        message: "⚠️ Lost contact with tourist in dense forest",
        latitude: 12.2958,
        longitude: 76.6394,
        status: "active",
        created_at: "2025-09-15 10:45 AM",
      },
      {
        id: 3,
        type: "low_risk",
        tourist_id: "T1003",
        message: "🩹 Tourist reported mild injury",
        latitude: 11.0168,
        longitude: 76.9558,
        status: "active",
        created_at: "2025-09-14 6:20 PM",
      },
    ]);
  }, []);

  const handleSubmit = async () => {
    if (!selectedAlert) return;
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:8000/api/fir", {
        officer_id: officerId,
        alert_id: selectedAlert.id,
        title,
        description,
        report,
      });

      setSuccess(`✅ FIR filed successfully! FIR ID: ${response.data.fir_id}`);
      setStep(1);
      setSelectedAlert(null);
      setTitle("");
      setDescription("");
      setReport("");
    } catch (err: any) {
      console.error(err);
      const message =
        err.response?.data?.detail || err.message || "Unknown error occurred";
      alert("Error filing FIR: " + message);
    } finally {
      setLoading(false);
    }
  };

  // Show only high-risk alerts
  const highRiskAlerts = alerts.filter((a) => a.type === "high_risk");

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-red-600 flex items-center mb-6">
          <AlertTriangle className="h-8 w-8 mr-2" />
          FIR Management Dashboard
        </h1>

        {success && (
          <p className="text-green-600 font-semibold mb-4">{success}</p>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
            >
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                Step 1: Select a High-Risk Alert
              </h2>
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
                        <p className="font-semibold text-gray-800">
                          {alert.message}
                        </p>
                        <span className="px-2 py-1 rounded text-xs font-bold bg-red-100 text-red-600">
                          HIGH RISK
                        </span>
                      </div>
                      <p className="text-gray-500 text-sm mt-1">
                        Tourist ID: {alert.tourist_id}
                      </p>
                      <p className="text-gray-400 text-xs">{alert.created_at}</p>
                      <div className="flex gap-3 mt-3">
                        <button
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                          onClick={() => {
                            setSelectedAlert(alert);
                            setStep(2);
                          }}
                        >
                          File FIR
                        </button>
                        <button className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm">
                          Emergency Service
                        </button>
                        <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm">
                          Inform Contacts
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {step === 2 && selectedAlert && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
            >
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                Step 2: Write FIR Report
              </h2>
              <input
                type="text"
                placeholder="Title"
                className="w-full p-2 mb-2 border rounded"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                rows={4}
                placeholder="Description"
                className="w-full p-3 mb-2 border rounded"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <textarea
                rows={6}
                placeholder="Write your detailed report..."
                className="w-full p-3 border rounded"
                value={report}
                onChange={(e) => setReport(e.target.value)}
              />
              <div className="flex space-x-4 mt-4">
                <button
                  onClick={() => setStep(1)}
                  className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                >
                  {loading ? "Submitting..." : "Submit FIR"}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FIRpage;
