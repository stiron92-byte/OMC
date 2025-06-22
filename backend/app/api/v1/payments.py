from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.payments import PaymentCreate, Payment
from app.crud.payments import create_payment, get_payment, get_payments_by_user, delete_payment
from app.database import get_db

router = APIRouter()

@router.post("/", response_model=Payment)
def create_payment_endpoint(payment: PaymentCreate, db: Session = Depends(get_db)):
    return create_payment(db, payment)

@router.get("/{payment_id}", response_model=Payment)
def read_payment(payment_id: int, db: Session = Depends(get_db)):
    payment = get_payment(db, payment_id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment

@router.get("/user/{user_id}", response_model=List[Payment])
def read_payments_by_user(user_id: int, db: Session = Depends(get_db)):
    return get_payments_by_user(db, user_id)

@router.delete("/{payment_id}", response_model=Payment)
def delete_payment_endpoint(payment_id: int, db: Session = Depends(get_db)):
    payment = delete_payment(db, payment_id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment 