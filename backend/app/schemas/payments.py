from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class PaymentStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class PaymentMethod(str, Enum):
    CREDIT_CARD = "credit_card"
    DEBIT_CARD = "debit_card"
    BANK_TRANSFER = "bank_transfer"
    MOBILE_PAYMENT = "mobile_payment"
    DIGITAL_WALLET = "digital_wallet"


class PaymentType(str, Enum):
    HEART_PURCHASE = "heart_purchase"
    PREMIUM_SUBSCRIPTION = "premium_subscription"
    FEATURE_UNLOCK = "feature_unlock"
    REFUND = "refund"


class PaymentBase(BaseModel):
    user_id: int = Field(..., description="사용자 ID")
    amount: float = Field(..., gt=0, description="결제 금액")
    currency: str = Field("KRW", description="통화")
    payment_method: PaymentMethod = Field(..., description="결제 방법")
    payment_type: PaymentType = Field(..., description="결제 타입")
    status: PaymentStatus = Field(PaymentStatus.PENDING, description="결제 상태")
    transaction_id: Optional[str] = Field(None, description="거래 ID")
    description: Optional[str] = Field(None, description="결제 설명")
    metadata: Optional[str] = Field(None, description="메타데이터")
    hearts_purchased: Optional[int] = Field(None, description="구매한 하트 수")
    is_active: bool = Field(True, description="활성 상태")


class PaymentCreate(PaymentBase):
    pass


class PaymentUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0, description="결제 금액")
    currency: Optional[str] = Field(None, description="통화")
    payment_method: Optional[PaymentMethod] = Field(None, description="결제 방법")
    payment_type: Optional[PaymentType] = Field(None, description="결제 타입")
    status: Optional[PaymentStatus] = Field(None, description="결제 상태")
    transaction_id: Optional[str] = Field(None, description="거래 ID")
    description: Optional[str] = Field(None, description="결제 설명")
    metadata: Optional[str] = Field(None, description="메타데이터")
    hearts_purchased: Optional[int] = Field(None, description="구매한 하트 수")
    is_active: Optional[bool] = Field(None, description="활성 상태")


class PaymentInDB(PaymentBase):
    id: int = Field(..., description="결제 ID")
    created_at: datetime = Field(..., description="생성 시간")
    updated_at: datetime = Field(..., description="수정 시간")

    class Config:
        from_attributes = True


class Payment(PaymentInDB):
    pass 