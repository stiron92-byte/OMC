from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from app.models.user_heart_wallet import UserHeartWallet
from app.schemas.user_heart_wallet import UserHeartWalletCreate, UserHeartWalletUpdate


def create_user_heart_wallet(db: Session, user_heart_wallet: UserHeartWalletCreate) -> UserHeartWallet:
    """사용자 하트 지갑 생성"""
    db_user_heart_wallet = UserHeartWallet(**user_heart_wallet.model_dump())
    db.add(db_user_heart_wallet)
    db.commit()
    db.refresh(db_user_heart_wallet)
    return db_user_heart_wallet


def get_user_heart_wallet(db: Session, wallet_id: int) -> Optional[UserHeartWallet]:
    """ID로 사용자 하트 지갑 조회"""
    return db.query(UserHeartWallet).filter(UserHeartWallet.id == wallet_id).first()


def get_user_heart_wallet_by_user(db: Session, user_id: int) -> Optional[UserHeartWallet]:
    """사용자 ID로 하트 지갑 조회"""
    return db.query(UserHeartWallet).filter(UserHeartWallet.user_id == user_id).first()


def get_all_user_heart_wallets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserHeartWallet]:
    """모든 사용자 하트 지갑 조회"""
    return db.query(UserHeartWallet).offset(skip).limit(limit).all()


def update_user_heart_wallet(
    db: Session, 
    wallet_id: int, 
    user_heart_wallet_update: UserHeartWalletUpdate
) -> Optional[UserHeartWallet]:
    """사용자 하트 지갑 업데이트"""
    db_user_heart_wallet = get_user_heart_wallet(db, wallet_id)
    if db_user_heart_wallet:
        update_data = user_heart_wallet_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user_heart_wallet, field, value)
        db.commit()
        db.refresh(db_user_heart_wallet)
    return db_user_heart_wallet


def delete_user_heart_wallet(db: Session, wallet_id: int) -> bool:
    """사용자 하트 지갑 삭제"""
    db_user_heart_wallet = get_user_heart_wallet(db, wallet_id)
    if db_user_heart_wallet:
        db.delete(db_user_heart_wallet)
        db.commit()
        return True
    return False


def get_active_user_heart_wallets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserHeartWallet]:
    """활성 사용자 하트 지갑 조회"""
    return db.query(UserHeartWallet).filter(
        UserHeartWallet.is_active == True
    ).offset(skip).limit(limit).all()


def update_heart_balance(
    db: Session, 
    user_id: int, 
    amount: int, 
    is_earned: bool = True
) -> Optional[UserHeartWallet]:
    """하트 잔액 업데이트 (획득 또는 사용)"""
    db_user_heart_wallet = get_user_heart_wallet_by_user(db, user_id)
    if db_user_heart_wallet:
        if is_earned:
            db_user_heart_wallet.heart_balance += amount
            db_user_heart_wallet.total_earned += amount
        else:
            db_user_heart_wallet.heart_balance -= amount
            db_user_heart_wallet.total_spent += amount
        db.commit()
        db.refresh(db_user_heart_wallet)
    return db_user_heart_wallet


def get_heart_wallets_by_balance_range(
    db: Session, 
    min_balance: int, 
    max_balance: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[UserHeartWallet]:
    """잔액 범위별 하트 지갑 조회"""
    return db.query(UserHeartWallet).filter(
        and_(
            UserHeartWallet.heart_balance >= min_balance,
            UserHeartWallet.heart_balance <= max_balance
        )
    ).offset(skip).limit(limit).all()


def get_top_heart_earners(
    db: Session, 
    limit: int = 10
) -> List[UserHeartWallet]:
    """하트 획득 상위 사용자 조회"""
    return db.query(UserHeartWallet).order_by(
        UserHeartWallet.total_earned.desc()
    ).limit(limit).all() 