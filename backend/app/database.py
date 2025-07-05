from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pymongo import MongoClient
import redis.asyncio as redis
import os
from dotenv import load_dotenv

load_dotenv()

# MariaDB 설정
SQLALCHEMY_DATABASE_URL = os.getenv("MARIADB_URL", "mysql://user:password@mariadb:3306/senior_dating")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# MongoDB 설정
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://mongodb:27017")
mongo_client = MongoClient(MONGODB_URL)
mongodb = mongo_client.senior_dating

# Redis 설정
REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379")
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

# 데이터베이스 세션 의존성
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close() 

# Redis 연결 의존성
async def get_redis():
    return redis_client 