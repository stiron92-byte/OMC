"""
연락처 기반 지인 매칭 배제 서비스
"""
from typing import List, Set, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
import json
import logging
import hashlib
from datetime import datetime

from app.models.users import Users
from app.models.user_contacts import UserContacts

logger = logging.getLogger(__name__)

class ContactMatchingService:
    """연락처 기반 지인 매칭 배제 서비스"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def save_user_contacts(self, user_code: str, contacts_data: List[dict]) -> bool:
        """사용자 연락처 정보 저장"""
        try:
            # 기존 연락처 정보 확인
            existing_contact = self.db.query(UserContacts).filter(
                and_(
                    UserContacts.user_code == user_code,
                    UserContacts.is_active == 'Y'
                )
            ).first()
            
            if existing_contact:
                # 기존 데이터 업데이트
                existing_contact.set_contacts_list(contacts_data)
                existing_contact.updated_at = datetime.utcnow()
            else:
                # 새로운 데이터 생성
                new_contact = UserContacts(user_code=user_code)
                new_contact.set_contacts_list(contacts_data)
                self.db.add(new_contact)
            
            self.db.commit()
            logger.info(f"연락처 정보 저장 완료: {user_code}, 연락처 수: {len(contacts_data)}")
            return True
            
        except Exception as e:
            logger.error(f"연락처 정보 저장 실패: {e}")
            self.db.rollback()
            return False
    
    def get_known_contacts(self, user_code: str) -> Set[str]:
        """사용자의 지인 전화번호 목록 반환"""
        try:
            user_contact = self.db.query(UserContacts).filter(
                and_(
                    UserContacts.user_code == user_code,
                    UserContacts.is_active == 'Y'
                )
            ).first()
            
            if not user_contact:
                return set()
            
            contacts_list = user_contact.get_contacts_list()
            known_phone_numbers = set()
            
            for contact in contacts_list:
                if isinstance(contact, dict) and 'phoneNumbers' in contact:
                    for phone in contact['phoneNumbers']:
                        if isinstance(phone, dict) and 'number' in phone:
                            # 전화번호 정규화 (숫자만 추출)
                            normalized = ''.join(filter(str.isdigit, phone['number']))
                            if normalized:
                                known_phone_numbers.add(normalized)
            
            logger.info(f"지인 전화번호 수: {user_code} -> {len(known_phone_numbers)}개")
            return known_phone_numbers
            
        except Exception as e:
            logger.error(f"지인 전화번호 조회 실패: {e}")
            return set()
    
    def find_known_users(self, user_code: str) -> Set[str]:
        """사용자의 지인 중 앱 사용자 목록 반환"""
        try:
            known_phone_numbers = self.get_known_contacts(user_code)
            if not known_phone_numbers:
                return set()
            
            # 전화번호로 등록된 사용자들 조회
            known_users = self.db.query(Users.user_code).filter(
                and_(
                    Users.phone_number.in_(list(known_phone_numbers)),
                    Users.user_code != user_code  # 자기 자신 제외
                )
            ).all()
            
            known_user_codes = {user.user_code for user in known_users}
            logger.info(f"지인 앱 사용자 수: {user_code} -> {len(known_user_codes)}명")
            
            return known_user_codes
            
        except Exception as e:
            logger.error(f"지인 앱 사용자 조회 실패: {e}")
            return set()
    
    def exclude_known_contacts_from_matching(self, user_code: str, candidates: List[str]) -> List[str]:
        """매칭 후보자에서 지인 제외"""
        try:
            known_user_codes = self.find_known_users(user_code)
            if not known_user_codes:
                return candidates
            
            # 지인 제외
            filtered_candidates = [candidate for candidate in candidates if candidate not in known_user_codes]
            
            excluded_count = len(candidates) - len(filtered_candidates)
            if excluded_count > 0:
                logger.info(f"지인 매칭 배제: {user_code} -> {excluded_count}명 제외됨")
            
            return filtered_candidates
            
        except Exception as e:
            logger.error(f"지인 매칭 배제 실패: {e}")
            return candidates
    
    def get_contact_statistics(self, user_code: str) -> dict:
        """연락처 통계 정보 반환"""
        try:
            user_contact = self.db.query(UserContacts).filter(
                and_(
                    UserContacts.user_code == user_code,
                    UserContacts.is_active == 'Y'
                )
            ).first()
            
            if not user_contact:
                return {
                    "total_contacts": 0,
                    "total_phone_numbers": 0,
                    "known_app_users": 0,
                    "last_updated": None
                }
            
            contacts_list = user_contact.get_contacts_list()
            known_phone_numbers = self.get_known_contacts(user_code)
            known_user_codes = self.find_known_users(user_code)
            
            return {
                "total_contacts": len(contacts_list),
                "total_phone_numbers": len(known_phone_numbers),
                "known_app_users": len(known_user_codes),
                "last_updated": user_contact.updated_at.isoformat() if user_contact.updated_at else None
            }
            
        except Exception as e:
            logger.error(f"연락처 통계 조회 실패: {e}")
            return {}
    
    def deactivate_contacts(self, user_code: str) -> bool:
        """사용자 연락처 정보 비활성화"""
        try:
            user_contact = self.db.query(UserContacts).filter(
                and_(
                    UserContacts.user_code == user_code,
                    UserContacts.is_active == 'Y'
                )
            ).first()
            
            if user_contact:
                user_contact.is_active = 'N'
                user_contact.updated_at = datetime.utcnow()
                self.db.commit()
                logger.info(f"연락처 정보 비활성화 완료: {user_code}")
                return True
            
            return False
            
        except Exception as e:
            logger.error(f"연락처 정보 비활성화 실패: {e}")
            self.db.rollback()
            return False
