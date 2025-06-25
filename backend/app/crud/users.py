from sqlalchemy.orm import Session
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_ideal_preferences import UserIdealPreferences
from typing import Optional, List
import random
import string
from datetime import datetime

def generate_user_code(db: Session) -> str:
    """U + 년도 끝 2자리 + 5자리 숫자 증가 방식으로 user_code 생성"""
    current_year = datetime.now().year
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
        # 새로운 user_code 생성
        user_code = generate_user_code(db)
        
        # users 테이블 삽입 (DDL에 맞춰 올바른 필드 사용)
        user = Users(
            user_code=user_code,
            user_id=signup_data.users.user_id,
            name=signup_data.users.name,
            phone_number=signup_data.users.phone_number,
            gender=signup_data.users.gender,
            birthdate=signup_data.users.birthdate
            # role은 기본값 'user'로 설정됨
            # created_at은 기본값 CURRENT_TIMESTAMP로 설정됨
        )
        db.add(user)
        db.flush()  # user_code 생성
        
        # user_profiles 테이블 삽입 (DDL에 맞춰 올바른 필드 사용)
        profile = UserProfiles(
            user_code=user_code,
            height=signup_data.user_profiles.height,
            weight=signup_data.user_profiles.weight,
            family_status=signup_data.user_profiles.family_status,
            has_children=signup_data.user_profiles.has_children,
            financial_status=signup_data.user_profiles.financial_status,
            religion=signup_data.user_profiles.religion,
            drinking=signup_data.user_profiles.drinking,
            smoking=signup_data.user_profiles.smoking,
            marital_status=signup_data.user_profiles.marital_status,
            children=signup_data.user_profiles.children,
            education=signup_data.user_profiles.education,
            income=signup_data.user_profiles.income,
            id_photo_url=signup_data.user_profiles.id_photo_url,
            profile_photo_url=signup_data.user_profiles.profile_photo_url,
            photo_match_result=signup_data.user_profiles.photo_match_result
            # photo_match_result는 기본값 '미확인'으로 설정됨
        )
        db.add(profile)
        
        # user_ideal_preferences 테이블 삽입 (UserIdealPreferencesSignUpCreate 스키마에 맞춤)
        preferences = UserIdealPreferences(
            user_code=user_code,
            priority_1=signup_data.user_ideal_preferences.priority_1,
            priority_1_value=signup_data.user_ideal_preferences.priority_1_value,
            priority_2=signup_data.user_ideal_preferences.priority_2,
            priority_2_value=signup_data.user_ideal_preferences.priority_2_value
        )
        db.add(preferences)
        
        db.commit()
        
        # UserSignUpResponse 스키마에 맞춰 반환
        return {
            "user_code": user_code,
            "name": signup_data.users.name,
            "phone_number": signup_data.users.phone_number,
            "gender": signup_data.users.gender,
            "birthdate": signup_data.users.birthdate,
            "created_at": user.created_at
        }
        
    except Exception as e:
        db.rollback()
        raise e

def get_user(db: Session, user_id: int) -> Optional[Users]:
    return db.query(Users).filter(Users.user_id == user_id).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[Users]:
    return db.query(Users).offset(skip).limit(limit).all()

def delete_user(db: Session, user_id: int) -> bool:
    user = db.query(Users).filter(Users.user_id == user_id).first()
    if user:
        db.delete(user)
        db.commit()
        return True
    return False 