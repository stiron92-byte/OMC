from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.user_heart_wallet import (
    UserHeartWallet, 
    UserHeartWalletCreate, 
    UserHeartWalletUpdate
)
from app.crud import user_heart_wallet as crud

router = APIRouter(prefix="/user-heart-wallets", tags=["user-heart-wallets"])


@router.post("/", response_model=UserHeartWallet, summary="사용자 하트 지갑 생성")
def create_user_heart_wallet(
    user_heart_wallet: UserHeartWalletCreate,
    db: Session = Depends(get_db)
):
    """새로운 사용자 하트 지갑을 생성합니다."""
    return crud.create_user_heart_wallet(db=db, user_heart_wallet=user_heart_wallet)


@router.get("/{wallet_id}", response_model=UserHeartWallet, summary="사용자 하트 지갑 조회")
def read_user_heart_wallet(wallet_id: int, db: Session = Depends(get_db)):
    """ID로 사용자 하트 지갑을 조회합니다."""
    db_user_heart_wallet = crud.get_user_heart_wallet(db, wallet_id=wallet_id)
    if db_user_heart_wallet is None:
        raise HTTPException(status_code=404, detail="사용자 하트 지갑을 찾을 수 없습니다")
    return db_user_heart_wallet


@router.get("/", response_model=List[UserHeartWallet], summary="사용자 하트 지갑 목록 조회")
def read_user_heart_wallets(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 사용자 하트 지갑을 조회합니다."""
    user_heart_wallets = crud.get_all_user_heart_wallets(db, skip=skip, limit=limit)
    return user_heart_wallets


@router.get("/user/{user_code}", response_model=UserHeartWallet, summary="사용자의 하트 지갑 조회")
def read_user_heart_wallet_by_user(user_code: str, db: Session = Depends(get_db)):
    """특정 사용자의 하트 지갑을 조회합니다."""
    db_user_heart_wallet = crud.get_user_heart_wallet_by_user(db, user_code=user_code)
    if db_user_heart_wallet is None:
        raise HTTPException(status_code=404, detail="사용자 하트 지갑을 찾을 수 없습니다")
    return db_user_heart_wallet


@router.get("/active/", response_model=List[UserHeartWallet], summary="활성 하트 지갑 조회")
def read_active_user_heart_wallets(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """활성 사용자 하트 지갑을 조회합니다."""
    user_heart_wallets = crud.get_active_user_heart_wallets(db, skip=skip, limit=limit)
    return user_heart_wallets


@router.get("/balance-range/", response_model=List[UserHeartWallet], summary="잔액 범위별 하트 지갑 조회")
def read_heart_wallets_by_balance_range(
    min_balance: int = Query(..., ge=0, description="최소 잔액"),
    max_balance: int = Query(..., ge=0, description="최대 잔액"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 잔액 범위의 하트 지갑을 조회합니다."""
    user_heart_wallets = crud.get_heart_wallets_by_balance_range(
        db, min_balance=min_balance, max_balance=max_balance, skip=skip, limit=limit
    )
    return user_heart_wallets


@router.get("/top-earners/", response_model=List[UserHeartWallet], summary="하트 획득 상위 사용자 조회")
def read_top_heart_earners(
    limit: int = Query(10, ge=1, le=100, description="조회할 상위 사용자 수"),
    db: Session = Depends(get_db)
):
    """하트 획득 상위 사용자를 조회합니다."""
    user_heart_wallets = crud.get_top_heart_earners(db, limit=limit)
    return user_heart_wallets


@router.put("/{wallet_id}", response_model=UserHeartWallet, summary="사용자 하트 지갑 업데이트")
def update_user_heart_wallet(
    wallet_id: int,
    user_heart_wallet_update: UserHeartWalletUpdate,
    db: Session = Depends(get_db)
):
    """사용자 하트 지갑을 업데이트합니다."""
    db_user_heart_wallet = crud.update_user_heart_wallet(
        db, wallet_id=wallet_id, user_heart_wallet_update=user_heart_wallet_update
    )
    if db_user_heart_wallet is None:
        raise HTTPException(status_code=404, detail="사용자 하트 지갑을 찾을 수 없습니다")
    return db_user_heart_wallet


@router.put("/user/{user_code}/add-hearts", response_model=UserHeartWallet, summary="하트 추가")
def add_hearts_to_wallet(
    user_code: str,
    amount: int = Query(..., gt=0, description="추가할 하트 수"),
    db: Session = Depends(get_db)
):
    """사용자 하트 지갑에 하트를 추가합니다."""
    db_user_heart_wallet = crud.update_heart_balance(
        db, user_code=user_code, amount=amount, is_earned=True
    )
    if db_user_heart_wallet is None:
        raise HTTPException(status_code=404, detail="사용자 하트 지갑을 찾을 수 없습니다")
    return db_user_heart_wallet


@router.put("/user/{user_code}/spend-hearts", response_model=UserHeartWallet, summary="하트 사용")
def spend_hearts_from_wallet(
    user_code: str,
    amount: int = Query(..., gt=0, description="사용할 하트 수"),
    db: Session = Depends(get_db)
):
    """사용자 하트 지갑에서 하트를 사용합니다."""
    db_user_heart_wallet = crud.get_user_heart_wallet_by_user(db, user_code=user_code)
    if db_user_heart_wallet is None:
        raise HTTPException(status_code=404, detail="사용자 하트 지갑을 찾을 수 없습니다")
    
    if db_user_heart_wallet.heart_balance < amount:
        raise HTTPException(status_code=400, detail="잔액이 부족합니다")
    
    db_user_heart_wallet = crud.update_heart_balance(
        db, user_code=user_code, amount=amount, is_earned=False
    )
    return db_user_heart_wallet


@router.delete("/{wallet_id}", summary="사용자 하트 지갑 삭제")
def delete_user_heart_wallet(wallet_id: int, db: Session = Depends(get_db)):
    """사용자 하트 지갑을 삭제합니다."""
    success = crud.delete_user_heart_wallet(db, wallet_id=wallet_id)
    if not success:
        raise HTTPException(status_code=404, detail="사용자 하트 지갑을 찾을 수 없습니다")
    return {"message": "사용자 하트 지갑이 성공적으로 삭제되었습니다"} 