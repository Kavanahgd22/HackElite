# mongo_db.py
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")  # Your MongoDB connection string
DB_NAME = os.getenv("DATABASE_NAME", "tourist_tracking_web")  # Separate DB for website

client = AsyncIOMotorClient(MONGO_URI)
db = client[DB_NAME]

# Collections
users_collection = db["users"]
tourists_collection = db["tourists"]
alerts_collection = db["alerts"]
risk_zones_collection = db["risk_zones"]
firs_collection = db["firs"]
