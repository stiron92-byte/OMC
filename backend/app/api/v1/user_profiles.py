from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_profiles import UserProfileCreate, UserProfile, UserProfileUpdate
from app.crud.user_profiles import create_user_profile, get_user_profiles, get_user_profile, update_user_profile, delete_user_profile
from app.database import get_db

router = APIRouter(prefix="/user_profiles", tags=["user_profiles"])

@router.post("/", response_model=UserProfile)
def create_profile(profile: UserProfileCreate, db: Session = Depends(get_db)):
    return create_user_profile(db, profile)

@router.get("/", response_model=List[UserProfile])
def read_profiles(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_user_profiles(db, skip=skip, limit=limit)

@router.get("/{profile_id}", response_model=UserProfile)
def read_profile(profile_id: int, db: Session = Depends(get_db)):
    profile = get_user_profile(db, profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.put("/{profile_id}", response_model=UserProfile)
def update_profile(profile_id: int, profile: UserProfileUpdate, db: Session = Depends(get_db)):
    updated_profile = update_user_profile(db, profile_id, profile)
    if not updated_profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return updated_profile

@router.delete("/{profile_id}", response_model=dict)
def delete_profile(profile_id: int, db: Session = Depends(get_db)):
    success = delete_user_profile(db, profile_id)
    if not success:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {"message": "Profile deleted successfully"} 