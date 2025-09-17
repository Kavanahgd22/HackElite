import uvicorn
import os

if __name__ == "__main__":
    # Create uploads directory
    os.makedirs("uploads", exist_ok=True)
    
    print("🚀 Starting Tourist Tracking System Backend")
    print("📊 Database: SQLite (MySQL-compatible structure)")
    print("🔗 WebSocket: Real-time updates enabled")
    print("📁 File uploads: Enabled")
    print("🌐 Server: http://localhost:8000")
    print("📖 API Docs: http://localhost:8000/docs")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )