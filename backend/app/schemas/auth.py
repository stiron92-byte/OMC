from pydantic import BaseModel
from typing import Optional

class LoginRequest(BaseModel):
    user_id: str
    password: str
    device_info: Optional[str] = None

class LoginResponse(BaseModel):
    user_code: str
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class TokenRefreshRequest(BaseModel):
    refresh_token: str


class TokenRefreshResponse(BaseModel):
    access_token: str
    refresh_token: str

class TokenVerifyRequest(BaseModel):
    access_token: str

class TokenVerifyResponse(BaseModel):
    valid: bool
    user_id: Optional[str] = None
    role: Optional[str] = None 