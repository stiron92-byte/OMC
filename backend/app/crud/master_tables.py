from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy import func
from app.models.master_tables import (
    ChildrenStatusTypes, ReligionTypes, DrinkingTypes, SmokingTypes,
    MaritalStatusTypes, EducationLevels, IncomeLevels, JobCategories, LocationTypes,
    HeightRanges, WeightRanges, IdealPriorityTypes
)
from app.schemas.master_tables import (
    ChildrenStatusType, ReligionType, DrinkingType, SmokingType,
    MaritalStatusType, EducationLevel, IncomeLevel, JobCategory, LocationType,
    HeightRange, WeightRange, IdealPriorityType
)

# ============================================================================
# 자녀 상태 타입 마스터 테이블 CRUD
# ============================================================================
def get_children_status_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[ChildrenStatusTypes]:
    """자녀 상태 타입 목록 조회"""
    query = db.query(ChildrenStatusTypes)
    if active_only:
        query = query.filter(ChildrenStatusTypes.is_active == True)
    return query.order_by(ChildrenStatusTypes.sort_order).offset(skip).limit(limit).all()

def get_children_status_type(db: Session, children_code: str) -> Optional[ChildrenStatusTypes]:
    """자녀 상태 타입 단일 조회"""
    return db.query(ChildrenStatusTypes).filter(ChildrenStatusTypes.children_code == children_code).first()

# ============================================================================
# 학력 레벨 마스터 테이블 CRUD
# ============================================================================
def get_education_levels(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[EducationLevels]:
    """학력 레벨 목록 조회"""
    query = db.query(EducationLevels)
    if active_only:
        query = query.filter(EducationLevels.is_active == True)
    return query.order_by(EducationLevels.sort_order).offset(skip).limit(limit).all()

def get_education_level(db: Session, education_code: str) -> Optional[EducationLevels]:
    """학력 레벨 단일 조회"""
    return db.query(EducationLevels).filter(EducationLevels.education_code == education_code).first()

# ============================================================================
# 소득 레벨 마스터 테이블 CRUD
# ============================================================================
def get_income_levels(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[IncomeLevels]:
    """소득 레벨 목록 조회"""
    query = db.query(IncomeLevels)
    if active_only:
        query = query.filter(IncomeLevels.is_active == True)
    return query.order_by(IncomeLevels.sort_order).offset(skip).limit(limit).all()

def get_income_level(db: Session, income_code: str) -> Optional[IncomeLevels]:
    """소득 레벨 단일 조회"""
    return db.query(IncomeLevels).filter(IncomeLevels.income_code == income_code).first()

# ============================================================================
# 종교 타입 마스터 테이블 CRUD
# ============================================================================
def get_religion_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[ReligionTypes]:
    """종교 타입 목록 조회"""
    query = db.query(ReligionTypes)
    if active_only:
        query = query.filter(ReligionTypes.is_active == True)
    return query.order_by(ReligionTypes.sort_order).offset(skip).limit(limit).all()

def get_religion_type(db: Session, religion_code: str) -> Optional[ReligionTypes]:
    """종교 타입 단일 조회"""
    return db.query(ReligionTypes).filter(ReligionTypes.religion_code == religion_code).first()

# ============================================================================
# 음주 타입 마스터 테이블 CRUD
# ============================================================================
def get_drinking_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[DrinkingTypes]:
    """음주 타입 목록 조회"""
    query = db.query(DrinkingTypes)
    if active_only:
        query = query.filter(DrinkingTypes.is_active == True)
    return query.order_by(DrinkingTypes.sort_order).offset(skip).limit(limit).all()

def get_drinking_type(db: Session, drinking_code: str) -> Optional[DrinkingTypes]:
    """음주 타입 단일 조회"""
    return db.query(DrinkingTypes).filter(DrinkingTypes.drinking_code == drinking_code).first()

# ============================================================================
# 흡연 타입 마스터 테이블 CRUD
# ============================================================================
def get_smoking_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[SmokingTypes]:
    """흡연 타입 목록 조회"""
    query = db.query(SmokingTypes)
    if active_only:
        query = query.filter(SmokingTypes.is_active == True)
    return query.order_by(SmokingTypes.sort_order).offset(skip).limit(limit).all()

def get_smoking_type(db: Session, smoking_code: str) -> Optional[SmokingTypes]:
    """흡연 타입 단일 조회"""
    return db.query(SmokingTypes).filter(SmokingTypes.smoking_code == smoking_code).first()

# ============================================================================
# 결혼 상태 타입 마스터 테이블 CRUD
# ============================================================================
def get_marital_status_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[MaritalStatusTypes]:
    """결혼 상태 타입 목록 조회"""
    query = db.query(MaritalStatusTypes)
    if active_only:
        query = query.filter(MaritalStatusTypes.is_active == True)
    return query.order_by(MaritalStatusTypes.sort_order).offset(skip).limit(limit).all()

def get_marital_status_type(db: Session, status_code: str) -> Optional[MaritalStatusTypes]:
    """결혼 상태 타입 단일 조회"""
    return db.query(MaritalStatusTypes).filter(MaritalStatusTypes.status_code == status_code).first()

# ============================================================================
# 직업군 마스터 테이블 CRUD
# ============================================================================
def get_job_categories(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[JobCategories]:
    """직업군 목록 조회"""
    query = db.query(JobCategories)
    if active_only:
        query = query.filter(JobCategories.is_active == True)
    return query.order_by(JobCategories.sort_order).offset(skip).limit(limit).all()

def get_job_category(db: Session, job_code: str) -> Optional[JobCategories]:
    """직업군 단일 조회"""
    return db.query(JobCategories).filter(JobCategories.job_code == job_code).first()

def get_primary_job_categories(db: Session, active_only: bool = True) -> List[JobCategories]:
    """1차 직업군(2자리 코드) 목록 조회"""
    query = db.query(JobCategories).filter(func.length(JobCategories.job_code) == 2)
    if active_only:
        query = query.filter(JobCategories.is_active == True)
    return query.order_by(JobCategories.sort_order).all()

def get_secondary_job_categories(db: Session, primary_code: str, active_only: bool = True) -> List[JobCategories]:
    """2차 직업군(4자리 코드, 특정 1차코드로 시작) 목록 조회"""
    query = db.query(JobCategories).filter(
        func.length(JobCategories.job_code) == 4,
        JobCategories.job_code.like(f"{primary_code}%")
    )
    if active_only:
        query = query.filter(JobCategories.is_active == True)
    return query.order_by(JobCategories.sort_order).all()

# ============================================================================
# 지역 마스터 테이블 CRUD (location_regions → location_types로 변경)
# ============================================================================
def get_location_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[LocationTypes]:
    """지역 목록 조회"""
    query = db.query(LocationTypes)
    if active_only:
        query = query.filter(LocationTypes.is_active == True)
    return query.order_by(LocationTypes.sort_order).offset(skip).limit(limit).all()

def get_location_type(db: Session, location_code: str) -> Optional[LocationTypes]:
    """지역 단일 조회"""
    return db.query(LocationTypes).filter(LocationTypes.location_code == location_code).first()

def get_primary_location_types(db: Session, active_only: bool = True) -> List[LocationTypes]:
    query = db.query(LocationTypes).filter(func.length(LocationTypes.location_code) == 2)
    if active_only:
        query = query.filter(LocationTypes.is_active == True)
    return query.order_by(LocationTypes.sort_order).all()

def get_secondary_location_types(db: Session, primary_code: str, active_only: bool = True) -> List[LocationTypes]:
    query = db.query(LocationTypes).filter(
        func.length(LocationTypes.location_code) == 5,
        LocationTypes.location_code.like(f"{primary_code}%")
    )
    if active_only:
        query = query.filter(LocationTypes.is_active == True)
    return query.order_by(LocationTypes.sort_order).all()

# ============================================================================
# 키 범위 마스터 테이블 CRUD (새로 추가)
# ============================================================================
def get_height_ranges(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[HeightRanges]:
    """키 범위 목록 조회"""
    query = db.query(HeightRanges)
    if active_only:
        query = query.filter(HeightRanges.is_active == True)
    return query.order_by(HeightRanges.sort_order).offset(skip).limit(limit).all()

def get_height_range(db: Session, height_code: str) -> Optional[HeightRanges]:
    """키 범위 단일 조회"""
    return db.query(HeightRanges).filter(HeightRanges.height_code == height_code).first()

# ============================================================================
# 몸무게 범위 마스터 테이블 CRUD (새로 추가)
# ============================================================================
def get_weight_ranges(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[WeightRanges]:
    """몸무게 범위 목록 조회"""
    query = db.query(WeightRanges)
    if active_only:
        query = query.filter(WeightRanges.is_active == True)
    return query.order_by(WeightRanges.sort_order).offset(skip).limit(limit).all()

def get_weight_range(db: Session, weight_code: str) -> Optional[WeightRanges]:
    """몸무게 범위 단일 조회"""
    return db.query(WeightRanges).filter(WeightRanges.weight_code == weight_code).first()

# ============================================================================
# 이상형 우선순위 항목 마스터 테이블 CRUD (새로 추가)
# ============================================================================
def get_ideal_priority_types(db: Session, skip: int = 0, limit: int = 100, active_only: bool = True) -> List[IdealPriorityTypes]:
    """이상형 우선순위 항목 목록 조회"""
    query = db.query(IdealPriorityTypes)
    if active_only:
        query = query.filter(IdealPriorityTypes.is_active == True)
    return query.order_by(IdealPriorityTypes.sort_order).offset(skip).limit(limit).all()

def get_ideal_priority_type(db: Session, priority_code: str) -> Optional[IdealPriorityTypes]:
    """이상형 우선순위 항목 단일 조회"""
    return db.query(IdealPriorityTypes).filter(IdealPriorityTypes.priority_code == priority_code).first() 