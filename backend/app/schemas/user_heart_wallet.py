from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserHeartWalletBase(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    heart_balance: int = Field(0, description="하트 잔액")

class UserHeartWalletCreate(UserHeartWalletBase):
    pass

class UserHeartWalletUpdate(BaseModel):
    heart_balance: Optional[int] = Field(None, description="하트 잔액")


class UserHeartWalletInDB(UserHeartWalletBase):
    wallet_id: int = Field(..., description="하트 지갑 ID")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True

class UserHeartWallet(UserHeartWalletInDB):
    pass 