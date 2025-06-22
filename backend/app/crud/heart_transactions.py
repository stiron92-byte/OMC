from sqlalchemy.orm import Session
from app.models.heart_transactions import HeartTransaction
from app.schemas.heart_transactions import HeartTransactionCreate, HeartTransactionUpdate
from typing import List, Optional
from datetime import datetime

def create_heart_transaction(db: Session, transaction: HeartTransactionCreate) -> HeartTransaction:
    db_transaction = HeartTransaction(**transaction.dict())
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

def get_heart_transaction(db: Session, transaction_id: int) -> Optional[HeartTransaction]:
    return db.query(HeartTransaction).filter(HeartTransaction.id == transaction_id).first()

def get_heart_transactions(db: Session, skip: int = 0, limit: int = 100) -> List[HeartTransaction]:
    return db.query(HeartTransaction).offset(skip).limit(limit).all()

def update_heart_transaction(db: Session, transaction_id: int, transaction_update: HeartTransactionUpdate) -> Optional[HeartTransaction]:
    db_transaction = db.query(HeartTransaction).filter(HeartTransaction.id == transaction_id).first()
    if not db_transaction:
        return None
    for field, value in transaction_update.dict(exclude_unset=True).items():
        setattr(db_transaction, field, value)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

def delete_heart_transaction(db: Session, transaction_id: int) -> bool:
    db_transaction = db.query(HeartTransaction).filter(HeartTransaction.id == transaction_id).first()
    if not db_transaction:
        return False
    db.delete(db_transaction)
    db.commit()
    return True

def get_heart_transactions_by_user(db: Session, user_id: int) -> List[HeartTransaction]:
    return db.query(HeartTransaction).filter(HeartTransaction.user_id == user_id).all() 