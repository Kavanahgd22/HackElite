// src/api.ts
import axios from 'axios';

const API_BASE = "http://localhost:8000"; // change if backend runs elsewhere

export const fetchTourists = async () => {
  const response = await axios.get(`${API_BASE}/tourists`);
  return response.data;
};
