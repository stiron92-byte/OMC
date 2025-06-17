from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

# MariaDB Configuration
MARIADB_URL = os.getenv("MARIADB_URL", "mysql://user:password@localhost/senior_dating")
engine = create_engine(MARIADB_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# MongoDB Configuration
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
mongodb_client = AsyncIOMotorClient(MONGODB_URL)
mongodb = mongodb_client.senior_dating

# Database Collections
survey_collection = mongodb.survey_responses
chat_collection = mongodb.chat_history
inquiry_collection = mongodb.inquiries

def get_db():
    """MariaDB 세션을 제공하는 의존성 함수"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_mongodb():
    """MongoDB 클라이언트를 제공하는 비동기 의존성 함수"""
    return mongodb 