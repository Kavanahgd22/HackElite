from fastapi import FastAPI, HTTPException, Depends, File, UploadFile, WebSocket, WebSocketDisconnect, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import bcrypt
import jwt
import os
import uuid
import json
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from contextlib import asynccontextmanager

# ------------------- SQLITE SETUP -------------------
SQLITE_DB_URL = "sqlite:///./tourist_tracking.db"
engine = create_engine(SQLITE_DB_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    department = Column(String(50), nullable=False)
    govt_id = Column(String(50), unique=True, nullable=False)
    aadhar_number = Column(String(12), nullable=False)
    id_card_path = Column(String(255))
    passcode = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class FIR(Base):
    __tablename__ = "firs"
    id = Column(Integer, primary_key=True, index=True)
    complainant_name = Column(String(100), nullable=False)
    accused_name = Column(String(100), nullable=True)
    description = Column(Text, nullable=False)
    location = Column(String(200), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# ------------------- MONGODB SETUP -------------------
MONGO_URI = os.getenv(
    "MONGO_URI",
    "mongodb+srv://tourist_admin:Thanu193@cluster0.iqakafz.mongodb.net/touristDB?retryWrites=true&w=majority&appName=Cluster0"
)
DB_NAME = "touristDB"

try:
    mongo_client = AsyncIOMotorClient(MONGO_URI)
    mongo_db = mongo_client[DB_NAME]

    tourists_collection = mongo_db["tourists"]
    alerts_collection = mongo_db["alerts"]
    risk_zones_collection = mongo_db["risk_zones"]

    print("✅ Connected to MongoDB Atlas (Python backend)")
except Exception as e:
    print("❌ MongoDB connection failed:", e)

# ------------------- PYDANTIC MODELS -------------------
class UserLogin(BaseModel):
    govtId: str
    passcode: str

class TouristCreate(BaseModel):
    digital_id: str
    name: str
    itinerary: str
    latitude: float
    longitude: float
    risk_score: int = 0

class AlertCreate(BaseModel):
    type: str
    tourist_id: Optional[str] = None
    message: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class FIRCreate(BaseModel):
    tourist_id: str
    name: str
    place: str
    safescore: int
    description: str    

# ------------------- EMERGENCY JSON MODELS -------------------
class EmergencyRequest(BaseModel):
    alert_id: str
    tourist_id: Optional[str] = None
    name: str
    phone: str

class NotifyContactsRequest(BaseModel):
    alert_id: str
    contacts: List[str]
    tourist_name: str

# ------------------- WEBSOCKET MANAGER -------------------
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except:
                pass

manager = ConnectionManager()

# ------------------- SECURITY -------------------
SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def generate_passcode() -> str:
    import random, string
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))

# ------------------- FASTAPI APP -------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    try:
        info = await mongo_client.admin.command("ping")
        print("✅ MongoDB connected:", info)
    except Exception as e:
        print("❌ MongoDB connection failed:", e)
    yield

app = FastAPI(title="Tourist Tracking System Hybrid", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# File uploads
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ------------------- DB DEPENDENCY -------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ------------------- API ROUTES -------------------

# --- SQLite: User Registration ---
@app.post("/api/register")
async def register(
    name: str = Form(...),
    age: int = Form(...),
    department: str = Form(...),
    govtId: str = Form(...),
    aadharNumber: str = Form(...),
    idCard: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(User.govt_id == govtId).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Government ID already registered")

    passcode = generate_passcode()
    hashed_passcode = hash_password(passcode)

    file_extension = idCard.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = f"uploads/{filename}"

    with open(file_path, "wb") as buffer:
        content = await idCard.read()
        buffer.write(content)

    user = User(
        name=name,
        age=age,
        department=department,
        govt_id=govtId,
        aadhar_number=aadharNumber,
        id_card_path=file_path,
        passcode=hashed_passcode
    )
    db.add(user)
    db.commit()
    return {"message": "Registration successful", "passcode": passcode}

# --- SQLite: Login ---
@app.post("/api/login")
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.govt_id == user_data.govtId).first()
    if not user or not verify_password(user_data.passcode, user.passcode):
        raise HTTPException(status_code=400, detail="Invalid credentials")
    access_token = create_access_token(data={"sub": user.govt_id, "user_id": user.id})
    return {"token": access_token, "user": {"name": user.name, "department": user.department, "id": user.id}}

# --- MongoDB: Tourists ---
@app.post("/api/tourists")
async def create_tourist(tourist: TouristCreate):
    await tourists_collection.insert_one({**tourist.dict(), "last_updated": datetime.utcnow()})
    return tourist

@app.get("/api/tourists")
async def get_tourists():
    tourists = await tourists_collection.find().to_list(1000)
    for t in tourists:
        t["_id"] = str(t["_id"])
    return tourists

@app.get("/api/tourists/{tourist_id}")
async def get_tourist_details(tourist_id: str):
    tourist = await tourists_collection.find_one({"digital_id": tourist_id})
    if not tourist:
        raise HTTPException(status_code=404, detail="Tourist not found")
    tourist["_id"] = str(tourist["_id"])
    return tourist

# --- SQLite: FIRs ---
@app.post("/api/fir")
async def create_fir(fir: FIRCreate, db: Session = Depends(get_db)):
    new_fir = FIR(
        complainant_name=fir.name,
        accused_name=None,
        description=fir.description,
        location=fir.place
    )
    db.add(new_fir)
    db.commit()
    db.refresh(new_fir)

    return {
        "message": "FIR filed successfully",
        "id": new_fir.id,
        "complainant_name": new_fir.complainant_name,
        "description": new_fir.description,
        "location": new_fir.location,
        "created_at": new_fir.created_at
    }

@app.get("/api/fir")
async def get_firs(db: Session = Depends(get_db)):
    firs = db.query(FIR).order_by(FIR.created_at.desc()).all()
    return firs

# --- MongoDB: Alerts ---
@app.post("/api/alerts")
async def create_alert(alert: AlertCreate):
    alert_data = {
        **alert.dict(),
        "status": "active",
        "created_at": datetime.utcnow()
    }
    result = await alerts_collection.insert_one(alert_data)
    alert_data["_id"] = str(result.inserted_id)

    if alert.tourist_id:
        try:
            tourist = await tourists_collection.find_one({"_id": ObjectId(alert.tourist_id)})
            if tourist:
                alert_data["tourist_name"] = tourist.get("name", "")
                alert_data["tourist_email"] = tourist.get("email", "")
                alert_data["tourist_phone"] = tourist.get("phone", "")
                alert_data["tourist_nationality"] = tourist.get("nationality", "")
            else:
                alert_data["tourist_name"] = f"Tourist not found (id={alert.tourist_id})"
        except Exception as e:
            alert_data["tourist_name"] = f"Lookup error: {str(e)}"

    await manager.broadcast({"type": "new_alert", "alert": alert_data})
    return alert_data

@app.get("/api/alerts")
async def get_alerts():
    alerts_cursor = alerts_collection.find().sort([("created_at", -1)])
    alerts = []
    async for a in alerts_cursor:
        a["_id"] = str(a["_id"])
        if a.get("tourist_id"):
            try:
                tourist = await tourists_collection.find_one({"_id": ObjectId(a["tourist_id"])})
                if tourist:
                    a["tourist_name"] = tourist.get("name", "Unknown")
                    a["tourist_email"] = tourist.get("email", "")
                    a["tourist_phone"] = tourist.get("phone", "")
                    a["tourist_nationality"] = tourist.get("nationality", "")
            except Exception:
                a["tourist_name"] = "Unknown"
        else:
            a["tourist_name"] = "Unknown"

        if isinstance(a.get("location"), dict):
            a["place"] = f"{a['location'].get('latitude')}, {a['location'].get('longitude')}"
        else:
            try:
                loc = json.loads(a.get("location", "{}"))
                a["place"] = f"{loc.get('latitude')}, {loc.get('longitude')}"
            except:
                a["place"] = "Unknown"

        a["risk_score"] = a.get("risk_score", 50)
        alerts.append(a)
    return alerts

# --- MongoDB: Risk Zones ---
@app.get("/api/risk-zones")
async def get_risk_zones():
    zones = await risk_zones_collection.find().to_list(1000)
    for z in zones:
        z["_id"] = str(z["_id"])
    return zones

# --- WebSocket ---
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


# ------------------- ENTRYPOINT -------------------
if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Tourist Tracking System Backend (Hybrid SQLite + MongoDB)")
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
