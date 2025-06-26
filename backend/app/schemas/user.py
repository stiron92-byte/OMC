from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime
from .user_profiles import UserProfileBase
from .user_ideal_preferences import UserIdealPreferencesSignUpCreate

class UserInfo(BaseModel):
    user_id: str
    name: str
    password: str
    phone_number: str
    gender: str
    birthdate: date

class UserSignUp(BaseModel):
    users: UserInfo
    user_profiles: UserProfileBase
    user_ideal_preferences: UserIdealPreferencesSignUpCreate

class UserSignUpResponse(BaseModel):
    user_code: str
    name: str
    phone_number: str
    gender: str
    birthdate: date
    created_at: datetime

    class Config:
        from_attributes = True 