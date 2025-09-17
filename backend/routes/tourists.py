from fastapi import APIRouter, HTTPException
from bson import ObjectId
from db.mongo import mongo_db  # ✅ use the MongoDB connection you already set up

router = APIRouter()

@router.get("/api/mongo-tourists/{tourist_id}")
async def get_mongo_tourist(tourist_id: str):
    try:
        collection = mongo_db["tourists"]
        tourist = collection.find_one({"_id": ObjectId(tourist_id)})
        if not tourist:
            raise HTTPException(status_code=404, detail="Tourist not found in MongoDB")

        # Convert ObjectId to string
        tourist["_id"] = str(tourist["_id"])
        return tourist

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
