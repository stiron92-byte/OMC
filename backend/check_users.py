#!/usr/bin/env python3
"""
기존 사용자 확인
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# 환경변수 설정
os.environ.setdefault('MARIADB_URL', 'mysql://user:password@localhost:3306/senior_dating')

try:
    from sqlalchemy import create_engine, text
    from sqlalchemy.orm import sessionmaker
    
    # 데이터베이스 연결
    engine = create_engine(os.environ.get('MARIADB_URL', 'mysql://user:password@localhost:3306/senior_dating'))
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    
    def check_users():
        """사용자 확인"""
        try:
            db = SessionLocal()
            
            # 전체 사용자 수
            result = db.execute(text("SELECT COUNT(*) FROM users"))
            total_users = result.fetchone()[0]
            
            # 동의한 사용자 수
            result = db.execute(text("SELECT COUNT(*) FROM users WHERE random_call_consent = 1"))
            consent_users = result.fetchone()[0]
            
            print(f"📊 사용자 현황:")
            print(f"  - 전체 사용자: {total_users}명")
            print(f"  - 랜덤 통화 동의: {consent_users}명")
            
            if total_users > 0:
                # 사용자 목록
                result = db.execute(text("SELECT user_code, name, gender, random_call_consent FROM users LIMIT 10"))
                users = result.fetchall()
                
                print(f"\n👥 사용자 목록 (최대 10명):")
                for user in users:
                    consent_status = "✅" if user[3] else "❌"
                    print(f"  - {user[0]}: {user[1]} ({user[2]}) {consent_status}")
            
            db.close()
            return total_users, consent_users
            
        except Exception as e:
            print(f"❌ 사용자 확인 실패: {e}")
            return 0, 0
    
    if __name__ == "__main__":
        print("🔍 기존 사용자 확인")
        print("=" * 50)
        
        total, consent = check_users()
        
        if total == 0:
            print("\n❌ 사용자가 없습니다.")
            print("회원가입을 통해 테스트 사용자를 생성하세요.")
        elif consent == 0:
            print(f"\n⚠️ {total}명의 사용자가 있지만 모두 동의하지 않았습니다.")
            print("하지만 코드에서 동의 조건을 제거했으므로 테스트 가능합니다.")
        else:
            print(f"\n✅ {consent}명의 사용자가 랜덤 통화에 참여할 수 있습니다.")

except ImportError as e:
    print(f"❌ 필요한 패키지가 설치되지 않았습니다: {e}")
    print("pip install sqlalchemy pymysql")