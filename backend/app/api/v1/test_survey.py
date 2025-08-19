"""
테스트용 설문 데이터 생성 API
프론트엔드 개발을 위한 빠른 테스트 데이터 생성
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import logging
import random
from datetime import datetime

from app.database import get_db
from app.services.auth_service import get_current_user
from app.models.users import Users
from app.models.flexible_survey import (
    UserSurveyAnswer, UserPsychologicalVector, SurveyQuestion, SurveyOption
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/test-survey", tags=["테스트 설문"])

@router.post("/generate-test-answers")
async def generate_test_answers(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """테스트용 설문 답변 자동 생성 (20문 20답)"""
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
        
        # 기존 답변 삭제
        db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code
        ).delete()
        
        # 기존 심리 벡터 삭제
        db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).delete()
        
        # 설문 질문 조회 (1-20번)
        questions = db.query(SurveyQuestion).filter(
            SurveyQuestion.question_id.in_(range(1, 21))
        ).all()
        
        if len(questions) < 20:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="설문 질문이 부족합니다."
            )
        
        # 랜덤 답변 생성
        generated_answers = []
        for question in questions:
            # 각 질문의 옵션들 조회
            options = db.query(SurveyOption).filter(
                SurveyOption.question_id == question.question_id
            ).all()
            
            if options:
                # 랜덤하게 옵션 선택
                selected_option = random.choice(options)
                
                # 답변 생성
                answer = UserSurveyAnswer(
                    user_code=user_code,
                    question_id=question.question_id,
                    selected_option_id=selected_option.option_id
                )
                db.add(answer)
                generated_answers.append({
                    "question_id": question.question_id,
                    "question_text": question.question_text,
                    "selected_option_id": selected_option.option_id,
                    "selected_option_text": selected_option.option_text
                })
        
        # 심리 벡터 생성 (랜덤 값)
        psychological_vector = UserPsychologicalVector(
            user_code=user_code,
            similarity_vector=generate_random_vector(10),
            complementarity_vector=generate_random_vector(10),
            balance_vector=generate_random_vector(10),
            lifestyle_vector=generate_random_vector(10)
        )
        db.add(psychological_vector)
        
        db.commit()
        
        logger.info(f"테스트 설문 답변 생성 완료: {user_code}, {len(generated_answers)}개 답변")
        
        return {
            "success": True,
            "message": "테스트 설문 답변이 생성되었습니다.",
            "user_code": user_code,
            "answers_count": len(generated_answers),
            "answers": generated_answers,
            "psychological_vector_created": True,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"테스트 설문 답변 생성 실패: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 설문 답변 생성 중 오류가 발생했습니다."
        )

@router.post("/generate-specific-answers")
async def generate_specific_answers(
    answers_data: Dict[str, Any],
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """특정 패턴의 설문 답변 생성"""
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
        
        # 기존 답변 삭제
        db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code
        ).delete()
        
        # 기존 심리 벡터 삭제
        db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).delete()
        
        # 특정 답변 패턴 적용
        pattern = answers_data.get("pattern", "random")
        answers = answers_data.get("answers", {})
        
        generated_answers = []
        
        for question_id in range(1, 21):
            if str(question_id) in answers:
                # 지정된 답변 사용
                selected_option_id = answers[str(question_id)]
            else:
                # 패턴에 따른 답변 생성
                if pattern == "extrovert":
                    selected_option_id = generate_extrovert_answer(question_id)
                elif pattern == "introvert":
                    selected_option_id = generate_introvert_answer(question_id)
                elif pattern == "balanced":
                    selected_option_id = generate_balanced_answer(question_id)
                else:
                    # 랜덤 답변
                    selected_option_id = generate_random_answer(question_id, db)
            
            # 답변 생성
            answer = UserSurveyAnswer(
                user_code=user_code,
                question_id=question_id,
                selected_option_id=selected_option_id
            )
            db.add(answer)
            generated_answers.append({
                "question_id": question_id,
                "selected_option_id": selected_option_id
            })
        
        # 패턴에 따른 심리 벡터 생성
        if pattern == "extrovert":
            psychological_vector = UserPsychologicalVector(
                user_code=user_code,
                similarity_vector=generate_extrovert_vector(),
                complementarity_vector=generate_extrovert_vector(),
                balance_vector=generate_extrovert_vector(),
                lifestyle_vector=generate_extrovert_vector()
            )
        elif pattern == "introvert":
            psychological_vector = UserPsychologicalVector(
                user_code=user_code,
                similarity_vector=generate_introvert_vector(),
                complementarity_vector=generate_introvert_vector(),
                balance_vector=generate_introvert_vector(),
                lifestyle_vector=generate_introvert_vector()
            )
        else:
            psychological_vector = UserPsychologicalVector(
                user_code=user_code,
                similarity_vector=generate_random_vector(10),
                complementarity_vector=generate_random_vector(10),
                balance_vector=generate_random_vector(10),
                lifestyle_vector=generate_random_vector(10)
            )
        
        db.add(psychological_vector)
        db.commit()
        
        logger.info(f"특정 패턴 설문 답변 생성 완료: {user_code}, 패턴: {pattern}")
        
        return {
            "success": True,
            "message": f"패턴 '{pattern}'의 설문 답변이 생성되었습니다.",
            "user_code": user_code,
            "pattern": pattern,
            "answers_count": len(generated_answers),
            "answers": generated_answers,
            "psychological_vector_created": True,
            "generated_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"특정 패턴 설문 답변 생성 실패: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="특정 패턴 설문 답변 생성 중 오류가 발생했습니다."
        )

@router.delete("/clear-test-answers")
async def clear_test_answers(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """테스트용 설문 답변 삭제"""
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
        
        # 답변 삭제
        answers_deleted = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code
        ).delete()
        
        # 심리 벡터 삭제
        vectors_deleted = db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).delete()
        
        db.commit()
        
        logger.info(f"테스트 설문 답변 삭제 완료: {user_code}")
        
        return {
            "success": True,
            "message": "테스트 설문 답변이 삭제되었습니다.",
            "user_code": user_code,
            "answers_deleted": answers_deleted,
            "vectors_deleted": vectors_deleted,
            "deleted_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"테스트 설문 답변 삭제 실패: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 설문 답변 삭제 중 오류가 발생했습니다."
        )

@router.get("/test-answers-status")
async def get_test_answers_status(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """테스트 설문 답변 상태 확인"""
    try:
        user_code = current_user.get("user_code")
        if not user_code:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="사용자 인증이 필요합니다."
            )
        
        # 답변 수 확인
        answers_count = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code
        ).count()
        
        # 심리 벡터 존재 여부 확인
        has_psychological_vector = db.query(UserPsychologicalVector).filter(
            UserPsychologicalVector.user_code == user_code
        ).first() is not None
        
        # 답변 상세 정보
        answers = db.query(UserSurveyAnswer).filter(
            UserSurveyAnswer.user_code == user_code
        ).all()
        
        answers_detail = []
        for answer in answers:
            answers_detail.append({
                "question_id": answer.question_id,
                "selected_option_id": answer.selected_option_id,
                "created_at": answer.created_at.isoformat() if answer.created_at else None
            })
        
        return {
            "success": True,
            "user_code": user_code,
            "answers_count": answers_count,
            "has_psychological_vector": has_psychological_vector,
            "is_complete": answers_count >= 20 and has_psychological_vector,
            "answers": answers_detail,
            "checked_at": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"테스트 설문 답변 상태 확인 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="테스트 설문 답변 상태 확인 중 오류가 발생했습니다."
        )

# 헬퍼 함수들
def generate_random_vector(size: int) -> str:
    """랜덤 벡터 생성"""
    import json
    vector = [round(random.uniform(0.0, 1.0), 3) for _ in range(size)]
    return json.dumps(vector)

def generate_extrovert_vector() -> str:
    """외향적 성격 벡터 생성"""
    import json
    vector = [round(random.uniform(0.6, 1.0), 3) for _ in range(10)]
    return json.dumps(vector)

def generate_introvert_vector() -> str:
    """내향적 성격 벡터 생성"""
    import json
    vector = [round(random.uniform(0.0, 0.4), 3) for _ in range(10)]
    return json.dumps(vector)

def generate_random_answer(question_id: int, db: Session) -> int:
    """랜덤 답변 생성"""
    options = db.query(SurveyOption).filter(
        SurveyOption.question_id == question_id
    ).all()
    
    if options:
        return random.choice(options).option_id
    else:
        return 61 + (question_id - 1) * 3  # 기본값

def generate_extrovert_answer(question_id: int) -> int:
    """외향적 성격 답변 생성"""
    # 외향적 성격에 맞는 답변 패턴
    extrovert_patterns = {
        1: 61, 2: 64, 3: 67, 4: 70, 5: 73,  # 예시 패턴
        6: 76, 7: 79, 8: 82, 9: 85, 10: 88,
        11: 91, 12: 94, 13: 97, 14: 100, 15: 103,
        16: 106, 17: 109, 18: 112, 19: 115, 20: 118
    }
    return extrovert_patterns.get(question_id, 61 + (question_id - 1) * 3)

def generate_introvert_answer(question_id: int) -> int:
    """내향적 성격 답변 생성"""
    # 내향적 성격에 맞는 답변 패턴
    introvert_patterns = {
        1: 63, 2: 66, 3: 69, 4: 72, 5: 75,  # 예시 패턴
        6: 78, 7: 81, 8: 84, 9: 87, 10: 90,
        11: 93, 12: 96, 13: 99, 14: 102, 15: 105,
        16: 108, 17: 111, 18: 114, 19: 117, 20: 120
    }
    return introvert_patterns.get(question_id, 63 + (question_id - 1) * 3)

def generate_balanced_answer(question_id: int) -> int:
    """균형잡힌 성격 답변 생성"""
    # 균형잡힌 성격에 맞는 답변 패턴
    balanced_patterns = {
        1: 62, 2: 65, 3: 68, 4: 71, 5: 74,  # 예시 패턴
        6: 77, 7: 80, 8: 83, 9: 86, 10: 89,
        11: 92, 12: 95, 13: 98, 14: 101, 15: 104,
        16: 107, 17: 110, 18: 113, 19: 116, 20: 119
    }
    return balanced_patterns.get(question_id, 62 + (question_id - 1) * 3)
