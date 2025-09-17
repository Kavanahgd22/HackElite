// src/types.ts

export interface Tourist {
  digital_id: string;
  name: string;
  latitude: number;
  longitude: number;
  score: number;
  risk_score: number;
  last_updated: string;
}

export interface Alert {
  id: number | string;
  type: "high_risk" | "medium_risk" | "low_risk" | "deviation" | "inactivity";
  tourist_id?: string;
  message: string;
  latitude?: number;
  longitude?: number;
  status?: string;
  created_at: string;
  risk_score?: number;
}

export interface User {
  id: string;
  name: string;
  role: string;
  [key: string]: any;
}
