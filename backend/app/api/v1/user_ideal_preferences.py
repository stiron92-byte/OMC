from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_ideal_preferences import UserIdealPreferencesCreate, UserIdealPreferences, UserIdealPreferencesUpdate
from app.crud.user_ideal_preferences import create_user_ideal_preferences, get_user_ideal_preferences, update_user_ideal_preferences, delete_user_ideal_preferences, get_all_user_ideal_preferences
from app.database import get_db

router = APIRouter(prefix="/user_ideal_preferences", tags=["user_ideal_preferences"])

@router.post("/", response_model=UserIdealPreferences)
def create_preferences(preferences: UserIdealPreferencesCreate, db: Session = Depends(get_db)):
    return create_user_ideal_preferences(db, preferences)

@router.get("/", response_model=List[UserIdealPreferences])
def read_preferences(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_all_user_ideal_preferences(db, skip=skip, limit=limit)

@router.get("/{preference_id}", response_model=UserIdealPreferences)
def read_preference(preference_id: int, db: Session = Depends(get_db)):
    preference = get_user_ideal_preferences(db, preference_id)
    if not preference:
        raise HTTPException(status_code=404, detail="Preference not found")
    return preference

@router.put("/{preference_id}", response_model=UserIdealPreferences)
def update_preferences(preference_id: int, preferences: UserIdealPreferencesUpdate, db: Session = Depends(get_db)):
    updated_preferences = update_user_ideal_preferences(db, preference_id, preferences)
    if not updated_preferences:
        raise HTTPException(status_code=404, detail="Preference not found")
    return updated_preferences

@router.delete("/{preference_id}", response_model=dict)
def delete_preferences(preference_id: int, db: Session = Depends(get_db)):
    success = delete_user_ideal_preferences(db, preference_id)
    if not success:
        raise HTTPException(status_code=404, detail="Preference not found")
    return {"message": "Preference deleted successfully"} 