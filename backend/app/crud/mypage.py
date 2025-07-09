from datetime import datetime
from sqlalchemy.orm import Session
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_heart_wallet import UserHeartWallet
from app.services.auth_service import get_password_hash
from app.models.master_tables import JobCategories, LocationTypes


def get_age_from_birthdate(birthdate) -> int:
    if isinstance(birthdate, str):
        birth_year = int(birthdate[:4])
    else:
        birth_year = birthdate.year
    today = datetime.today()
    age = today.year - birth_year + 1  # 한국식 나이
    return age

def get_job_display_name_by_code(db: Session, job_code: str) -> str:
    job = db.query(JobCategories).filter(JobCategories.job_code == job_code).first()
    return job.display_name if job else job_code

def get_location_display_name_by_code(db: Session, location_code: str) -> str:
    location = db.query(LocationTypes).filter(LocationTypes.location_code == location_code).first()
    return location.display_name if location else location_code

def get_mypage_info(db: Session, user_id: str):
    user = db.query(Users).filter(Users.user_id == user_id).first()
    if not user:
        return None
    profile = db.query(UserProfiles).filter(UserProfiles.user_code == user.user_code).first()
    heart_wallet = db.query(UserHeartWallet).filter(UserHeartWallet.user_code == user.user_code).first()
    if not profile or not heart_wallet:
        return None
    age = get_age_from_birthdate(user.birthdate)
    return {
        "name": user.name,
        "age": age,
        "job": get_job_display_name_by_code(db, profile.job),
        "profile_photo_url": profile.profile_photo_url,
        "location": get_location_display_name_by_code(db, profile.location),
        "heart_balance": heart_wallet.heart_balance,
    }


def update_mypage_info(db, user_id: str, update_data: dict):
    "마이페이지 내정도 수정"
    user = db.query(Users).filter(Users.user_id == user_id).first()
    if not user:
        return None
    if update_data.get("name") is not None:
        user.name = update_data["name"]
    if update_data.get("password") is not None:
        user.password = get_password_hash(update_data["password"])
    if update_data.get("phone_number") is not None:
        user.phone_number = update_data["phone_number"]
    if update_data.get("birthdate") is not None:
        user.birthdate = update_data["birthdate"]
    db.commit()
    db.refresh(user)
    return user