"""
심리학적 매칭 서비스 - 유사성, 상보성, 중간선호, 라이프스타일 매칭
"""
from typing import List, Dict, Optional, Tuple, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, desc, asc
import json
import logging
import numpy as np
from datetime import datetime, timedelta
from dateutil.relativedelta import relativedelta

from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_ideal_preferences import UserIdealPreferences
from app.models.flexible_survey import (
    UserSurveyAnswer, UserPsychologicalVector, MatchingRuleConfig,
    ComprehensiveMatchingScore, UserRecommendationCache
)

logger = logging.getLogger(__name__)

class PsychologicalMatchingService:
    """
    심리학적 매칭 서비스
    4가지 매칭 규칙을 적용하여 종합 매칭 점수 계산
    1. 유사성 (Similarity): 질문 1-6
    2. 상보성 (Complementarity): 질문 7-10  
    3. 중간선호 (Balance): 질문 11-14
    4. 라이프스타일 (Lifestyle): 질문 15-20
    """
    
    def __init__(self, db: Session):
        self.db = db
        self._cache_ttl = 3600  # 1시간 캐시
        
        # 기본 가중치 설정
        self.default_weights = {
            'similarity': 0.4,      # 유사성 40%
            'complementarity': 0.3, # 상보성 30%
            'balance': 0.2,         # 중간선호 20%
            'lifestyle': 0.1        # 라이프스타일 10%
        }
        
        # 중간선호 규칙 설정
        self.balance_config = {
            'target': 10.0,         # 목표 합계
            'tolerance': 2.0        # 허용 오차
        }
        
    def find_top_recommendations(self, user_code: str, limit: int = 5, min_score: float = 0.3) -> List[Dict]:
        """사용자별 상위 추천 후보자 찾기"""
        try:
            # 캐시된 추천 결과 확인
            cached_recommendations = self._get_cached_recommendations(user_code)
            if cached_recommendations:
                return cached_recommendations[:limit]
            
            # 사용자 심리 벡터 확인
            user_vector = self._get_user_psychological_vector(user_code)
            if not user_vector:
                logger.warning(f"사용자 심리 벡터 없음: {user_code}")
                return []
            
            # 모든 후보자와의 매칭 점수 계산
            all_candidates = self._get_all_candidates(user_code)
            if not all_candidates:
                logger.info("매칭 가능한 후보자가 없습니다.")
                return []
            
            # 매칭 점수 계산
            matching_scores = []
            for candidate in all_candidates:
                candidate_vector = self._get_user_psychological_vector(candidate.user_code)
                if not candidate_vector:
                    continue
                
                # 종합 매칭 점수 계산
                comprehensive_score = self._calculate_comprehensive_score(
                    user_code, candidate.user_code, user_vector, candidate_vector
                )
                
                if comprehensive_score['total_score'] >= min_score:
                    matching_scores.append({
                        'candidate_code': candidate.user_code,
                        'candidate_name': candidate.name,
                        'total_score': comprehensive_score['total_score'],
                        'similarity_score': comprehensive_score['similarity_score'],
                        'complementarity_score': comprehensive_score['complementarity_score'],
                        'balance_score': comprehensive_score['balance_score'],
                        'lifestyle_score': comprehensive_score['lifestyle_score'],
                        'breakdown': comprehensive_score['breakdown']
                    })
            
            # 점수순 정렬
            matching_scores.sort(key=lambda x: x['total_score'], reverse=True)
            
            # 상위 결과만 반환
            top_recommendations = matching_scores[:limit]
            
            # 캐시에 저장
            self._save_recommendations_cache(user_code, top_recommendations)
            
            # DB에 종합 매칭 점수 저장
            self._save_comprehensive_scores(user_code, matching_scores)
            
            return top_recommendations
            
        except Exception as e:
            logger.error(f"심리학적 매칭 실패: {e}")
            return []
    
    def _calculate_comprehensive_score(self, user_code: str, candidate_code: str, 
                                     user_vector: UserPsychologicalVector, 
                                     candidate_vector: UserPsychologicalVector) -> Dict:
        """종합 매칭 점수 계산"""
        try:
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
            
            # 1. 유사성 점수 계산 (질문 1-6)
            similarity_score, similarity_breakdown = self._calculate_similarity_score(
                user_similarity, candidate_similarity
            )
            
            # 2. 상보성 점수 계산 (질문 7-10)
            complementarity_score, complementarity_breakdown = self._calculate_complementarity_score(
                user_complementarity, candidate_complementarity
            )
            
            # 3. 중간선호 점수 계산 (질문 11-14)
            balance_score, balance_breakdown = self._calculate_balance_score(
                user_balance, candidate_balance
            )
            
            # 4. 라이프스타일 점수 계산 (질문 15-20)
            lifestyle_score, lifestyle_breakdown = self._calculate_lifestyle_score(
                user_lifestyle, candidate_lifestyle
            )
            
            # 가중치 적용하여 종합 점수 계산
            weights = self._get_matching_weights()
            total_score = (
                weights['similarity'] * similarity_score +
                weights['complementarity'] * complementarity_score +
                weights['balance'] * balance_score +
                weights['lifestyle'] * lifestyle_score
            )
            
            return {
                'total_score': round(total_score, 4),
                'similarity_score': round(similarity_score, 4),
                'complementarity_score': round(complementarity_score, 4),
                'balance_score': round(balance_score, 4),
                'lifestyle_score': round(lifestyle_score, 4),
                'breakdown': {
                    'similarity': similarity_breakdown,
                    'complementarity': complementarity_breakdown,
                    'balance': balance_breakdown,
                    'lifestyle': lifestyle_breakdown
                }
            }
            
        except Exception as e:
            logger.error(f"종합 점수 계산 실패: {e}")
            return {
                'total_score': 0.0,
                'similarity_score': 0.0,
                'complementarity_score': 0.0,
                'balance_score': 0.0,
                'lifestyle_score': 0.0,
                'breakdown': {}
            }
    
    def _calculate_similarity_score(self, user_vector: List[float], candidate_vector: List[float]) -> Tuple[float, Dict]:
        """유사성 점수 계산 (코사인 유사도)"""
        try:
            if len(user_vector) != len(candidate_vector):
                return 0.0, {}
            
            # 코사인 유사도 계산
            user_array = np.array(user_vector)
            candidate_array = np.array(candidate_vector)
            
            # 정규화
            user_norm = np.linalg.norm(user_array)
            candidate_norm = np.linalg.norm(candidate_array)
            
            if user_norm == 0 or candidate_norm == 0:
                return 0.0, {}
            
            cosine_similarity = np.dot(user_array, candidate_array) / (user_norm * candidate_norm)
            
            # 0-1 범위로 정규화 (코사인 유사도는 -1~1 범위)
            similarity_score = (cosine_similarity + 1) / 2
            
            # 질문별 세부 분석
            breakdown = {}
            for i, (u, c) in enumerate(zip(user_vector, candidate_vector)):
                question_similarity = 1 - abs(u - c) / 2  # 0-1 범위
                breakdown[f'q{i+1}'] = round(question_similarity, 3)
            
            return round(similarity_score, 4), breakdown
            
        except Exception as e:
            logger.error(f"유사성 점수 계산 실패: {e}")
            return 0.0, {}
    
    def _calculate_complementarity_score(self, user_vector: List[float], candidate_vector: List[float]) -> Tuple[float, Dict]:
        """상보성 점수 계산 (차이가 클수록 높은 점수)"""
        try:
            if len(user_vector) != len(candidate_vector):
                return 0.0, {}
            
            # 차이의 절댓값 계산
            differences = [abs(u - c) for u, c in zip(user_vector, candidate_vector)]
            
            # 0-2 범위를 0-1 범위로 정규화 (3지선다이므로 최대 차이는 2)
            complementarity_scores = [diff / 2 for diff in differences]
            
            # 평균 상보성 점수
            avg_complementarity = np.mean(complementarity_scores)
            
            # 질문별 세부 분석
            breakdown = {}
            for i, score in enumerate(complementarity_scores):
                breakdown[f'q{i+7}'] = round(score, 3)  # 질문 7-10
            
            return round(avg_complementarity, 4), breakdown
            
        except Exception as e:
            logger.error(f"상보성 점수 계산 실패: {e}")
            return 0.0, {}
    
    def _calculate_balance_score(self, user_vector: List[float], candidate_vector: List[float]) -> Tuple[float, Dict]:
        """중간선호 점수 계산 (합이 목표 범위에 있을 때 높은 점수)"""
        try:
            if len(user_vector) != len(candidate_vector):
                return 0.0, {}
            
            # 각 질문별 합계 계산
            question_sums = [u + c for u, c in zip(user_vector, candidate_vector)]
            
            # 목표 범위 설정
            target = self.balance_config['target']
            tolerance = self.balance_config['tolerance']
            
            # 가우시안 함수로 점수 계산
            balance_scores = []
            for q_sum in question_sums:
                # 목표에서 멀어질수록 점수 감소
                distance = abs(q_sum - target)
                if distance <= tolerance:
                    # 허용 범위 내: 높은 점수
                    score = 1.0
                else:
                    # 허용 범위 밖: 거리에 따라 점수 감소
                    score = np.exp(-((distance - tolerance) ** 2) / 2)
                balance_scores.append(score)
            
            # 평균 중간선호 점수
            avg_balance = np.mean(balance_scores)
            
            # 질문별 세부 분석
            breakdown = {}
            for i, (q_sum, score) in enumerate(zip(question_sums, balance_scores)):
                breakdown[f'q{i+11}'] = {
                    'sum': round(q_sum, 1),
                    'score': round(score, 3)
                }  # 질문 11-14
            
            return round(avg_balance, 4), breakdown
            
        except Exception as e:
            logger.error(f"중간선호 점수 계산 실패: {e}")
            return 0.0, {}
    
    def _calculate_lifestyle_score(self, user_vector: List[float], candidate_vector: List[float]) -> Tuple[float, Dict]:
        """라이프스타일 점수 계산 (차이가 작을수록 높은 점수)"""
        try:
            if len(user_vector) != len(candidate_vector):
                return 0.0, {}
            
            # 차이의 절댓값 계산
            differences = [abs(u - c) for u, c in zip(user_vector, candidate_vector)]
            
            # 차이가 작을수록 높은 점수 (1 / (1 + 차이))
            lifestyle_scores = [1 / (1 + diff) for diff in differences]
            
            # 평균 라이프스타일 점수
            avg_lifestyle = np.mean(lifestyle_scores)
            
            # 질문별 세부 분석
            breakdown = {}
            for i, score in enumerate(lifestyle_scores):
                breakdown[f'q{i+15}'] = round(score, 3)  # 질문 15-20
            
            return round(avg_lifestyle, 4), breakdown
            
        except Exception as e:
            logger.error(f"라이프스타일 점수 계산 실패: {e}")
            return 0.0, {}
    
    def _get_user_psychological_vector(self, user_code: str) -> Optional[UserPsychologicalVector]:
        """사용자 심리 벡터 조회"""
        try:
            return self.db.query(UserPsychologicalVector).filter(
                UserPsychologicalVector.user_code == user_code
            ).first()
        except Exception as e:
            logger.error(f"심리 벡터 조회 실패: {e}")
            return None
    
    def _get_all_candidates(self, user_code: str) -> List[Users]:
        """모든 후보자 조회 (심리 벡터가 있는 사용자)"""
        try:
            # 심리 벡터가 있는 사용자들 조회
            vector_users = self.db.query(UserPsychologicalVector.user_code).all()
            candidate_codes = [u[0] for u in vector_users if u[0] != user_code]
            
            if not candidate_codes:
                return []
            
            # 사용자 정보 조회
            candidates = self.db.query(Users).filter(
                and_(
                    Users.user_code.in_(candidate_codes),
                    Users.is_dormant == False
                )
            ).all()
            
            return candidates
            
        except Exception as e:
            logger.error(f"후보자 조회 실패: {e}")
            return []
    
    def _get_matching_weights(self) -> Dict[str, float]:
        """매칭 가중치 조회"""
        try:
            # DB에서 설정된 가중치 조회
            configs = self.db.query(MatchingRuleConfig).filter(
                MatchingRuleConfig.is_active == True
            ).all()
            
            weights = self.default_weights.copy()
            
            for config in configs:
                if config.rule_name in weights:
                    weights[config.rule_name] = config.weight
            
            return weights
            
        except Exception as e:
            logger.error(f"매칭 가중치 조회 실패: {e}")
            return self.default_weights
    
    def _get_cached_recommendations(self, user_code: str) -> Optional[List[Dict]]:
        """캐시된 추천 결과 조회"""
        try:
            cache = self.db.query(UserRecommendationCache).filter(
                and_(
                    UserRecommendationCache.user_code == user_code,
                    UserRecommendationCache.expires_at > datetime.now()
                )
            ).first()
            
            if cache:
                return json.loads(cache.recommendations)
            
            return None
            
        except Exception as e:
            logger.error(f"캐시 조회 실패: {e}")
            return None
    
    def _save_recommendations_cache(self, user_code: str, recommendations: List[Dict]):
        """추천 결과 캐시 저장"""
        try:
            # 기존 캐시 삭제
            self.db.query(UserRecommendationCache).filter(
                UserRecommendationCache.user_code == user_code
            ).delete()
            
            # 새 캐시 저장
            cache = UserRecommendationCache(
                user_code=user_code,
                recommendations=json.dumps(recommendations),
                expires_at=datetime.now() + timedelta(hours=1)
            )
            
            self.db.add(cache)
            self.db.commit()
            
        except Exception as e:
            logger.error(f"캐시 저장 실패: {e}")
            self.db.rollback()
    
    def _save_comprehensive_scores(self, user_code: str, matching_scores: List[Dict]):
        """종합 매칭 점수 DB 저장"""
        try:
            for score_data in matching_scores:
                # 기존 점수 삭제
                self.db.query(ComprehensiveMatchingScore).filter(
                    and_(
                        ComprehensiveMatchingScore.user_code == user_code,
                        ComprehensiveMatchingScore.candidate_code == score_data['candidate_code']
                    )
                ).delete()
                
                # 새 점수 저장
                comprehensive_score = ComprehensiveMatchingScore(
                    user_code=user_code,
                    candidate_code=score_data['candidate_code'],
                    similarity_score=score_data['similarity_score'],
                    complementarity_score=score_data['complementarity_score'],
                    balance_score=score_data['balance_score'],
                    lifestyle_score=score_data['lifestyle_score'],
                    total_score=score_data['total_score'],
                    similarity_breakdown=json.dumps(score_data['breakdown']['similarity']),
                    complementarity_breakdown=json.dumps(score_data['breakdown']['complementarity']),
                    balance_breakdown=json.dumps(score_data['breakdown']['balance']),
                    lifestyle_breakdown=json.dumps(score_data['breakdown']['lifestyle'])
                )
                
                self.db.add(comprehensive_score)
            
            self.db.commit()
            
        except Exception as e:
            logger.error(f"종합 점수 저장 실패: {e}")
            self.db.rollback()
    
    def get_matching_statistics(self) -> Dict[str, Any]:
        """매칭 통계 조회"""
        try:
            # 최근 30일 매칭 통계
            start_date = datetime.now() - timedelta(days=30)
            
            total_matches = self.db.query(ComprehensiveMatchingScore).filter(
                ComprehensiveMatchingScore.created_at >= start_date
            ).count()
            
            successful_matches = self.db.query(ComprehensiveMatchingScore).filter(
                and_(
                    ComprehensiveMatchingScore.created_at >= start_date,
                    ComprehensiveMatchingScore.was_matched == True
                )
            ).count()
            
            avg_total_score = self.db.query(func.avg(ComprehensiveMatchingScore.total_score)).filter(
                ComprehensiveMatchingScore.created_at >= start_date
            ).scalar() or 0.0
            
            avg_similarity = self.db.query(func.avg(ComprehensiveMatchingScore.similarity_score)).filter(
                ComprehensiveMatchingScore.created_at >= start_date
            ).scalar() or 0.0
            
            avg_complementarity = self.db.query(func.avg(ComprehensiveMatchingScore.complementarity_score)).filter(
                ComprehensiveMatchingScore.created_at >= start_date
            ).scalar() or 0.0
            
            avg_balance = self.db.query(func.avg(ComprehensiveMatchingScore.balance_score)).filter(
                ComprehensiveMatchingScore.created_at >= start_date
            ).scalar() or 0.0
            
            avg_lifestyle = self.db.query(func.avg(ComprehensiveMatchingScore.lifestyle_score)).filter(
                ComprehensiveMatchingScore.created_at >= start_date
            ).scalar() or 0.0
            
            return {
                "total_matches": total_matches,
                "successful_matches": successful_matches,
                "success_rate": (successful_matches / total_matches * 100) if total_matches > 0 else 0,
                "average_scores": {
                    "total": round(avg_total_score, 4),
                    "similarity": round(avg_similarity, 4),
                    "complementarity": round(avg_complementarity, 4),
                    "balance": round(avg_balance, 4),
                    "lifestyle": round(avg_lifestyle, 4)
                }
            }
            
        except Exception as e:
            logger.error(f"매칭 통계 조회 실패: {e}")
            return {} 