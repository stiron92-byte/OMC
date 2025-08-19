"""
프론트엔드 개발을 위한 테스트용 매칭 API
실제 매칭 로직을 우회하여 테스트 데이터로 빠른 개발 가능
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
import logging
import random
from datetime import datetime, timedelta

from app.database import get_db
from app.services.auth_service import get_current_user
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.flexible_survey import UserSurveyAnswer, UserPsychologicalVector

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/test-matching", tags=["테스트 매칭"])

# 테스트용 더미 사용자 데이터
DUMMY_USERS = [
    {
        "user_code": "TEST001",
        "name": "김테스트",
        "nickname": "test_user_1",
        "gender": "female",
        "age": 28,
        "location": "서울",
        "profile_photo_url": "/uploads/profile_photos/TEST001/profile_test1.jpg"
    },
    {
        "user_code": "TEST002", 
        "name": "이테스트",
        "nickname": "test_user_2",
        "gender": "female",
        "age": 26,
        "location": "서울",
        "profile_photo_url": "/uploads/profile_photos/TEST002/profile_test2.jpg"
    },
    {
        "user_code": "TEST003",
        "name": "박테스트", 
        "nickname": "test_user_3",
        "gender": "female",
        "age": 30,
        "location": "경기",
        "profile_photo_url": "/uploads/profile_photos/TEST003/profile_test3.jpg"
    },
    {
        "user_code": "TEST004",
        "name": "최테스트",
        "nickname": "test_user_4", 
        "gender": "female",
        "age": 25,
        "location": "인천",
        "profile_photo_url": "/uploads/profile_photos/TEST004/profile_test4.jpg"
    },
    {
        "user_code": "TEST005",
        "name": "정테스트",
        "nickname": "test_user_5",
        "gender": "female", 
        "age": 29,
        "location": "서울",
        "profile_photo_url": "/uploads/profile_photos/TEST005/profile_test5.jpg"
    }
]

@router.post("/reset-test-data")
async def reset_test_data(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """테스트 데이터 초기화 (매칭 히스토리 리셋)"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 테스트 모드 확인 (테스트 사용자만 가능)
        if not user_code.startswith("TEST"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="테스트 사용자만 사용 가능합니다."
            )
        
        # 매칭 히스토리 삭제 (실제 구현에서는 매칭 결과 테이블에서 삭제)
        logger.info(f"테스트 데이터 초기화: {user_code}")
        
        return {
            "success": True,
            "message": "테스트 데이터가 초기화되었습니다.",
            "user_code": user_code,
            "reset_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"테스트 데이터 초기화 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 데이터 초기화 중 오류가 발생했습니다."
        )

@router.post("/simulate-matching")
async def simulate_matching(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """1:1 매칭 시뮬레이션 (실제 매칭 API와 동일한 응답 구조)"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 테스트 모드 확인
        if not user_code.startswith("TEST"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="테스트 사용자만 사용 가능합니다."
            )
        
        # 현재 사용자 정보 조회
        user = db.query(Users).filter(Users.user_code == user_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="사용자를 찾을 수 없습니다."
            )
        
        # 상대 성별의 더미 사용자들 필터링
        opposite_gender = "female" if user.gender == "male" else "male"
        candidates = [u for u in DUMMY_USERS if u["gender"] == opposite_gender]
        
        if not candidates:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 가능한 후보자가 없습니다."
            )
        
        # 랜덤하게 1-3명 선택
        num_candidates = random.randint(1, min(3, len(candidates)))
        selected_candidates = random.sample(candidates, num_candidates)
        
        # 실제 매칭 API와 동일한 응답 구조로 변환
        candidates_response = []
        for candidate in selected_candidates:
            score = round(random.uniform(0.3, 0.9), 2)
            candidates_response.append({
                "candidate_code": candidate["user_code"],
                "total_score": score,
                "preference_score": round(score * 0.3, 2),  # 우선순위 점수
                "personality_score": round(score * 0.7, 2),  # 성격 점수
                "category_breakdown": {
                    "similarity_score": round(random.uniform(0.2, 0.8), 3),
                    "complementarity_score": round(random.uniform(0.2, 0.8), 3),
                    "balance_score": round(random.uniform(0.2, 0.8), 3),
                    "lifestyle_score": round(random.uniform(0.2, 0.8), 3)
                }
            })
        
        # 점수순 정렬
        candidates_response.sort(key=lambda x: x['total_score'], reverse=True)
        
        logger.info(f"매칭 시뮬레이션 완료: {user_code} -> {len(candidates_response)}명 매칭")
        
        # 실제 매칭 API와 동일한 응답 구조
        return {
            "user_code": user_code,
            "candidates": candidates_response,
            "total_count": len(candidates_response)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 시뮬레이션 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="매칭 시뮬레이션 중 오류가 발생했습니다."
        )

@router.post("/create-test-user")
async def create_test_user(
    user_data: Dict[str, Any],
    db: Session = Depends(get_db)
):
    """테스트용 사용자 생성"""
    try:
        # 테스트용 사용자 코드 생성
        test_code = f"TEST{random.randint(100, 999)}"
        
        # 기본 사용자 정보
        test_user = {
            "user_code": test_code,
            "user_id": f"testuser_{test_code}",
            "password": "test1234",  # 실제로는 해시화 필요
            "name": user_data.get("name", "테스트사용자"),
            "nickname": f"test_{test_code}",
            "phone_number": f"010{random.randint(10000000, 99999999)}",
            "gender": user_data.get("gender", "male"),
            "birthdate": user_data.get("birthdate", "1990-01-01"),
            "signup_stage": 3  # 완료 상태
        }
        
        # 실제 DB에 저장하지 않고 테스트용 응답만 반환
        logger.info(f"테스트 사용자 생성: {test_code}")
        
        return {
            "success": True,
            "message": "테스트 사용자가 생성되었습니다.",
            "user_code": test_code,
            "user_info": test_user,
            "created_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"테스트 사용자 생성 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 사용자 생성 중 오류가 발생했습니다."
        )

@router.get("/test-candidates")
async def get_test_candidates(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """테스트용 매칭 후보자 목록 조회"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 현재 사용자 정보 조회
        user = db.query(Users).filter(Users.user_code == user_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="사용자를 찾을 수 없습니다."
            )
        
        # 상대 성별의 더미 사용자들 반환
        opposite_gender = "female" if user.gender == "male" else "male"
        candidates = [u for u in DUMMY_USERS if u["gender"] == opposite_gender]
        
        return {
            "success": True,
            "user_code": user_code,
            "user_gender": user.gender,
            "candidates_count": len(candidates),
            "candidates": candidates
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"테스트 후보자 조회 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 후보자 조회 중 오류가 발생했습니다."
        )

@router.post("/simulate-enhanced-matching")
async def simulate_enhanced_matching(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """향상된 매칭 시뮬레이션 (실제 enhanced-matching API와 동일한 응답 구조)"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 테스트 모드 확인
        if not user_code.startswith("TEST"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="테스트 사용자만 사용 가능합니다."
            )
        
        # 현재 사용자 정보 조회
        user = db.query(Users).filter(Users.user_code == user_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="사용자를 찾을 수 없습니다."
            )
        
        # 상대 성별의 더미 사용자들
        opposite_gender = "female" if user.gender == "male" else "male"
        all_candidates = [u for u in DUMMY_USERS if u["gender"] == opposite_gender]
        
        if not all_candidates:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="매칭 가능한 후보자가 없습니다."
            )
        
        # 랜덤하게 3-5명 선택
        num_candidates = random.randint(3, min(5, len(all_candidates)))
        selected_candidates = random.sample(all_candidates, num_candidates)
        
        # 매칭 ID 생성 (실제 형식과 동일)
        matching_id = f"MATCH_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{user_code}"
        
        # 실제 enhanced-matching API와 동일한 응답 구조
        return {
            "success": True,
            "matching_id": matching_id,
            "candidates_count": len(selected_candidates),
            "message": "매칭 요청이 성공적으로 시작되었습니다.",
            "expires_in_hours": 72
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"향상된 매칭 시뮬레이션 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="향상된 매칭 시뮬레이션 중 오류가 발생했습니다."
        )

@router.post("/simulate-matching-stages")
async def simulate_matching_stages(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """매칭 단계별 시뮬레이션 (1단계, 2단계, 3단계)"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 테스트 모드 확인
        if not user_code.startswith("TEST"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="테스트 사용자만 사용 가능합니다."
            )
        
        # 현재 사용자 정보 조회
        user = db.query(Users).filter(Users.user_code == user_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="사용자를 찾을 수 없습니다."
            )
        
        # 상대 성별의 더미 사용자들
        opposite_gender = "female" if user.gender == "male" else "male"
        all_candidates = [u for u in DUMMY_USERS if u["gender"] == opposite_gender]
        
        # 1단계: 우선순위 매칭 시뮬레이션
        stage1_candidates = random.sample(all_candidates, min(4, len(all_candidates)))
        
        # 2단계: 기본 정보 매칭 시뮬레이션
        stage2_candidates = random.sample(stage1_candidates, min(3, len(stage1_candidates)))
        
        # 3단계: 심리 매칭 시뮬레이션
        stage3_candidates = []
        for candidate in stage2_candidates:
            score = round(random.uniform(0.3, 0.9), 2)
            stage3_candidates.append({
                "candidate_code": candidate["user_code"],
                "total_score": score,
                "psychological_score": round(score * 0.7, 2),
                "priority_bonus": round(score * 0.3, 2),
                "candidate_info": candidate,
                "psychological_breakdown": {
                    "similarity_score": round(random.uniform(0.2, 0.8), 3),
                    "complementarity_score": round(random.uniform(0.2, 0.8), 3),
                    "balance_score": round(random.uniform(0.2, 0.8), 3),
                    "lifestyle_score": round(random.uniform(0.2, 0.8), 3)
                }
            })
        
        # 점수순 정렬
        stage3_candidates.sort(key=lambda x: x['total_score'], reverse=True)
        
        return {
            "success": True,
            "message": "매칭 단계별 시뮬레이션이 완료되었습니다.",
            "user_code": user_code,
            "stages": {
                "stage1_priority": {
                    "description": "우선순위 항목 매칭",
                    "candidates_count": len(stage1_candidates),
                    "candidates": stage1_candidates
                },
                "stage2_basic": {
                    "description": "기본 정보 매칭",
                    "candidates_count": len(stage2_candidates),
                    "candidates": stage2_candidates
                },
                "stage3_psychological": {
                    "description": "심리 매칭",
                    "candidates_count": len(stage3_candidates),
                    "candidates": stage3_candidates
                }
            },
            "final_candidates": stage3_candidates,
            "simulated_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"매칭 단계별 시뮬레이션 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="매칭 단계별 시뮬레이션 중 오류가 발생했습니다."
        )

@router.get("/test-status")
async def get_test_status(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """테스트 환경 상태 확인"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 현재 사용자 정보 조회
        user = db.query(Users).filter(Users.user_code == user_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="사용자를 찾을 수 없습니다."
            )
        
        # 설문 답변 수 확인
        survey_count = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code
        ).count()
        
        # 심리 벡터 존재 여부 확인
        has_psychological_vector = db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).first() is not None
        
        return {
            "success": True,
            "user_code": user_code,
            "is_test_user": user_code.startswith("TEST"),
            "user_info": {
                "name": user.name,
                "nickname": user.nickname,
                "gender": user.gender,
                "signup_stage": user.signup_stage
            },
            "matching_eligibility": {
                "survey_completed": survey_count >= 20,
                "survey_count": survey_count,
                "has_psychological_vector": has_psychological_vector,
                "can_match": survey_count >= 20 and has_psychological_vector
            },
            "test_environment": {
                "dummy_candidates_available": len(DUMMY_USERS),
                "test_mode_enabled": user_code.startswith("TEST")
            },
            "checked_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"테스트 상태 확인 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 상태 확인 중 오류가 발생했습니다."
        )

@router.get("/session-status/{matching_id}")
async def get_session_status(
    matching_id: str,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """세션 상태 확인 (실제 enhanced-matching API와 동일한 응답 구조)"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 테스트 모드 확인
        if not user_code.startswith("TEST"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="테스트 사용자만 사용 가능합니다."
            )
        
        # 현재 사용자 정보 조회
        user = db.query(Users).filter(Users.user_code == user_code).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="사용자를 찾을 수 없습니다."
            )
        
        # 상대 성별의 더미 사용자들
        opposite_gender = "female" if user.gender == "male" else "male"
        all_candidates = [u for u in DUMMY_USERS if u["gender"] == opposite_gender]
        
        # 랜덤하게 3-5명 선택
        num_candidates = random.randint(3, min(5, len(all_candidates)))
        selected_candidates = random.sample(all_candidates, num_candidates)
        
        # 랜덤 응답 상태 생성
        candidate_responses = {}
        accepted_queue = []
        responded_count = random.randint(0, num_candidates)
        accepted_count = random.randint(0, responded_count)
        
        for i, candidate in enumerate(selected_candidates):
            if i < responded_count:
                response = "accept" if i < accepted_count else "reject"
                candidate_responses[candidate["user_code"]] = {
                    "response": response,
                    "responded_at": datetime.utcnow().isoformat()
                }
                if response == "accept":
                    accepted_queue.append({
                        "candidate_code": candidate["user_code"],
                        "name": candidate["name"],
                        "age": candidate["age"],
                        "gender": candidate["gender"],
                        "location": candidate["location"],
                        "profile_photo_url": candidate["profile_photo_url"]
                    })
        
        # 현재 매칭 후보자 (아직 응답하지 않은 사람 중 첫 번째)
        current_match_candidate = None
        for candidate in selected_candidates:
            if candidate["user_code"] not in candidate_responses:
                current_match_candidate = candidate["user_code"]
                break
        
        # 실제 enhanced-matching API와 동일한 응답 구조
        return {
            "matching_id": matching_id,
            "status": "active",
            "round": 1,
            "total_candidates": num_candidates,
            "responded_count": responded_count,
            "accepted_count": accepted_count,
            "current_match_candidate": current_match_candidate,
            "created_at": datetime.utcnow().isoformat(),
            "expires_at": (datetime.utcnow() + timedelta(hours=72)).isoformat(),
            "candidate_responses": candidate_responses,
            "accepted_queue": accepted_queue
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"세션 상태 확인 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="세션 상태 확인 중 오류가 발생했습니다."
        )
