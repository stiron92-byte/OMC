from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.heart_transactions import HeartTransactionCreate, HeartTransaction, HeartTransactionUpdate
from app.crud.heart_transactions import create_heart_transaction, get_heart_transactions, get_heart_transaction, update_heart_transaction, delete_heart_transaction, get_heart_transactions_by_user
from app.database import get_db

router = APIRouter(prefix="/heart_transactions", tags=["heart_transactions"])

@router.post("/", response_model=HeartTransaction)
def create_transaction(transaction: HeartTransactionCreate, db: Session = Depends(get_db)):
    return create_heart_transaction(db, transaction)

@router.get("/", response_model=List[HeartTransaction])
def read_transactions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_heart_transactions(db, skip=skip, limit=limit)

@router.get("/{transaction_id}", response_model=HeartTransaction)
def read_transaction(transaction_id: int, db: Session = Depends(get_db)):
    transaction = get_heart_transaction(db, transaction_id)
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return transaction

@router.put("/{transaction_id}", response_model=HeartTransaction)
def update_transaction(transaction_id: int, transaction: HeartTransactionUpdate, db: Session = Depends(get_db)):
    updated_transaction = update_heart_transaction(db, transaction_id, transaction)
    if not updated_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return updated_transaction

@router.delete("/{transaction_id}", response_model=dict)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    success = delete_heart_transaction(db, transaction_id)
    if not success:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"message": "Transaction deleted successfully"}

@router.get("/user/{user_id}", response_model=List[HeartTransaction])
def read_transactions_by_user(user_id: int, db: Session = Depends(get_db)):
    return get_heart_transactions_by_user(db, user_id) 