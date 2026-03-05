"""
1:1 매칭 서비스 - 우선순위 → 기본정보 → 성격 매칭
"""
from typing import List, Dict, Optional, Tuple, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, desc, asc
import json
import logging
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta

from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_ideal_preferences import UserIdealPreferences
from app.models.flexible_survey import (
    UserSurveyAnswer, UserPsychologicalVector, ComprehensiveMatchingScore
)
from app.services.contact_matching_service import ContactMatchingService

logger = logging.getLogger(__name__)

# UserProfiles 컬럼명과 마스터 테이블 코드 매핑
FIELD_CODE_TO_PROFILE_FIELD = {
    "location_types": "location",
    "education_levels": "education",
    "height_ranges": "height",
    "income_levels": "income",
    "religion_types": "religion",
    "drinking_types": "drinking",
    "smoking_types": "smoking",
    "marital_status_types": "marital_status",
    "children_status_types": "children",
    "job_categories": "job",
    # 필요시 추가
}

class OneOnOneMatchingService:
    """
    1:1 매칭 서비스
    1단계: 우선순위 항목 매칭 (user_ideal_preferences)
    2단계: 기본 정보 매칭 (나이, 지역 등)
    3단계: 성격 매칭 (20문 20답)
    """
    
    def __init__(self, db: Session):
        self.db = db
        self._cache_ttl = 3600  # 1시간 캐시
        self.contact_service = ContactMatchingService(db)
        
    def find_matches(self, user_code: str, limit: int = 5, min_score: float = 0.3, excluded_users: set = None) -> dict:
        """1:1 매칭 실행 (성공시 {'success': True, 'candidates': [...]} 실패시 {'success': False, 'detail': ...})"""
        try:
            # 대기열 필터: 최근 14일 이내 로그인 & 20문 20답 설문 완료자만
            matching_queue = self._get_matching_queue()
            if user_code not in matching_queue:
                logger.info(f"대기열 미포함: {user_code}")
                return {"success": False, "detail": "1단계(대기열): 요청자가 매칭 대기열에 포함되어 있지 않습니다."}

            # 제외할 사용자들을 대기열에서 제거
            if excluded_users:
                matching_queue = [code for code in matching_queue if code not in excluded_users]

            # 지인 매칭 배제 적용
            matching_queue = self.contact_service.exclude_known_contacts_from_matching(user_code, matching_queue)

            # 1단계: 우선순위 항목 매칭 (대기열 내에서만)
            stage1_candidates = self._stage1_priority_matching(user_code, matching_queue)
            if not stage1_candidates:
                logger.info(f"1단계 매칭 결과 없음: {user_code}")
                return {"success": False, "detail": "1단계(우선순위): 매칭 조건을 만족하는 후보자가 없습니다."}

            # 2단계: 기본 정보 매칭
            stage2_candidates = self._stage2_basic_info_matching(user_code, stage1_candidates)
            if not stage2_candidates:
                logger.info(f"2단계 매칭 결과 없음: {user_code}")
                return {"success": False, "detail": "2단계(기본정보): 나이, 성별, 지역 등 기본 조건을 만족하는 후보자가 없습니다."}

            # 3단계: 성격 매칭
            stage3_candidates = self._stage3_personality_matching(user_code, stage2_candidates, limit, min_score)
            if not stage3_candidates:
                logger.info(f"3단계 매칭 결과 없음: {user_code}")
                logger.info(f"[MATCHING_DEBUG] stage2_candidates: {stage2_candidates}")
                logger.info(f"[MATCHING_DEBUG] limit: {limit}, min_score: {min_score}")
                return {"success": False, "detail": "3단계(심리매칭): 심리 점수 조건을 만족하는 후보자가 없습니다."}

            return {"success": True, "candidates": stage3_candidates}
        except Exception as e:
            logger.error(f"1:1 매칭 실패: {e}")
            return {"success": False, "detail": f"매칭 처리 중 예외 발생: {str(e)}"}
    
    def _get_matching_queue(self) -> List[str]:
        """매칭 대기열: 최근 14일 이내 로그인 & 20문 20답 설문 완료자만"""
        from datetime import datetime, timedelta
        from app.models.refresh_tokens import RefreshToken
        from app.models.flexible_survey import UserSurveyAnswer

        now = datetime.utcnow()
        two_weeks_ago = now - timedelta(days=14)

        # 최근 14일 이내 refresh_token이 있는 user_code
        active_tokens = self.db.query(RefreshToken.user_code).filter(
            RefreshToken.revoked_at == None,
            RefreshToken.expires_at > now,
            RefreshToken.created_at >= two_weeks_ago
        ).distinct().all()
        active_user_codes = set([row.user_code for row in active_tokens])

        # 20문 20답 설문 완료자만 필터링
        completed_users = set()
        for user_code in active_user_codes:
            answer_count = self.db.query(UserSurveyAnswer).filter(
                UserSurveyAnswer.user_code == user_code
            ).count()
            if answer_count >= 20:
                completed_users.add(user_code)
        logger.info(f"20문 20답 설문 완료자: {completed_users}")

        return list(completed_users)

    def _stage1_priority_matching(self, user_code: str, matching_queue: List[str]) -> List[str]:
        """1단계: 우선순위 항목 매칭 (대기열 내에서만)"""
        try:
            logger.info(f"1단계 매칭 시작 - 사용자: {user_code}, 대기열: {matching_queue}")
            
            # 사용자의 우선순위 항목 조회
            user_preferences = self.db.query(UserIdealPreferences).filter(
                UserIdealPreferences.user_code == user_code
            ).order_by(UserIdealPreferences.priority_order).all()
            if not user_preferences:
                logger.warning(f"사용자 우선순위 항목 없음: {user_code}")
                return []
            
            logger.info(f"사용자 우선순위 항목: {[(p.field_code, p.desired_code, p.priority_order) for p in user_preferences]}")
            # 1,2순위만 추출
            priority_1 = next((p for p in user_preferences if p.priority_order == 1), None)
            priority_2 = next((p for p in user_preferences if p.priority_order == 2), None)
            
            # 1,2순위 모두 있을 때만 두 조건 모두 만족하는 후보만 반환
            if priority_1 and priority_2:
                codes_1 = self._get_candidates_by_preference(priority_1, matching_queue, user_code)
                codes_2 = self._get_candidates_by_preference(priority_2, matching_queue, user_code)
                matching_candidates = codes_1 & codes_2
                logger.info(f"1단계 매칭 - 1순위({priority_1.field_code}={priority_1.desired_code}) 만족: {codes_1}")
                logger.info(f"1단계 매칭 - 2순위({priority_2.field_code}={priority_2.desired_code}) 만족: {codes_2}")
                logger.info(f"1단계 매칭 - 교집합: {matching_candidates}")
                # 임시로 1순위만 만족하는 후보자도 반환 (디버깅용)
                if not matching_candidates and codes_1:
                    logger.info(f"1단계 매칭 - 1순위만 만족하는 후보자 반환: {codes_1}")
                    return list(codes_1)
                return list(matching_candidates)
            # 1순위만 있을 때
            elif priority_1:
                codes_1 = self._get_candidates_by_preference(priority_1, matching_queue, user_code)
                return list(codes_1)
            # 2순위만 있을 때
            elif priority_2:
                codes_2 = self._get_candidates_by_preference(priority_2, matching_queue, user_code)
                return list(codes_2)
            # 둘 다 없으면 빈 리스트
            else:
                return []
        except Exception as e:
            logger.error(f"1단계 매칭 실패: {e}")
            return []
    
    def _get_candidates_by_preference(self, preference, matching_queue: List[str], user_code: str) -> set:
        """선호도 조건에 맞는 후보자들 조회"""
        try:
            # AGE 필드는 특별 처리 (Users 테이블의 birthdate에서 계산)
            if preference.field_code == 'AGE':
                return self._get_candidates_by_age(preference.desired_code, matching_queue, user_code)
            
            # 마스터 테이블 코드 → 실제 UserProfiles 컬럼명 매핑
            profile_field = FIELD_CODE_TO_PROFILE_FIELD.get(preference.field_code, preference.field_code)
            if hasattr(UserProfiles, profile_field):
                # location_types의 경우 location_code를 사용
                if preference.field_code == 'location_types':
                    candidates = self.db.query(UserProfiles.user_code).filter(
                        UserProfiles.location == preference.desired_code,
                        UserProfiles.user_code.in_(matching_queue)
                    ).all()
                else:
                    candidates = self.db.query(UserProfiles.user_code).filter(
                        getattr(UserProfiles, profile_field) == preference.desired_code,
                        UserProfiles.user_code.in_(matching_queue)
                    ).all()
                result = set([c.user_code for c in candidates if c.user_code != user_code])
                logger.info(f"선호도 매칭 결과 - {preference.field_code}={preference.desired_code}: {result}")
                return result
            else:
                logger.warning(f"Unknown field_code: {preference.field_code}")
                return set()
                
        except Exception as e:
            logger.error(f"선호도 매칭 실패: {e}")
            return set()
    
    def _get_candidates_by_age(self, desired_age_range: str, matching_queue: List[str], user_code: str) -> set:
        """나이 조건에 맞는 후보자들 조회"""
        try:
            # desired_age_range 파싱 (예: "25-35")
            if '-' in desired_age_range:
                min_age_str, max_age_str = desired_age_range.split('-')
                min_age = int(min_age_str)
                max_age = int(max_age_str)
            else:
                # 단일 나이인 경우 (예: "30")
                age = int(desired_age_range)
                min_age = age - 2  # ±2살 허용
                max_age = age + 2
            
            matching_candidates = set()
            
            for candidate_code in matching_queue:
                if candidate_code == user_code:
                    continue
                    
                # 후보자 나이 계산
                candidate = self.db.query(Users).filter(Users.user_code == candidate_code).first()
                if candidate and candidate.birthdate:
                    candidate_age = self._calculate_age(candidate.birthdate)
                    if min_age <= candidate_age <= max_age:
                        matching_candidates.add(candidate_code)
            
            return matching_candidates
            
        except Exception as e:
            logger.error(f"나이 매칭 실패: {e}")
            return set()
    
    def _stage2_basic_info_matching(self, user_code: str, candidates: List[str]) -> List[str]:
        """2단계: 기본 정보 매칭 (나이, 지역 등)"""
        try:
            # 사용자 기본 정보 조회
            user = self.db.query(Users).filter(Users.user_code == user_code).first()
            if not user:
                return []
            
            user_profile = self.db.query(UserProfiles).filter(UserProfiles.user_code == user_code).first()
            
            # 나이 계산
            user_age = self._calculate_age(user.birthdate)
            
            # 필터링된 후보자들
            filtered_candidates = []
            
            for candidate_code in candidates:
                candidate = self.db.query(Users).filter(Users.user_code == candidate_code).first()
                if not candidate:
                    continue
                
                candidate_profile = self.db.query(UserProfiles).filter(UserProfiles.user_code == candidate_code).first()
                
                # 성별 필터링 (상대 성별)
                if user.gender == candidate.gender:
                    continue
                
                # 나이 필터링 (±7살)
                candidate_age = self._calculate_age(candidate.birthdate)
                if abs(user_age - candidate_age) > 7:
                    continue
                
                # 지역 필터링
                if user_profile and candidate_profile:
                    if not self._is_location_compatible(user_profile.location, candidate_profile.location):
                        continue
                
                filtered_candidates.append(candidate_code)
            
            return filtered_candidates
            
        except Exception as e:
            logger.error(f"2단계 매칭 실패: {e}")
            return []
    
    def _stage3_personality_matching(self, user_code: str, candidates: List[str], limit: int, min_score: float) -> List[Dict]:
        """3단계: 심리학적 매칭 (유사성, 상보성, 중간선호, 라이프스타일)"""
        try:
            # 사용자 심리 벡터 조회
            user_vector = self.db.query(UserPsychologicalVector).filter(
                UserPsychologicalVector.user_code == user_code
            ).first()
            
            if not user_vector:
                logger.warning(f"사용자 심리 벡터 없음: {user_code}")
                return []
            
            # 후보자들의 심리 벡터 조회
            candidate_vectors = self.db.query(UserPsychologicalVector).filter(
                UserPsychologicalVector.user_code.in_(candidates)
            ).all()
            
            # 매칭 점수 계산
            matching_scores = []
            
            for candidate_vector in candidate_vectors:
                # 심리학적 매칭 점수 계산
                psychological_score = self._calculate_psychological_compatibility(
                    user_vector, candidate_vector
                )
                
                # 우선순위 항목 추가 점수
                priority_bonus = self._calculate_priority_bonus(user_code, candidate_vector.user_code)
                logger.info(f"[MATCHING_SCORE] 우선순위 보너스: {priority_bonus}")
                
                # 최종 점수 (심리학적 점수 70%, 우선순위 보너스 30%)
                total_score = (psychological_score * 0.7) + (priority_bonus * 0.3)
                logger.info(f"[MATCHING_SCORE] 최종 총점: {total_score} (min_score: {min_score})")
                
                if total_score >= min_score:
                    matching_scores.append({
                        'candidate_code': candidate_vector.user_code,
                        'total_score': total_score,
                        'psychological_score': psychological_score,
                        'priority_bonus': priority_bonus,
                        'psychological_breakdown': self._get_psychological_breakdown(user_vector, candidate_vector)
                    })
            
            # 점수순 정렬 및 상위 결과 반환
            matching_scores.sort(key=lambda x: x['total_score'], reverse=True)
            
            # 종합 매칭 점수 DB에 저장
            self._save_comprehensive_scores(user_code, matching_scores[:limit])
            
            return matching_scores[:limit]
            
        except Exception as e:
            logger.error(f"심리학적 매칭 실패: {e}")
            return []
    
    def _calculate_age(self, birthdate) -> int:
        """나이 계산"""
        if not birthdate:
            return 0
        return relativedelta(datetime.utcnow(), birthdate).years
    
    def _is_location_compatible(self, user_location: str, candidate_location: str) -> bool:
        """지역 호환성 확인"""
        if not user_location or not candidate_location:
            return True  # 지역 정보가 없으면 통과
        
        # 서울인 경우 같은 도시
        if user_location.startswith('서울'):
            return candidate_location.startswith('서울')
        
        # 다른 지역은 근처 도시 허용 (간단한 로직)
        # 실제로는 더 정교한 지역 매핑이 필요
        return True
    
    def _calculate_psychological_compatibility(self, user_vector: UserPsychologicalVector, candidate_vector: UserPsychologicalVector) -> float:
        """심리학적 호환성 점수 계산 (유사성, 상보성, 중간선호, 라이프스타일)"""
        try:
            import numpy as np
            
            # 사용자 벡터 파싱
            user_similarity = json.loads(user_vector.similarity_vector)
            user_complementarity = json.loads(user_vector.complementarity_vector)
            user_balance = json.loads(user_vector.balance_vector)
            user_lifestyle = json.loads(user_vector.lifestyle_vector)
            
            # 후보자 벡터 파싱
            candidate_similarity = json.loads(candidate_vector.similarity_vector)
            candidate_complementarity = json.loads(candidate_vector.complementarity_vector)
            candidate_balance = json.loads(candidate_vector.balance_vector)
            candidate_lifestyle = json.loads(candidate_vector.lifestyle_vector)
            
            # 1. 유사성 점수 (코사인 유사도)
            similarity_score = self._calculate_cosine_similarity(user_similarity, candidate_similarity)
            logger.info(f"[MATCHING_SCORE] 유사성 점수: {similarity_score}")
            
            # 2. 상보성 점수 (절대값 차이 기반)
            complementarity_score = self._calculate_complementarity_score(user_complementarity, candidate_complementarity)
            logger.info(f"[MATCHING_SCORE] 상보성 점수: {complementarity_score}")
            
            # 3. 중간선호 점수 (가우시안 함수 기반)
            balance_score = self._calculate_balance_score(user_balance, candidate_balance)
            logger.info(f"[MATCHING_SCORE] 중간선호 점수: {balance_score}")
            
            # 4. 라이프스타일 점수 (역함수 기반)
            lifestyle_score = self._calculate_lifestyle_score(user_lifestyle, candidate_lifestyle)
            logger.info(f"[MATCHING_SCORE] 라이프스타일 점수: {lifestyle_score}")
            
            # 가중치 적용 (기본값)
            weights = {
                'similarity': 0.4,      # 유사성 40%
                'complementarity': 0.3, # 상보성 30%
                'balance': 0.2,         # 중간선호 20%
                'lifestyle': 0.1        # 라이프스타일 10%
            }
            
            total_score = (
                similarity_score * weights['similarity'] +
                complementarity_score * weights['complementarity'] +
                balance_score * weights['balance'] +
                lifestyle_score * weights['lifestyle']
            )
            
            logger.info(f"[MATCHING_SCORE] 최종 심리학적 점수: {total_score}")
            return total_score
            
        except Exception as e:
            logger.error(f"심리학적 호환성 계산 실패: {e}")
            return 0.0
    
    def _calculate_priority_bonus(self, user_code: str, candidate_code: str) -> float:
        """우선순위 항목 추가 점수 계산"""
        try:
            # 사용자의 우선순위 항목
            user_preferences = self.db.query(UserIdealPreferences).filter(
                UserIdealPreferences.user_code == user_code
            ).all()
            
            # 후보자의 정보 조회
            candidate = self.db.query(Users).filter(Users.user_code == candidate_code).first()
            candidate_profile = self.db.query(UserProfiles).filter(
                UserProfiles.user_code == candidate_code
            ).first()
            
            if not candidate:
                return 0.0
            
            bonus_score = 0.0
            
            for preference in user_preferences:
                is_match = False
                
                # AGE 필드는 특별 처리
                if preference.field_code == 'AGE':
                    if candidate.birthdate:
                        candidate_age = self._calculate_age(candidate.birthdate)
                        is_match = self._check_age_match(preference.desired_code, candidate_age)
                else:
                    # 마스터 테이블 코드 → 실제 UserProfiles 컬럼명 매핑
                    profile_field = FIELD_CODE_TO_PROFILE_FIELD.get(preference.field_code, preference.field_code)
                    if candidate_profile and hasattr(candidate_profile, profile_field):
                        candidate_value = getattr(candidate_profile, profile_field, None)
                        is_match = (candidate_value == preference.desired_code)
                
                if is_match:
                    # 1순위는 더 높은 보너스
                    if preference.priority_order == 1:
                        bonus_score += 0.2
                    else:  # 2순위
                        bonus_score += 0.1
            
            return min(bonus_score, 0.3)  # 최대 0.3점
            
        except Exception as e:
            logger.error(f"우선순위 보너스 계산 실패: {e}")
            return 0.0
    
    def _check_age_match(self, desired_age_range: str, candidate_age: int) -> bool:
        """나이 조건 매칭 확인"""
        try:
            if '-' in desired_age_range:
                min_age_str, max_age_str = desired_age_range.split('-')
                min_age = int(min_age_str)
                max_age = int(max_age_str)
                return min_age <= candidate_age <= max_age
            else:
                # 단일 나이인 경우 ±2살 허용
                target_age = int(desired_age_range)
                return abs(candidate_age - target_age) <= 2
        except Exception as e:
            logger.error(f"나이 매칭 확인 실패: {e}")
            return False
    
    def _get_psychological_breakdown(self, user_vector: UserPsychologicalVector, candidate_vector: UserPsychologicalVector) -> Dict[str, float]:
        """심리학적 매칭 세부 분석"""
        try:
            import numpy as np
            
            # 사용자 벡터 파싱
            user_similarity = json.loads(user_vector.similarity_vector)
            user_complementarity = json.loads(user_vector.complementarity_vector)
            user_balance = json.loads(user_vector.balance_vector)
            user_lifestyle = json.loads(user_vector.lifestyle_vector)
            
            # 후보자 벡터 파싱
            candidate_similarity = json.loads(candidate_vector.similarity_vector)
            candidate_complementarity = json.loads(candidate_vector.complementarity_vector)
            candidate_balance = json.loads(candidate_vector.balance_vector)
            candidate_lifestyle = json.loads(candidate_vector.lifestyle_vector)
            
            breakdown = {
                'similarity_score': round(self._calculate_cosine_similarity(user_similarity, candidate_similarity), 3),
                'complementarity_score': round(self._calculate_complementarity_score(user_complementarity, candidate_complementarity), 3),
                'balance_score': round(self._calculate_balance_score(user_balance, candidate_balance), 3),
                'lifestyle_score': round(self._calculate_lifestyle_score(user_lifestyle, candidate_lifestyle), 3)
            }
            
            return breakdown
            
        except Exception as e:
            logger.error(f"심리학적 분석 실패: {e}")
            return {}
    
    def _calculate_cosine_similarity(self, vector_a: List[float], vector_b: List[float]) -> float:
        """코사인 유사도 계산"""
        try:
            import numpy as np
            a = np.array(vector_a)
            b = np.array(vector_b)
            
            dot_product = np.dot(a, b)
            norm_a = np.linalg.norm(a)
            norm_b = np.linalg.norm(b)
            
            if norm_a == 0 or norm_b == 0:
                return 0.0
            
            return dot_product / (norm_a * norm_b)
            
        except Exception as e:
            logger.error(f"코사인 유사도 계산 실패: {e}")
            return 0.0
    
    def _calculate_complementarity_score(self, vector_a: List[float], vector_b: List[float]) -> float:
        """상보성 점수 계산 (절대값 차이 기반)"""
        try:
            import numpy as np
            a = np.array(vector_a)
            b = np.array(vector_b)
            
            # 절대값 차이 계산
            diff = np.abs(a - b)
            
            # 차이가 클수록 높은 상보성 (0-1 스케일로 정규화)
            # 수정: max_possible_diff를 1.0으로 변경 (0-1 스케일 기준)
            max_possible_diff = 1.0  # 0-1 스케일에서 최대 차이
            complementarity = np.mean(diff) / max_possible_diff
            
            # 최소 점수 보장 (차이가 없어도 0.3점)
            return max(complementarity, 0.3)
            
        except Exception as e:
            logger.error(f"상보성 점수 계산 실패: {e}")
            return 0.3  # 기본값
    
    def _calculate_balance_score(self, vector_a: List[float], vector_b: List[float]) -> float:
        """중간선호 점수 계산 (가우시안 함수 기반)"""
        try:
            import numpy as np
            
            # 두 벡터의 합계 계산
            sum_a = sum(vector_a)
            sum_b = sum(vector_b)
            
            # 목표 합계를 현재 데이터에 맞게 조정 (0-1 스케일, 5개 요소)
            target_sum = 2.5  # 0.5 * 5개 요소
            
            # 허용 오차 증가
            tolerance = 5.0
            
            # 가우시안 함수로 점수 계산
            sigma = tolerance / 3  # 표준편차
            score_a = np.exp(-((sum_a - target_sum) ** 2) / (2 * sigma ** 2))
            score_b = np.exp(-((sum_b - target_sum) ** 2) / (2 * sigma ** 2))
            
            # 평균 점수 (최소 0.3점 보장)
            score = (score_a + score_b) / 2
            return max(score, 0.3)
            
        except Exception as e:
            logger.error(f"중간선호 점수 계산 실패: {e}")
            return 0.3  # 기본값
    
    def _calculate_lifestyle_score(self, vector_a: List[float], vector_b: List[float]) -> float:
        """라이프스타일 점수 계산 (역함수 기반)"""
        try:
            import numpy as np
            a = np.array(vector_a)
            b = np.array(vector_b)
            
            # 유클리드 거리 계산
            distance = np.linalg.norm(a - b)
            
            # 역함수로 변환 (거리가 작을수록 높은 점수)
            max_distance = np.sqrt(len(a) * 1)  # 0-1 스케일 기준으로 수정
            score = 1.0 / (1.0 + distance / max_distance)
            
            # 최소 점수 보장
            return max(score, 0.3)
            
        except Exception as e:
            logger.error(f"라이프스타일 점수 계산 실패: {e}")
            return 0.3  # 기본값
    
    def _save_comprehensive_scores(self, user_code: str, matching_results: List[Dict]):
        """종합 매칭 점수 DB에 저장"""
        try:
            for result in matching_results:
                # 기존 점수 확인
                existing_score = self.db.query(ComprehensiveMatchingScore).filter(
                    and_(
                        ComprehensiveMatchingScore.user_code == user_code,
                        ComprehensiveMatchingScore.candidate_code == result['candidate_code']
                    )
                ).first()
                
                if existing_score:
                    # 기존 점수 업데이트
                    existing_score.similarity_score = result['psychological_breakdown'].get('similarity_score', 0.0)
                    existing_score.complementarity_score = result['psychological_breakdown'].get('complementarity_score', 0.0)
                    existing_score.balance_score = result['psychological_breakdown'].get('balance_score', 0.0)
                    existing_score.lifestyle_score = result['psychological_breakdown'].get('lifestyle_score', 0.0)
                    existing_score.total_score = result['total_score']
                    existing_score.updated_at = datetime.utcnow()
                else:
                    # 새로운 점수 생성
                    new_score = ComprehensiveMatchingScore(
                        user_code=user_code,
                        candidate_code=result['candidate_code'],
                        similarity_score=result['psychological_breakdown'].get('similarity_score', 0.0),
                        complementarity_score=result['psychological_breakdown'].get('complementarity_score', 0.0),
                        balance_score=result['psychological_breakdown'].get('balance_score', 0.0),
                        lifestyle_score=result['psychological_breakdown'].get('lifestyle_score', 0.0),
                        total_score=result['total_score']
                    )
                    self.db.add(new_score)
            
            self.db.commit()
            
        except Exception as e:
            logger.error(f"종합 매칭 점수 저장 실패: {e}")
            self.db.rollback()
    
    def get_matching_statistics(self) -> Dict[str, Any]:
        """매칭 통계 조회"""
        try:
            # 최근 30일 매칭 통계 (간단한 통계)
            start_date = datetime.utcnow() - timedelta(days=30)
            
            # 설문 답변 통계
            total_answers = self.db.query(UserSurveyAnswer).filter(
                UserSurveyAnswer.created_at >= start_date
            ).count()
            
            unique_users = self.db.query(UserSurveyAnswer.user_code).filter(
                UserSurveyAnswer.created_at >= start_date
            ).distinct().count()
            
            return {
                "total_answers": total_answers,
                "unique_users": unique_users,
                "average_answers_per_user": round(total_answers / unique_users, 2) if unique_users > 0 else 0
            }
            
        except Exception as e:
            logger.error(f"매칭 통계 조회 실패: {e}")
            return {} 