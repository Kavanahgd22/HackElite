🛰️ CareAlert – Safety Tourism System

A full-stack safety application to **track tourists**, handle **emergencies**, file **FIRs**, and monitor **risk zones**.  
Built with **ReactJS (frontend)**, **FastAPI (backend)**, **SQLite + MongoDB Atlas (databases)**, and **WebSockets** for real-time alerts.  

---

## ✨ Features
- 👤 **User Registration & Login** (SQLite)  
- 🧳 **Tourist Management** (MongoDB) – digital ID, itinerary, location tracking  
- 🚨 **FIR Management** (SQLite) – file and retrieve FIR reports  
- ⚠️ **Emergency Alerts** (MongoDB + WebSocket) – instant broadcasts  
- 📍 **Risk Zone Monitoring** (MongoDB) – retrieve unsafe areas  
- 🔔 **Real-time Notifications** via WebSockets  
- 🖼️ **File Uploads** (ID cards)  
- 🌐 **Frontend**: ReactJS with animated UI, SOS workflows, location tracking, community sharing  

---

## 🛠️ Tech Stack
- **Frontend**: ReactJS + Vite + Tailwind + Framer Motion  
- **Backend**: FastAPI + Uvicorn  
- **Database**: SQLite (users + FIRs), MongoDB Atlas (tourists + alerts + zones)  
- **Security**: JWT Authentication, Bcrypt  
- **Realtime**: WebSocket alerts  

---

## ⚙️ Installation

### 1️⃣ Clone the repository
```bash
git clone https://github.com/jeevanashree/HackElite.git
cd HackElite 

2️⃣ Setup backend

cd backend
python -m venv venv
source venv/bin/activate   # Mac/Linux
venv\Scripts\activate      # Windows
pip install -r requirements.txt

Create a .env file:

SECRET_KEY=your-secret-key
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/touristDB

Run backend:

uvicorn main:app --host 0.0.0.0 --port 8000 --reload    //bash
python run.py                                           //powershell

API docs available at 👉 http://localhost:8000/docs
3️⃣ Setup frontend


npm install
npm run dev

Runs at 👉 http://localhost:5173
📡 API Overview
👤 Users (SQLite)

    POST /api/register – Register with govt ID, passcode, ID card

    POST /api/login – Login

🧳 Tourists (MongoDB)

    POST /api/tourists – Add tourist

    GET /api/tourists – List tourists

    GET /api/tourists/{id} – Get tourist details

🚨 FIR (SQLite)

    POST /api/fir – File FIR

    GET /api/fir – Get all FIRs

⚠️ Alerts (MongoDB + WebSocket)

    POST /api/alerts – Create alert

    GET /api/alerts – List alerts

📍 Risk Zones (MongoDB)

    GET /api/risk-zones – Get unsafe areas

🔔 Realtime WebSocket

    ws://localhost:8000/ws

🖥️ Frontend Features

    🔑 Login / Register with ID card upload

    🚨 SOS Alerts (Medical + Violence) with location tracking

    🧾 FIR Filing Page

    🗺️ Map with live tourist positions and unsafe zones

    📊 SafeScore Display (tourist risk evaluation)

    📨 Emergency Contacts + Alert Dashboard

    🎨 Animated UI (Framer Motion, Tailwind)

🗄️ Database Structure
SQLite (backend/db.sqlite)

    users → id, name, govt_id, aadhar, passcode, id_card

    firs → id, complainant, description, location, created_at

MongoDB (Atlas: touristDB)

    tourists → digital_id, name, itinerary, lat/lon, safescore

    alerts → type, message, tourist_id, status, created_at

    risk_zones → name, coordinates, risk_level

🧪 Testing

    Backend API: http://localhost:8000/docs

Frontend: http://localhost:5173
🚧 Roadmap

    📲 SMS/WhatsApp alerts (Meta Cloud API or Firebase)

    🗺️ Heatmap of tourists

    🤖 AI-based risk predictions