from fastapi import APIRouter
from app.api.v1 import auth, users, survey, matching

api_router = APIRouter()

# API 버전 1 라우터 등록
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(survey.router)
api_router.include_router(matching.router) 