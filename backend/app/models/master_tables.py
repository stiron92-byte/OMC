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
# 지역 마스터 테이블
# ============================================================================
class LocationRegions(Base):
    __tablename__ = "location_regions"

    region_code = Column(String(20), primary_key=True, index=True)
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0) 