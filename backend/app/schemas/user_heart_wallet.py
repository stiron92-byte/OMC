from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserHeartWalletBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    heart_balance: int = Field(0, description="하트 잔액")
    total_earned: int = Field(0, description="총 획득 하트")
    total_spent: int = Field(0, description="총 사용 하트")
    is_active: bool = Field(True, description="활성 상태")

class UserHeartWalletCreate(UserHeartWalletBase):
    pass

class UserHeartWalletUpdate(BaseModel):
    heart_balance: Optional[int] = Field(None, description="하트 잔액")
    total_earned: Optional[int] = Field(None, description="총 획득 하트")
    total_spent: Optional[int] = Field(None, description="총 사용 하트")
    is_active: Optional[bool] = Field(None, description="활성 상태")

class UserHeartWalletInDB(UserHeartWalletBase):
    id: int = Field(..., description="하트 지갑 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True

class UserHeartWallet(UserHeartWalletInDB):
    pass 