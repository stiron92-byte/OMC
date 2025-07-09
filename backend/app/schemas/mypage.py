from pydantic import BaseModel
from typing import Optional

class MyPageResponse(BaseModel):
    name: str
    age: int 
    job: str
    profile_photo_url: str
    location: str
    heart_balance: int 

class MyPageUpdateRequest(BaseModel):
    name: Optional[str] = None
    password: Optional[str] = None
    phone_number: Optional[str] = None
    birthdate: Optional[str] = None
