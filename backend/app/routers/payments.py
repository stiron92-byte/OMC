from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import payments as crud
from ..schemas.payments import (
    Payment, 
    PaymentCreate, 
    PaymentUpdate,
    PaymentStatus,
    PaymentMethod,
    PaymentType
)

router = APIRouter(
    prefix="/payments",
    tags=["payments"]
)


@router.post("/", response_model=Payment, status_code=status.HTTP_201_CREATED, summary="결제 생성")
def create_payment(
    payment: PaymentCreate,
    db: Session = Depends(get_db)
):
    """새로운 결제를 생성합니다."""
    # 결제 금액 검증
    if payment.amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment amount must be positive"
        )
    
    # 하트 구매 수량 검증
    if payment.hearts_purchased is not None and payment.hearts_purchased <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hearts purchased must be positive"
        )
    
    return crud.create_payment(db=db, payment=payment)


@router.get("/{payment_id}", response_model=Payment, summary="결제 조회")
def get_payment(payment_id: int, db: Session = Depends(get_db)):
    """ID로 결제를 조회합니다."""
    db_payment = crud.get_payment(db, payment_id=payment_id)
    if db_payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    return db_payment


@router.get("/", response_model=List[Payment], summary="결제 목록 조회")
def get_payments(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 결제를 조회합니다."""
    payments = crud.get_payments(db, skip=skip, limit=limit)
    return payments


@router.get("/user/{user_id}", response_model=List[Payment], summary="사용자의 결제 조회")
def get_payments_by_user_id(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 결제 목록을 조회합니다."""
    payments = crud.get_payments_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return payments


@router.get("/status/{payment_status}", response_model=List[Payment], summary="결제 상태별 조회")
def get_payments_by_status(
    payment_status: str,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """결제 상태별로 결제 목록을 조회합니다."""
    payments = crud.get_payments_by_status(db, payment_status=payment_status, skip=skip, limit=limit)
    return payments


@router.get("/user/{user_id}/status/{payment_status}", response_model=List[Payment])
def get_payments_by_user_and_status(
    user_id: int,
    payment_status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자의 특정 상태 결제 목록을 조회합니다."""
    payments = crud.get_payments_by_user_and_status(db, user_id=user_id, payment_status=payment_status, skip=skip, limit=limit)
    return payments


@router.get("/type/{payment_type}", response_model=List[Payment], summary="결제 타입별 조회")
def get_payments_by_type(
    payment_type: PaymentType,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 타입의 결제를 조회합니다."""
    payments = crud.get_payments_by_type(
        db, payment_type=payment_type, skip=skip, limit=limit
    )
    return payments


@router.get("/method/{payment_method}", response_model=List[Payment], summary="결제 방법별 조회")
def get_payments_by_method(
    payment_method: PaymentMethod,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 방법의 결제를 조회합니다."""
    payments = crud.get_payments_by_method(
        db, payment_method=payment_method, skip=skip, limit=limit
    )
    return payments


@router.get("/amount-range/", response_model=List[Payment], summary="금액 범위별 결제 조회")
def get_payments_by_amount_range(
    min_amount: float = Query(..., gt=0, description="최소 금액"),
    max_amount: float = Query(..., gt=0, description="최대 금액"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 금액 범위의 결제를 조회합니다."""
    payments = crud.get_payments_by_amount_range(
        db, min_amount=min_amount, max_amount=max_amount, skip=skip, limit=limit
    )
    return payments


@router.get("/user/{user_id}/completed", response_model=List[Payment], summary="사용자의 완료된 결제 조회")
def get_completed_payments_by_user(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 완료된 결제를 조회합니다."""
    payments = crud.get_completed_payments_by_user(
        db, user_id=user_id, skip=skip, limit=limit
    )
    return payments


@router.get("/active/", response_model=List[Payment], summary="활성 결제 조회")
def get_active_payments(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """활성 결제를 조회합니다."""
    payments = crud.get_active_payments(db, skip=skip, limit=limit)
    return payments


@router.get("/user/{user_id}/total-amount", summary="사용자 총 결제 금액 조회")
def get_total_payment_amount_by_user_id(
    user_id: int,
    status: str = Query("completed", description="결제 상태"),
    db: Session = Depends(get_db)
):
    """사용자의 총 결제 금액을 조회합니다."""
    total_amount = crud.get_total_payment_amount_by_user_id(db, user_id=user_id, status=status)
    return {"user_id": user_id, "total_amount": total_amount, "status": status}


@router.get("/user/{user_id}/total-hearts")
def get_total_hearts_purchased_by_user_id(
    user_id: int,
    status: str = Query("completed", description="결제 상태"),
    db: Session = Depends(get_db)
):
    """사용자가 구매한 총 하트 수를 조회합니다."""
    total_hearts = crud.get_total_hearts_purchased_by_user_id(db, user_id=user_id, status=status)
    return {"user_id": user_id, "total_hearts": total_hearts, "status": status}


@router.get("/user/{user_id}/payment-count", summary="사용자 결제 개수 조회")
def get_payment_count_by_user_id(
    user_id: int,
    status: str = Query(None, description="결제 상태 (선택사항)"),
    db: Session = Depends(get_db)
):
    """사용자의 결제 개수를 조회합니다."""
    count = crud.get_payment_count_by_user_id(db, user_id=user_id, status=status)
    return {"user_id": user_id, "payment_count": count, "status": status}


@router.get("/transaction/{transaction_id}", response_model=Payment)
def get_payment_by_transaction_id(transaction_id: str, db: Session = Depends(get_db)):
    """트랜잭션 ID로 결제를 조회합니다."""
    db_payment = crud.get_payment_by_transaction_id(db, transaction_id=transaction_id)
    if db_payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    return db_payment


@router.get("/user/{user_id}/recent")
def get_recent_payments_by_user_id(
    user_id: int,
    days: int = Query(30, description="조회할 일수"),
    db: Session = Depends(get_db)
):
    """사용자의 최근 결제 내역을 조회합니다."""
    payments = crud.get_recent_payments_by_user_id(db, user_id=user_id, days=days)
    return {"user_id": user_id, "days": days, "payments": payments}


@router.get("/user/{user_id}/stats")
def get_user_payment_stats(
    user_id: int,
    db: Session = Depends(get_db)
):
    """사용자의 결제 통계를 조회합니다."""
    total_amount = crud.get_total_payment_amount_by_user_id(db, user_id=user_id, status="completed")
    total_hearts = crud.get_total_hearts_purchased_by_user_id(db, user_id=user_id, status="completed")
    total_count = crud.get_payment_count_by_user_id(db, user_id=user_id, status="completed")
    pending_count = crud.get_payment_count_by_user_id(db, user_id=user_id, status="pending")
    
    return {
        "user_id": user_id,
        "total_amount": total_amount,
        "total_hearts": total_hearts,
        "completed_payments": total_count,
        "pending_payments": pending_count
    } 