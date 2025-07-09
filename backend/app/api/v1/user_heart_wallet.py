from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_heart_wallet import UserHeartWalletCreate, UserHeartWallet, UserHeartWalletUpdate
from app.crud.user_heart_wallet import create_user_heart_wallet, get_all_user_heart_wallets, get_user_heart_wallet, update_user_heart_wallet, delete_user_heart_wallet, get_user_heart_wallet_by_user, update_heart_balance
from app.database import get_db

router = APIRouter(prefix="/user_heart_wallet", tags=["user_heart_wallet"])

@router.post("/", response_model=UserHeartWallet)
def create_wallet(wallet: UserHeartWalletCreate, db: Session = Depends(get_db)):
    return create_user_heart_wallet(db, wallet)

@router.get("/", response_model=List[UserHeartWallet])
def read_wallets(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_all_user_heart_wallets(db, skip=skip, limit=limit)

@router.get("/{wallet_id}", response_model=UserHeartWallet)
def read_wallet(wallet_id: int, db: Session = Depends(get_db)):
    wallet = get_user_heart_wallet(db, wallet_id)
    if not wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return wallet

@router.put("/{wallet_id}", response_model=UserHeartWallet)
def update_wallet(wallet_id: int, wallet: UserHeartWalletUpdate, db: Session = Depends(get_db)):
    updated_wallet = update_user_heart_wallet(db, wallet_id, wallet)
    if not updated_wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return updated_wallet

@router.delete("/{wallet_id}", response_model=dict)
def delete_wallet(wallet_id: int, db: Session = Depends(get_db)):
    success = delete_user_heart_wallet(db, wallet_id)
    if not success:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return {"message": "Wallet deleted successfully"}

@router.get("/user/{user_code}", response_model=UserHeartWallet)
def read_wallet_by_user(user_code: str, db: Session = Depends(get_db)):
    wallet = get_user_heart_wallet_by_user(db, user_code)
    if not wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return wallet

@router.put("/{wallet_id}/balance", response_model=UserHeartWallet)
def update_balance(wallet_id: int, amount: int, db: Session = Depends(get_db)):
    updated_wallet = update_heart_balance(db, wallet_id, amount)
    if not updated_wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return updated_wallet 