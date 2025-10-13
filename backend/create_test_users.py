#!/usr/bin/env python3
"""
테스트용 사용자 생성 및 랜덤 통화 동의 설정
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.crud.users import update_random_call_consent
from datetime import date

def create_test_users():
    """테스트용 사용자 생성"""
    db = SessionLocal()
    
    try:
        # 기존 테스트 사용자 삭제
        db.query(Users).filter(Users.user_code.like("TEST_%")).delete()
        db.commit()
        
        # 테스트 사용자 1 (남자)
        test_user1 = Users(
            user_code="TEST001",
            role="user",
            user_id="test_man",
            password="hashed_password_1",
            name="테스트남자",
            nickname="테스트남",
            phone_number="010-1111-1111",
            gender="male",
            birthdate=date(1995, 1, 1),
            is_dormant=False,
            random_call_consent=True  # 랜덤 통화 동의
        )
        
        # 테스트 사용자 2 (여자)
        test_user2 = Users(
            user_code="TEST002", 
            role="user",
            user_id="test_woman",
            password="hashed_password_2",
            name="테스트여자",
            nickname="테스트여",
            phone_number="010-2222-2222",
            gender="female",
            birthdate=date(1998, 5, 15),
            is_dormant=False,
            random_call_consent=True  # 랜덤 통화 동의
        )
        
        db.add(test_user1)
        db.add(test_user2)
        db.commit()
        
        # 프로필 생성
        profile1 = UserProfiles(
            user_code="TEST001",
            location="서울",
            profile_photo_url="https://example.com/photo1.jpg"
        )
        
        profile2 = UserProfiles(
            user_code="TEST002",
            location="서울", 
            profile_photo_url="https://example.com/photo2.jpg"
        )
        
        db.add(profile1)
        db.add(profile2)
        db.commit()
        
        print("✅ 테스트 사용자 생성 완료:")
        print(f"  - TEST001 (남자): {test_user1.name}")
        print(f"  - TEST002 (여자): {test_user2.name}")
        print(f"  - 랜덤 통화 동의: {test_user1.random_call_consent}, {test_user2.random_call_consent}")
        
        return True
        
    except Exception as e:
        print(f"❌ 테스트 사용자 생성 실패: {e}")
        db.rollback()
        return False
    finally:
        db.close()

def check_existing_users():
    """기존 사용자 확인"""
    db = SessionLocal()
    
    try:
        users = db.query(Users).all()
        print(f"\n📊 현재 사용자 수: {len(users)}")
        
        # 랜덤 통화 동의한 사용자
        consent_users = db.query(Users).filter(Users.random_call_consent == True).all()
        print(f"📞 랜덤 통화 동의 사용자: {len(consent_users)}")
        
        for user in consent_users:
            print(f"  - {user.user_code}: {user.name} ({user.gender})")
            
        return len(consent_users)
        
    except Exception as e:
        print(f"❌ 사용자 확인 실패: {e}")
        return 0
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 테스트용 사용자 생성 시작")
    print("=" * 50)
    
    # 1. 기존 사용자 확인
    existing_count = check_existing_users()
    
    # 2. 테스트 사용자 생성
    if existing_count < 2:
        success = create_test_users()
        if success:
            print("\n✅ 테스트 준비 완료!")
            print("이제 랜덤 통화 테스트를 할 수 있습니다.")
        else:
            print("\n❌ 테스트 사용자 생성 실패")
    else:
        print(f"\n✅ 이미 {existing_count}명의 사용자가 있습니다.")
        print("랜덤 통화 테스트를 진행할 수 있습니다.")