from datetime import datetime
from sqlalchemy.orm import Session
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_heart_wallet import UserHeartWallet
from app.models.user_reviews import UserReview
from app.services.auth_service import get_password_hash
from app.models.master_tables import JobCategories, LocationTypes
from app.models.heart_transactions import HeartTransaction
from app.crud.users import validate_password
from app.models.user_likes import UserLikes


def get_age_from_birthdate(birthdate) -> int:
    "년도 > 나이"
    if isinstance(birthdate, str):
        birth_year = int(birthdate[:4])
    else:
        birth_year = birthdate.year
    today = datetime.today()
    age = today.year - birth_year + 1  # 한국식 나이
    return age

def get_job_display_name_by_code(db: Session, job_code: str) -> str:
    "직업코드 > 직업명"
    job = db.query(JobCategories).filter(JobCategories.job_code == job_code).first()
    return job.display_name if job else job_code

def get_location_display_name_by_code(db: Session, location_code: str) -> str:
    "지역코드 > 지역명"
    location = db.query(LocationTypes).filter(LocationTypes.location_code == location_code).first()
    return location.display_name if location else location_code

def get_mypage_info(db: Session, user_code: str):
    "마이페이지 상단 정보 조회"
    user = db.query(Users).filter(Users.user_code == user_code).first()
    if not user:
        return None
    profile = db.query(UserProfiles).filter(UserProfiles.user_code == user_code).first()
    heart_wallet = db.query(UserHeartWallet).filter(UserHeartWallet.user_code == user_code).first()
    if not profile or not heart_wallet:
        return None
    
    # like_count 계산 (user_likes 테이블에서 to_user_code가 현재 user_code와 일치하는 개수)
    like_count = db.query(UserLikes).filter(
        UserLikes.to_user_code == user_code
    ).count() or 0
    
    age = get_age_from_birthdate(user.birthdate)
    return {
        "name": user.name,
        "age": age,
        "job": get_job_display_name_by_code(db, profile.job),
        "profile_photo_url": profile.profile_photo_url,
        "location": get_location_display_name_by_code(db, profile.location),
        "heart_balance": heart_wallet.heart_balance,
        "like_count": like_count,
    }


def update_mypage_info(db, user_code: str, update_data: dict):
    "마이페이지 내정보 수정"
    user = db.query(Users).filter(Users.user_code == user_code).first()
    if not user:
        return None
    if update_data.get("name") is not None:
        user.name = update_data["name"]
    if update_data.get("nickname") is not None:
        user.nickname = update_data["nickname"]
    if update_data.get("password") is not None:
        password = update_data["password"]
        # 비밀번호 유효성 검사
        if not validate_password(password):
            raise ValueError("비밀번호는 8자리 이상, 대/소문자, 숫자, 특수문자를 모두 포함해야 합니다.")
        user.password = get_password_hash(password)
    if update_data.get("phone_number") is not None:
        user.phone_number = update_data["phone_number"]
    if update_data.get("birthdate") is not None:
        user.birthdate = update_data["birthdate"]
    db.commit()
    db.refresh(user)
    return user


def update_user_profile(db: Session, user_code: str, update_data: dict):
    "마이페이지 내 프로필 수정"
    profile = db.query(UserProfiles).filter(UserProfiles.user_code == user_code).first()
    if not profile:
        return None
    for key, value in update_data.items():
        if hasattr(profile, key) and value is not None:
            setattr(profile, key, value)
    db.commit()
    db.refresh(profile)
    return profile

def get_heart_history(db: Session, user_code: str):
    "하트 내역 조회"
    transactions = db.query(HeartTransaction).filter(
        HeartTransaction.user_code == user_code
    ).order_by(HeartTransaction.created_at.desc()).all()
    
    # 하트 잔액 조회
    wallet = db.query(UserHeartWallet).filter(UserHeartWallet.user_code == user_code).first()
    heart_balance = wallet.heart_balance if wallet else 0

    # 트랜잭션 변환
    transaction_list = [
        {
            "amount": t.amount,
            "transaction_type": t.transaction_type,
            "description": t.description,
            "date": t.created_at
        }
        for t in transactions
    ]
    return {
        "heart_balance": heart_balance,
        "transactions": transaction_list
    }