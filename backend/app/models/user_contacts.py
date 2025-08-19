from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP, Text, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import json

class UserContacts(Base):
    """사용자 연락처 정보 테이블"""
    __tablename__ = "user_contacts"

    id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(8), ForeignKey("users.user_code", ondelete="CASCADE"), nullable=False, index=True)
    
    # 연락처 정보 (JSON 형태로 저장)
    contacts_data = Column(Text, nullable=False)  # JSON 형태의 연락처 데이터
    
    # 연락처 해시 (매칭 시 빠른 검색을 위해)
    contacts_hash = Column(String(64), nullable=False, index=True)
    
    # 권한 상태
    is_active = Column(String(1), default='Y', nullable=False)  # Y: 활성, N: 비활성
    
    # 타임스탬프
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # Constraints
    __table_args__ = (
        Index('idx_user_contacts_user_code', 'user_code'),
        Index('idx_user_contacts_hash', 'contacts_hash'),
        Index('idx_user_contacts_active', 'is_active'),
    )

    # Relationships
    user = relationship("Users", back_populates="contacts")

    def __repr__(self):
        return f"<UserContacts(id={self.id}, user_code='{self.user_code}')>"

    def get_contacts_list(self):
        """연락처 데이터를 파싱하여 리스트로 반환"""
        try:
            return json.loads(self.contacts_data)
        except (json.JSONDecodeError, TypeError):
            return []

    def set_contacts_list(self, contacts_list):
        """연락처 리스트를 JSON으로 저장"""
        self.contacts_data = json.dumps(contacts_list, ensure_ascii=False)
        # 해시 생성 (간단한 해시 함수 사용)
        self.contacts_hash = self._generate_contacts_hash(contacts_list)

    def _generate_contacts_hash(self, contacts_list):
        """연락처 리스트의 해시 생성"""
        import hashlib
        # 전화번호만 추출하여 정렬 후 해시 생성
        phone_numbers = []
        for contact in contacts_list:
            if isinstance(contact, dict) and 'phoneNumbers' in contact:
                for phone in contact['phoneNumbers']:
                    if isinstance(phone, dict) and 'number' in phone:
                        # 전화번호 정규화 (숫자만 추출)
                        normalized = ''.join(filter(str.isdigit, phone['number']))
                        if normalized:
                            phone_numbers.append(normalized)
        
        # 정렬 후 해시 생성
        phone_numbers.sort()
        hash_input = '|'.join(phone_numbers)
        return hashlib.sha256(hash_input.encode()).hexdigest()
