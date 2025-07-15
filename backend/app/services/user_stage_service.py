"""
회원가입 단계 관리 서비스
- 회원가입 단계 업데이트
- 단계별 상태 확인
- 단계 완료 로직
"""
import logging
from datetime import datetime
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.users import Users, SignupStage
from app.models.user_documents import UserDocuments, DocumentStatus

logger = logging.getLogger(__name__)

class UserStageService:
    """사용자 회원가입 단계 관리 서비스"""
    
    def __init__(self):
        pass
    
    def get_user_stage(self, db: Session, user_code: str) -> Dict[str, Any]:
        """사용자의 현재 회원가입 단계 조회"""
        try:
            user = db.query(Users).filter(Users.user_code == user_code).first()
            if not user:
                return {
                    "success": False,
                    "message": "사용자를 찾을 수 없습니다.",
                    "stage": None
                }
            
            stage_info = self._get_stage_info(user.signup_stage)
            
            # 각 단계별 완료 상태 확인
            stage_status = {
                "basic_signup": user.signup_stage >= SignupStage.BASIC_SIGNUP.value,
                "survey_completed": user.signup_stage >= SignupStage.SURVEY_COMPLETED.value,
                "document_verified": user.signup_stage >= SignupStage.DOCUMENT_VERIFIED.value
            }
            
            return {
                "success": True,
                "user_code": user_code,
                "current_stage": user.signup_stage,
                "stage_name": stage_info["name"],
                "stage_description": stage_info["description"],
                "stage_status": stage_status,
                "is_completed": user.signup_stage == SignupStage.DOCUMENT_VERIFIED.value
            }
            
        except Exception as e:
            logger.error(f"Failed to get user stage: {str(e)}")
            return {
                "success": False,
                "message": f"단계 조회 중 오류 발생: {str(e)}",
                "stage": None
            }
    
    def update_user_stage(self, db: Session, user_code: str, new_stage: SignupStage) -> Dict[str, Any]:
        """사용자 회원가입 단계 업데이트"""
        try:
            user = db.query(Users).filter(Users.user_code == user_code).first()
            if not user:
                return {
                    "success": False,
                    "message": "사용자를 찾을 수 없습니다."
                }
            
            old_stage = user.signup_stage
            
            # 단계는 순차적으로만 진행 가능 (역행 불가)
            if new_stage.value < old_stage:
                return {
                    "success": False,
                    "message": "회원가입 단계는 역행할 수 없습니다."
                }
            
            # 단계 업데이트
            user.signup_stage = new_stage.value
            db.commit()
            
            stage_info = self._get_stage_info(new_stage.value)
            
            logger.info(f"User stage updated: {user_code} from {old_stage} to {new_stage.value}")
            
            return {
                "success": True,
                "message": f"{stage_info['name']} 단계가 완료되었습니다.",
                "user_code": user_code,
                "old_stage": old_stage,
                "new_stage": new_stage.value,
                "stage_name": stage_info["name"],
                "updated_at": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Failed to update user stage: {str(e)}")
            db.rollback()
            return {
                "success": False,
                "message": f"단계 업데이트 중 오류 발생: {str(e)}"
            }
    
    def complete_basic_signup(self, db: Session, user_code: str) -> Dict[str, Any]:
        """1단계: 일반 회원가입 완료"""
        return self.update_user_stage(db, user_code, SignupStage.BASIC_SIGNUP)
    
    def complete_survey(self, db: Session, user_code: str) -> Dict[str, Any]:
        """2단계: 20문20답 응답 완료"""
        return self.update_user_stage(db, user_code, SignupStage.SURVEY_COMPLETED)
    
    def complete_document_verification(self, db: Session, user_code: str) -> Dict[str, Any]:
        """3단계: 필수요청 서류 검증 완료"""
        return self.update_user_stage(db, user_code, SignupStage.DOCUMENT_VERIFIED)
    
    def check_survey_completion(self, db: Session, user_code: str) -> bool:
        """20문20답 완료 여부 확인"""
        try:
            from app.models.flexible_survey import UserSurveyAnswer
            
            # 20문20답 응답 개수 확인
            answer_count = db.query(UserSurveyAnswer).filter(
                UserSurveyAnswer.user_code == user_code
            ).count()
            
            # 20개 문항 모두 응답했는지 확인
            return answer_count >= 20
            
        except Exception as e:
            logger.error(f"Failed to check survey completion: {str(e)}")
            return False
    
    def check_document_verification(self, db: Session, user_code: str) -> bool:
        """필수 서류 검증 완료 여부 확인"""
        try:
            # 검증 완료된 서류가 있는지 확인
            verified_documents = db.query(UserDocuments).filter(
                UserDocuments.user_code == user_code,
                UserDocuments.document_status == DocumentStatus.VERIFIED,
                UserDocuments.deleted_at.is_(None)
            ).count()
            
            # 최소 1개 이상의 서류가 검증되었는지 확인
            return verified_documents > 0
            
        except Exception as e:
            logger.error(f"Failed to check document verification: {str(e)}")
            return False
    
    def auto_progress_stage(self, db: Session, user_code: str) -> Dict[str, Any]:
        """자동 단계 진행 (조건 충족 시)"""
        try:
            current_stage_info = self.get_user_stage(db, user_code)
            if not current_stage_info["success"]:
                return current_stage_info
            
            current_stage = current_stage_info["current_stage"]
            
            # 1단계 -> 2단계: 20문20답 완료 확인
            if current_stage == SignupStage.BASIC_SIGNUP.value:
                if self.check_survey_completion(db, user_code):
                    return self.complete_survey(db, user_code)
            
            # 2단계 -> 3단계: 서류 검증 완료 확인
            elif current_stage == SignupStage.SURVEY_COMPLETED.value:
                if self.check_document_verification(db, user_code):
                    return self.complete_document_verification(db, user_code)
            
            return {
                "success": True,
                "message": "자동 진행 조건을 충족하지 않습니다.",
                "current_stage": current_stage
            }
            
        except Exception as e:
            logger.error(f"Failed to auto progress stage: {str(e)}")
            return {
                "success": False,
                "message": f"자동 진행 중 오류 발생: {str(e)}"
            }
    
    def get_stage_requirements(self, stage: int) -> Dict[str, Any]:
        """단계별 요구사항 조회"""
        requirements = {
            SignupStage.BASIC_SIGNUP.value: {
                "name": "일반 회원가입",
                "description": "기본 회원정보 입력 완료",
                "requirements": [
                    "이름, 전화번호, 성별, 생년월일 입력",
                    "이용약관 동의",
                    "계정 생성 완료"
                ]
            },
            SignupStage.SURVEY_COMPLETED.value: {
                "name": "20문20답 응답완료",
                "description": "심리 매칭을 위한 설문조사 완료",
                "requirements": [
                    "20개 문항 모두 응답 완료",
                    "심리 벡터 생성 완료",
                    "매칭 준비 완료"
                ]
            },
            SignupStage.DOCUMENT_VERIFIED.value: {
                "name": "필수요청 서류 검증",
                "description": "신원 확인을 위한 서류 검증 완료",
                "requirements": [
                    "정부 발급 서류 업로드",
                    "서류 진위 확인 완료",
                    "신원 인증 완료"
                ]
            }
        }
        
        return requirements.get(stage, {
            "name": "알 수 없음",
            "description": "알 수 없는 단계",
            "requirements": []
        })
    
    def _get_stage_info(self, stage: int) -> Dict[str, str]:
        """단계 정보 조회"""
        stage_map = {
            SignupStage.BASIC_SIGNUP.value: {
                "name": "일반 회원가입",
                "description": "기본 회원정보 입력 완료"
            },
            SignupStage.SURVEY_COMPLETED.value: {
                "name": "20문20답 응답완료",
                "description": "심리 매칭을 위한 설문조사 완료"
            },
            SignupStage.DOCUMENT_VERIFIED.value: {
                "name": "필수요청 서류 검증",
                "description": "신원 확인을 위한 서류 검증 완료"
            }
        }
        
        return stage_map.get(stage, {
            "name": "알 수 없음",
            "description": "알 수 없는 단계"
        })
    
    def get_next_stage_info(self, db: Session, user_code: str) -> Dict[str, Any]:
        """다음 단계 정보 조회"""
        try:
            current_stage_info = self.get_user_stage(db, user_code)
            if not current_stage_info["success"]:
                return current_stage_info
            
            current_stage = current_stage_info["current_stage"]
            
            if current_stage >= SignupStage.DOCUMENT_VERIFIED.value:
                return {
                    "success": True,
                    "message": "모든 회원가입 단계가 완료되었습니다.",
                    "next_stage": None
                }
            
            next_stage = current_stage + 1
            next_stage_requirements = self.get_stage_requirements(next_stage)
            
            return {
                "success": True,
                "current_stage": current_stage,
                "next_stage": next_stage,
                "next_stage_info": next_stage_requirements
            }
            
        except Exception as e:
            logger.error(f"Failed to get next stage info: {str(e)}")
            return {
                "success": False,
                "message": f"다음 단계 정보 조회 중 오류 발생: {str(e)}"
            }

# 싱글톤 인스턴스
user_stage_service = UserStageService() 