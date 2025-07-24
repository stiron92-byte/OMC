from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pymongo import MongoClient
import redis.asyncio as redis
import os
from dotenv import load_dotenv

load_dotenv()

# MariaDB 설정 - 연결 풀링 강화
SQLALCHEMY_DATABASE_URL = os.getenv("MARIADB_URL", "mysql://user:password@mariadb:3306/senior_dating")

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_size=20,                    # 기본 연결 풀 크기
    max_overflow=30,                 # 추가 연결 허용
    pool_timeout=30,                 # 연결 대기 시간 (초)
    pool_recycle=3600,              # 1시간마다 연결 재생성
    pool_pre_ping=True,             # 연결 유효성 검사
    echo=False,                     # SQL 로깅 (프로덕션에서는 False)
    connect_args={
        "charset": "utf8mb4",
        "connect_timeout": 10,
        "read_timeout": 30,
        "write_timeout": 30
    }
)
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