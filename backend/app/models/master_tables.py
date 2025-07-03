from sqlalchemy import Column, String, Boolean, Integer
from app.utility.database import Base

# ============================================================================
# 자녀 상태 타입 마스터 테이블
# ============================================================================
class ChildrenStatusTypes(Base):
    __tablename__ = "children_status_types"

    children_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 학력 레벨 마스터 테이블
# ============================================================================
class EducationLevels(Base):
    __tablename__ = "education_levels"

    education_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 소득 레벨 마스터 테이블
# ============================================================================
class IncomeLevels(Base):
    __tablename__ = "income_levels"

    income_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 종교 타입 마스터 테이블
# ============================================================================
class ReligionTypes(Base):
    __tablename__ = "religion_types"

    religion_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 음주 타입 마스터 테이블
# ============================================================================
class DrinkingTypes(Base):
    __tablename__ = "drinking_types"

    drinking_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 흡연 타입 마스터 테이블
# ============================================================================
class SmokingTypes(Base):
    __tablename__ = "smoking_types"

    smoking_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 결혼 상태 타입 마스터 테이블
# ============================================================================
class MaritalStatusTypes(Base):
    __tablename__ = "marital_status_types"

    status_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 직업군 마스터 테이블
# ============================================================================
class JobCategories(Base):
    __tablename__ = "job_categories"

    job_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 지역 마스터 테이블 (location_regions → location_types로 변경)
# ============================================================================
class LocationTypes(Base):
    __tablename__ = "location_types"

    location_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)

# ============================================================================
# 키 범위 마스터 테이블 (새로 추가)
# ============================================================================
class HeightRanges(Base):
    __tablename__ = "height_ranges"

    height_code = Column(String(10), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    min_height = Column(Integer)
    max_height = Column(Integer)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

# ============================================================================
# 몸무게 범위 마스터 테이블 (새로 추가)
# ============================================================================
class WeightRanges(Base):
    __tablename__ = "weight_ranges"

    weight_code = Column(String(10), primary_key=True, index=True)
    display_name = Column(String(50), nullable=False)
    min_weight = Column(Integer)
    max_weight = Column(Integer)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

# ============================================================================
# 이상형 우선순위 항목 마스터 테이블 (새로 추가)
# ============================================================================
class IdealPriorityTypes(Base):
    __tablename__ = "ideal_priority_types"

    priority_code = Column(String(50), primary_key=True, index=True)
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0) 