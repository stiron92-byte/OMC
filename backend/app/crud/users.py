from sqlalchemy.orm import Session
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_ideal_preferences import UserIdealPreferences
from typing import Optional, List
import random
import string
from datetime import datetime
from passlib.context import CryptContext
import re
from app.crud.user_heart_wallet import create_user_heart_wallet
from app.models.user_heart_wallet import UserHeartWallet

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def validate_password(password: str) -> bool:
    # 최소 8자, 대문자, 소문자, 숫자, 특수문자 각각 1개 이상
    if (len(password) < 8 or
        not re.search(r"[A-Z]", password) or
        not re.search(r"[a-z]", password) or
        not re.search(r"[0-9]", password) or
        not re.search(r"[^A-Za-z0-9]", password)):
        return False
    return True

def generate_user_code(db: Session) -> str:
    """U + 년도 끝 2자리 + 5자리 숫자 증가 방식으로 user_code 생성"""
    current_year = datetime.utcnow().year
    year_suffix = str(current_year)[-2:]  # 년도 끝 2자리
    
    # 현재 년도의 가장 큰 user_code 조회
    pattern = f"U{year_suffix}%"
    max_user_code = db.query(Users.user_code).filter(
        Users.user_code.like(pattern)
    ).order_by(Users.user_code.desc()).first()
    
    if max_user_code:
        # 기존 번호가 있으면 +1
        last_number = int(max_user_code[0][-5:])  # 마지막 5자리 숫자
        next_number = last_number + 1
    else:
        # 기존 번호가 없으면 1부터 시작
        next_number = 1
    
    # 5자리 숫자로 포맷팅 (예: 00001, 00002, ...)
    formatted_number = f"{next_number:05d}"
    
    return f"U{year_suffix}{formatted_number}"

def create_user_signup(db: Session, signup_data) -> dict:
    """사용자 회원가입 - users, user_profiles, user_ideal_preferences 테이블에 동시 삽입"""
    try:
        user_code = generate_user_code(db)
        # 비밀번호 정책 검사
        password = signup_data.users.password
        # if not validate_password(password):
        #     raise ValueError("비밀번호는 8자 이상, 대/소문자, 숫자, 특수문자를 모두 포함해야 합니다.")
        hashed_password = pwd_context.hash(password)
        user = Users(
            user_code=user_code,
            user_id=signup_data.users.user_id,
            password=hashed_password,
            name=signup_data.users.name,
            nickname=signup_data.users.nickname,
            phone_number=signup_data.users.phone_number,
            gender=signup_data.users.gender,
            birthdate=signup_data.users.birthdate
            # role은 기본값 'user'로 설정됨
            # is_dormant는 기본값 False로 설정됨
            # random_call_consent는 기본값 False로 설정됨
            # created_at은 기본값 CURRENT_TIMESTAMP로 설정됨
        )
        db.add(user)
        db.flush()
        
        # user_profiles 테이블 삽입 (DDL에 맞춰 올바른 필드 사용)
        profile = UserProfiles(
            user_code=user_code,
            height=signup_data.user_profiles.height,
            weight=signup_data.user_profiles.weight,
            financial_status=signup_data.user_profiles.financial_status,
            religion=signup_data.user_profiles.religion,
            drinking=signup_data.user_profiles.drinking,
            smoking=signup_data.user_profiles.smoking,
            marital_status=signup_data.user_profiles.marital_status,
            id_photo_url=signup_data.user_profiles.id_photo_url,
            profile_photo_url=signup_data.user_profiles.profile_photo_url,
            photo_match_result=signup_data.user_profiles.photo_match_result,
            children=signup_data.user_profiles.children,
            education=signup_data.user_profiles.education,
            income=signup_data.user_profiles.income,
            location=signup_data.user_profiles.location,
            job=signup_data.user_profiles.job,
            hobby=signup_data.user_profiles.hobby
        )
        db.add(profile)
        
        # user_ideal_preferences 테이블 삽입 (새로운 스키마에 맞춤)
        for preference_item in signup_data.user_ideal_preferences.preferences:
            preference = UserIdealPreferences(
                user_code=user_code,
                priority_order=preference_item.priority_order,
                field_code=preference_item.field_code,
                desired_code=preference_item.desired_code,
                desired_value=preference_item.desired_value
            )
            db.add(preference)
        
        # user_heart_wallet 테이블 자동 생성
        wallet = UserHeartWallet(
            user_code=user_code,
            heart_balance=1,
            updated_at=datetime.utcnow()
        )
        db.add(wallet)
        
        db.commit()
        
        # UserSignUpResponse 스키마에 맞춰 반환
        return {
            "user_code": user_code,
            "name": signup_data.users.name,
            "nickname": signup_data.users.nickname,
            "phone_number": signup_data.users.phone_number,
            "gender": signup_data.users.gender,
            "birthdate": signup_data.users.birthdate,
            "created_at": user.created_at
        }
        
    except Exception as e:
        db.rollback()
        raise e

def check_nickname_exists(db: Session, nickname: str) -> bool:
    user = db.query(Users).filter(Users.nickname == nickname).first()
    return user is not None

def get_user(db: Session, user_id: int) -> Optional[Users]:
    return db.query(Users).filter(Users.user_id == user_id).first()

def get_user_by_code(db: Session, user_code: str) -> Optional[Users]:
    return db.query(Users).filter(Users.user_code == user_code).first()

def get_user_with_profile_and_preferences(db: Session, user_code: str) -> Optional[Users]:
    """사용자 정보와 함께 프로필, 이상형 선호도 정보를 조회"""
    return db.query(Users).filter(Users.user_code == user_code).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[Users]:
    return db.query(Users).offset(skip).limit(limit).all()

def delete_user(db: Session, user_id: int) -> bool:
    user = db.query(Users).filter(Users.user_id == user_id).first()
    if user:
        db.delete(user)
        db.commit()
        return True
    return False 

def check_user_id_exists(db: Session, user_id: str) -> bool:
    """아이디 중복 체크 - 이미 존재하는 아이디인지 확인"""
    user = db.query(Users).filter(Users.user_id == user_id).first()
    return user is not None

def get_user_by_user_id(db: Session, user_id: str) -> Optional[Users]:
    """문자열 user_id로 사용자 조회"""
    return db.query(Users).filter(Users.user_id == user_id).first() 

def update_random_call_consent(db: Session, user_code: str, consent: bool) -> bool:
    """사용자의 랜덤전화 동의 상태를 업데이트"""
    user = db.query(Users).filter(Users.user_code == user_code).first()
    if not user:
        return False
    user.random_call_consent = consent
    db.commit()
    return True 