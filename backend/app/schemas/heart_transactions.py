from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class HeartTransactionBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    amount: float = Field(..., description="거래 금액")
    transaction_type: str = Field(..., description="거래 타입")
    description: Optional[str] = Field(None, description="거래 설명")

class HeartTransactionCreate(HeartTransactionBase):
    pass

class HeartTransactionUpdate(BaseModel):
    amount: Optional[float] = Field(None, description="거래 금액")
    transaction_type: Optional[str] = Field(None, description="거래 타입")
    description: Optional[str] = Field(None, description="거래 설명")

class HeartTransactionInDB(HeartTransactionBase):
    id: int = Field(..., description="거래 ID")
    created_at: datetime = Field(..., description="생성 시간")

    class Config:
        from_attributes = True

class HeartTransaction(HeartTransactionInDB):
    pass 