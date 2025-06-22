from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from app.models.payments import Payment
from app.schemas.payments import PaymentCreate, PaymentUpdate

# Create a new payment
def create_payment(db: Session, payment: PaymentCreate) -> Payment:
    """결제 생성"""
    db_payment = Payment(**payment.model_dump())
    db.add(db_payment)
    db.commit()
    db.refresh(db_payment)
    return db_payment

# Get a payment by id
def get_payment(db: Session, payment_id: int) -> Optional[Payment]:
    """ID로 결제 조회"""
    return db.query(Payment).filter(Payment.id == payment_id).first()

# Get all payments for a user
def get_payments_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """사용자의 모든 결제 조회"""
    return db.query(Payment).filter(
        Payment.user_id == user_id
    ).offset(skip).limit(limit).all()

# Get payments by status
def get_payments_by_status(
    db: Session, 
    status: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """결제 상태별 조회"""
    return db.query(Payment).filter(
        Payment.status == status
    ).offset(skip).limit(limit).all()

# Get payments by user and status
def get_payments_by_user_and_status(db: Session, user_id: int, payment_status: str, skip: int = 0, limit: int = 100) -> List[Payment]:
    return db.query(Payment).filter(
        and_(Payment.user_id == user_id, Payment.payment_status == payment_status)
    ).offset(skip).limit(limit).all()

# Get all payments
def get_all_payments(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """모든 결제 조회"""
    return db.query(Payment).offset(skip).limit(limit).all()

# Update a payment
def update_payment(
    db: Session, 
    payment_id: int, 
    payment_update: PaymentUpdate
) -> Optional[Payment]:
    """결제 업데이트"""
    db_payment = get_payment(db, payment_id)
    if db_payment:
        update_data = payment_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_payment, field, value)
        db.commit()
        db.refresh(db_payment)
    return db_payment

# Update payment status
def update_payment_status(db: Session, payment_id: int, payment_status: str) -> Optional[Payment]:
    """결제 상태를 업데이트합니다."""
    db_payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if db_payment:
        db_payment.payment_status = payment_status
        db.commit()
        db.refresh(db_payment)
    return db_payment

# Delete a payment
def delete_payment(db: Session, payment_id: int) -> bool:
    """결제 삭제"""
    db_payment = get_payment(db, payment_id)
    if db_payment:
        db.delete(db_payment)
        db.commit()
        return True
    return False

# Get total payment amount by user id
def get_total_payment_amount_by_user(
    db: Session, 
    user_id: int
) -> Optional[float]:
    """사용자의 총 결제 금액 조회"""
    result = db.query(func.sum(Payment.amount)).filter(
        and_(
            Payment.user_id == user_id,
            Payment.status == "completed"
        )
    ).scalar()
    return float(result) if result else None

# Get total hearts purchased by user id
def get_total_hearts_purchased_by_user_id(db: Session, user_id: int, status: str = "completed") -> Optional[int]:
    """사용자가 구매한 총 하트 수를 조회합니다."""
    result = db.query(func.sum(Payment.hearts_purchased)).filter(
        and_(Payment.user_id == user_id, Payment.payment_status == status)
    ).scalar()
    return int(result) if result is not None else None

# Get payment count by user id
def get_payment_count_by_user(
    db: Session, 
    user_id: int
) -> int:
    """사용자의 결제 개수 조회"""
    return db.query(Payment).filter(
        Payment.user_id == user_id
    ).count()

# Get payment by transaction id
def get_payment_by_transaction_id(
    db: Session, 
    transaction_id: str
) -> Optional[Payment]:
    """거래 ID로 결제 조회"""
    return db.query(Payment).filter(
        Payment.transaction_id == transaction_id
    ).first()

# Get recent payments by user id
def get_recent_payments_by_user_id(db: Session, user_id: int, days: int = 30) -> List[Payment]:
    """사용자의 최근 결제 내역을 조회합니다."""
    from datetime import datetime, timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    return db.query(Payment).filter(
        and_(Payment.user_id == user_id, Payment.created_at >= cutoff_date)
    ).order_by(Payment.created_at.desc()).all()

# Get payments by type
def get_payments_by_type(
    db: Session, 
    payment_type: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """결제 타입별 조회"""
    return db.query(Payment).filter(
        Payment.payment_type == payment_type
    ).offset(skip).limit(limit).all()

# Get payments by method
def get_payments_by_method(
    db: Session, 
    payment_method: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """결제 방법별 조회"""
    return db.query(Payment).filter(
        Payment.payment_method == payment_method
    ).offset(skip).limit(limit).all()

# Get payments by amount range
def get_payments_by_amount_range(
    db: Session, 
    min_amount: float, 
    max_amount: float, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """금액 범위별 결제 조회"""
    return db.query(Payment).filter(
        and_(
            Payment.amount >= min_amount,
            Payment.amount <= max_amount
        )
    ).offset(skip).limit(limit).all()

# Get active payments
def get_active_payments(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """활성 결제 조회"""
    return db.query(Payment).filter(
        Payment.is_active == True
    ).offset(skip).limit(limit).all()

# Get completed payments by user
def get_completed_payments_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[Payment]:
    """사용자의 완료된 결제 조회"""
    return db.query(Payment).filter(
        and_(
            Payment.user_id == user_id,
            Payment.status == "completed"
        )
    ).offset(skip).limit(limit).all() 