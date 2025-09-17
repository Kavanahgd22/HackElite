import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, MapPin, Calendar, AlertTriangle, Shield, LogOut } from 'lucide-react';
import axios from 'axios';

interface Tourist {
  _id: string;             // ✅ MongoDB uses _id instead of id
  digital_id: string;
  name: string;
  itinerary: string;
  latitude: number;
  longitude: number;
  risk_score: number;
  last_updated: string;
}

interface TouristDetailsProps {
  touristId: string;
  onBack: () => void;
  user: { name: string; department: string };
  onLogout: () => void;
}

const TouristDetails: React.FC<TouristDetailsProps> = ({ touristId, onBack, user, onLogout }) => {
  const [tourist, setTourist] = useState<Tourist | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTouristDetails();
  }, [touristId]);

  const fetchTouristDetails = async () => {
    try {
      // ✅ Now hitting MongoDB backend API
      const response = await axios.get(`http://localhost:8000/api/mongo-tourists/${touristId}`);
      setTourist(response.data);
    } catch (error) {
      console.error('Error fetching tourist details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 4) return 'bg-red-100 text-red-800 border-red-200';
    if (riskScore >= 3) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getRiskLabel = (riskScore: number) => {
    if (riskScore >= 4) return 'High Risk';
    if (riskScore >= 3) return 'Medium Risk';
    return 'Low Risk';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!tourist) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Tourist Not Found</h2>
          <button
            onClick={onBack}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition duration-200"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition duration-200"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </button>
              <div className="border-l border-gray-300 pl-4">
                <h1 className="text-xl font-semibold text-gray-900">Tourist Details</h1>
                <p className="text-sm text-gray-500">Detailed profile and tracking information</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{user.name} ({user.department})</span>
              <button
                onClick={onLogout}
                className="flex items-center px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition duration-200"
              >
                <LogOut className="h-5 w-5 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <div className="bg-white rounded-lg shadow-sm border mb-8">
            <div className="px-6 py-4 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-500 p-3 rounded-full">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{tourist.name}</h2>
                    <p className="text-gray-600">Digital ID: {tourist.digital_id}</p>
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-lg border ${getRiskColor(tourist.risk_score)}`}>
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4" />
                    <span className="font-medium">{getRiskLabel(tourist.risk_score)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Current Itinerary</h3>
                    <p className="text-lg text-gray-900">{tourist.itinerary}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Risk Score</h3>
                    <div className="flex items-center space-x-2">
                      <div className="bg-gray-200 rounded-full h-2 w-32">
                        <div
                          className={`h-2 rounded-full ${
                            tourist.risk_score >= 4 ? 'bg-red-500' :
                            tourist.risk_score >= 3 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${(tourist.risk_score / 5) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600">{tourist.risk_score}/5</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Last Update</h3>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <p className="text-gray-900">{new Date(tourist.last_updated).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Current Location</h3>
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-red-500" />
                      <p className="text-gray-900">
                        {tourist.latitude.toFixed(4)}, {tourist.longitude.toFixed(4)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-green-700 font-medium">Active</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location Map */}
          <div className="bg-white rounded-lg shadow-sm border mb-8">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Current Location
              </h3>
            </div>
            <div className="p-6">
              <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-lg h-64 relative overflow-hidden">
                {/* Grid Background */}
                <div className="absolute inset-0 opacity-10">
                  <div className="grid grid-cols-8 grid-rows-8 h-full">
                    {Array.from({ length: 64 }).map((_, i) => (
                      <div key={i} className="border border-gray-300"></div>
                    ))}
                  </div>
                </div>
                
                {/* Tourist Marker */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className={`${tourist.risk_score >= 4 ? 'bg-red-500' : tourist.risk_score >= 3 ? 'bg-yellow-500' : 'bg-green-500'} rounded-full p-3 shadow-lg animate-pulse`}>
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-black/75 text-white text-sm px-3 py-1 rounded">
                    {tourist.name}
                  </div>
                </div>

                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900">Coordinates</p>
                  <p className="text-xs text-gray-600 font-mono">
                    {tourist.latitude.toFixed(6)}, {tourist.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* KYC Information */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                KYC & Verification
              </h3>
            </div>
            <div className="px-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Verification Status</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <span className="text-sm text-gray-700">Identity Verified</span>
                      <span className="text-green-600 font-medium">✓ Verified</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <span className="text-sm text-gray-700">Government ID</span>
                      <span className="text-green-600 font-medium">✓ Valid</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <span className="text-sm text-gray-700">Emergency Contact</span>
                      <span className="text-green-600 font-medium">✓ Available</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Travel Information</h4>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-500">Arrival Date</span>
                      <p className="text-gray-900">Today</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Expected Duration</span>
                      <p className="text-gray-900">3 Days</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Group Size</span>
                      <p className="text-gray-900">Solo Traveler</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TouristDetails;
