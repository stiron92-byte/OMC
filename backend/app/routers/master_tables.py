from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.master_tables import (
    ChildrenStatusType, ReligionType, DrinkingType, SmokingType,
    MaritalStatusType, EducationLevel, IncomeLevel, JobCategory, LocationType,
    HeightRange, WeightRange, IdealPriorityType
)
from app.crud.master_tables import (
    get_children_status_types, get_children_status_type,
    get_religion_types, get_religion_type,
    get_drinking_types, get_drinking_type,
    get_smoking_types, get_smoking_type,
    get_marital_status_types, get_marital_status_type,
    get_education_levels, get_education_level,
    get_income_levels, get_income_level,
    get_job_categories, get_job_category,
    get_primary_job_categories, get_secondary_job_categories,
    get_location_types, get_location_type,
    get_primary_location_types, get_secondary_location_types,
    get_height_ranges, get_height_range,
    get_weight_ranges, get_weight_range,
    get_ideal_priority_types, get_ideal_priority_type
)
from app.database import get_db

router = APIRouter(prefix="/master", tags=["마스터 데이터"])

# ============================================================================
# 자녀 상태 타입 마스터 테이블 API
# ============================================================================
@router.get("/children-status-types", response_model=List[ChildrenStatusType])
def read_children_status_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """자녀 상태 타입 목록 조회"""
    children_status_types = get_children_status_types(db, skip=skip, limit=limit, active_only=active_only)
    return children_status_types

@router.get("/children-status-types/{children_code}", response_model=ChildrenStatusType)
def read_children_status_type(children_code: str, db: Session = Depends(get_db)):
    """자녀 상태 타입 단일 조회"""
    children_status_type = get_children_status_type(db, children_code=children_code)
    if children_status_type is None:
        raise HTTPException(status_code=404, detail="Children status type not found")
    return children_status_type

# ============================================================================
# 학력 레벨 마스터 테이블 API
# ============================================================================
@router.get("/education-levels", response_model=List[EducationLevel])
def read_education_levels(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """학력 레벨 목록 조회"""
    education_levels = get_education_levels(db, skip=skip, limit=limit, active_only=active_only)
    return education_levels

@router.get("/education-levels/{education_code}", response_model=EducationLevel)
def read_education_level(education_code: str, db: Session = Depends(get_db)):
    """학력 레벨 단일 조회"""
    education_level = get_education_level(db, education_code=education_code)
    if education_level is None:
        raise HTTPException(status_code=404, detail="Education level not found")
    return education_level

# ============================================================================
# 소득 레벨 마스터 테이블 API
# ============================================================================
@router.get("/income-levels", response_model=List[IncomeLevel])
def read_income_levels(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """소득 레벨 목록 조회"""
    income_levels = get_income_levels(db, skip=skip, limit=limit, active_only=active_only)
    return income_levels

@router.get("/income-levels/{income_code}", response_model=IncomeLevel)
def read_income_level(income_code: str, db: Session = Depends(get_db)):
    """소득 레벨 단일 조회"""
    income_level = get_income_level(db, income_code=income_code)
    if income_level is None:
        raise HTTPException(status_code=404, detail="Income level not found")
    return income_level

# ============================================================================
# 종교 타입 마스터 테이블 API
# ============================================================================
@router.get("/religion-types", response_model=List[ReligionType])
def read_religion_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """종교 타입 목록 조회"""
    religion_types = get_religion_types(db, skip=skip, limit=limit, active_only=active_only)
    return religion_types

@router.get("/religion-types/{religion_code}", response_model=ReligionType)
def read_religion_type(religion_code: str, db: Session = Depends(get_db)):
    """종교 타입 단일 조회"""
    religion_type = get_religion_type(db, religion_code=religion_code)
    if religion_type is None:
        raise HTTPException(status_code=404, detail="Religion type not found")
    return religion_type

# ============================================================================
# 음주 타입 마스터 테이블 API
# ============================================================================
@router.get("/drinking-types", response_model=List[DrinkingType])
def read_drinking_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """음주 타입 목록 조회"""
    drinking_types = get_drinking_types(db, skip=skip, limit=limit, active_only=active_only)
    return drinking_types

@router.get("/drinking-types/{drinking_code}", response_model=DrinkingType)
def read_drinking_type(drinking_code: str, db: Session = Depends(get_db)):
    """음주 타입 단일 조회"""
    drinking_type = get_drinking_type(db, drinking_code=drinking_code)
    if drinking_type is None:
        raise HTTPException(status_code=404, detail="Drinking type not found")
    return drinking_type

# ============================================================================
# 흡연 타입 마스터 테이블 API
# ============================================================================
@router.get("/smoking-types", response_model=List[SmokingType])
def read_smoking_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """흡연 타입 목록 조회"""
    smoking_types = get_smoking_types(db, skip=skip, limit=limit, active_only=active_only)
    return smoking_types

@router.get("/smoking-types/{smoking_code}", response_model=SmokingType)
def read_smoking_type(smoking_code: str, db: Session = Depends(get_db)):
    """흡연 타입 단일 조회"""
    smoking_type = get_smoking_type(db, smoking_code=smoking_code)
    if smoking_type is None:
        raise HTTPException(status_code=404, detail="Smoking type not found")
    return smoking_type

# ============================================================================
# 결혼 상태 타입 마스터 테이블 API
# ============================================================================
@router.get("/marital-status-types", response_model=List[MaritalStatusType])
def read_marital_status_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """결혼 상태 타입 목록 조회"""
    marital_status_types = get_marital_status_types(db, skip=skip, limit=limit, active_only=active_only)
    return marital_status_types

@router.get("/marital-status-types/{status_code}", response_model=MaritalStatusType)
def read_marital_status_type(status_code: str, db: Session = Depends(get_db)):
    """결혼 상태 타입 단일 조회"""
    marital_status_type = get_marital_status_type(db, status_code=status_code)
    if marital_status_type is None:
        raise HTTPException(status_code=404, detail="Marital status type not found")
    return marital_status_type

# =========================================================================
# 1차 직업군(2자리) 마스터 테이블 API
# =========================================================================
@router.get("/job-categories/primary", response_model=List[JobCategory])
def read_primary_job_categories(active_only: bool = True, db: Session = Depends(get_db)):
    """1차 직업군(2자리 코드) 목록 조회"""
    return get_primary_job_categories(db, active_only=active_only)

# =========================================================================
# 2차 직업군(4자리, 특정 1차코드로 시작) 마스터 테이블 API
# =========================================================================
@router.get("/job-categories/secondary/{primary_code}", response_model=List[JobCategory])
def read_secondary_job_categories(primary_code: str, active_only: bool = True, db: Session = Depends(get_db)):
    """2차 직업군(4자리 코드, 특정 1차코드로 시작) 목록 조회"""
    return get_secondary_job_categories(db, primary_code=primary_code, active_only=active_only)

# =========================================================================
# 직업군 마스터 테이블 API
# =========================================================================
@router.get("/job-categories", response_model=List[JobCategory])
def read_job_categories(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """직업군 목록 조회"""
    job_categories = get_job_categories(db, skip=skip, limit=limit, active_only=active_only)
    return job_categories

@router.get("/job-categories/{job_code}", response_model=JobCategory)
def read_job_category(job_code: str, db: Session = Depends(get_db)):
    """직업군 단일 조회"""
    job_category = get_job_category(db, job_code=job_code)
    if job_category is None:
        raise HTTPException(status_code=404, detail="Job category not found")
    return job_category

# =========================================================================
# 1차 지역(2자리) 마스터 테이블 API
# =========================================================================
@router.get("/location-types/primary", response_model=List[LocationType])
def read_primary_location_types(active_only: bool = True, db: Session = Depends(get_db)):
    return get_primary_location_types(db, active_only=active_only)

# =========================================================================
# 2차 지역(5자리, 특정 1차코드로 시작) 마스터 테이블 API
# =========================================================================
@router.get("/location-types/secondary/{primary_code}", response_model=List[LocationType])
def read_secondary_location_types(primary_code: str, active_only: bool = True, db: Session = Depends(get_db)):
    return get_secondary_location_types(db, primary_code=primary_code, active_only=active_only)

# ============================================================================
# 지역 마스터 테이블 API
# ============================================================================
@router.get("/location-types", response_model=List[LocationType])
def read_location_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """지역 목록 조회"""
    location_types = get_location_types(db, skip=skip, limit=limit, active_only=active_only)
    return location_types

@router.get("/location-types/{location_code}", response_model=LocationType)
def read_location_type(location_code: str, db: Session = Depends(get_db)):
    """지역 단일 조회"""
    location_type = get_location_type(db, location_code=location_code)
    if location_type is None:
        raise HTTPException(status_code=404, detail="Location type not found")
    return location_type

# ============================================================================
# 키 범위 마스터 테이블 API (새로 추가)
# ============================================================================
@router.get("/height-ranges", response_model=List[HeightRange])
def read_height_ranges(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """키 범위 목록 조회"""
    height_ranges = get_height_ranges(db, skip=skip, limit=limit, active_only=active_only)
    return height_ranges

@router.get("/height-ranges/{height_code}", response_model=HeightRange)
def read_height_range(height_code: str, db: Session = Depends(get_db)):
    """키 범위 단일 조회"""
    height_range = get_height_range(db, height_code=height_code)
    if height_range is None:
        raise HTTPException(status_code=404, detail="Height range not found")
    return height_range

# ============================================================================
# 몸무게 범위 마스터 테이블 API (새로 추가)
# ============================================================================
@router.get("/weight-ranges", response_model=List[WeightRange])
def read_weight_ranges(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """몸무게 범위 목록 조회"""
    weight_ranges = get_weight_ranges(db, skip=skip, limit=limit, active_only=active_only)
    return weight_ranges

@router.get("/weight-ranges/{weight_code}", response_model=WeightRange)
def read_weight_range(weight_code: str, db: Session = Depends(get_db)):
    """몸무게 범위 단일 조회"""
    weight_range = get_weight_range(db, weight_code=weight_code)
    if weight_range is None:
        raise HTTPException(status_code=404, detail="Weight range not found")
    return weight_range

# ============================================================================
# 이상형 우선순위 항목 마스터 테이블 API (새로 추가)
# ============================================================================
@router.get("/ideal-priority-types", response_model=List[IdealPriorityType])
def read_ideal_priority_types(skip: int = 0, limit: int = 100, active_only: bool = True, db: Session = Depends(get_db)):
    """이상형 우선순위 항목 목록 조회"""
    ideal_priority_types = get_ideal_priority_types(db, skip=skip, limit=limit, active_only=active_only)
    return ideal_priority_types

@router.get("/ideal-priority-types/{priority_code}", response_model=IdealPriorityType)
def read_ideal_priority_type(priority_code: str, db: Session = Depends(get_db)):
    """이상형 우선순위 항목 단일 조회"""
    ideal_priority_type = get_ideal_priority_type(db, priority_code=priority_code)
    if ideal_priority_type is None:
        raise HTTPException(status_code=404, detail="Ideal priority type not found")
    return ideal_priority_type 