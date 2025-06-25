from pydantic import BaseModel, Field
from typing import Optional

# ============================================================================
# 자녀 상태 타입 마스터 테이블 스키마
# ============================================================================
class ChildrenStatusTypeBase(BaseModel):
    children_code: str = Field(..., description="자녀 상태 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class ChildrenStatusType(ChildrenStatusTypeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 학력 레벨 마스터 테이블 스키마
# ============================================================================
class EducationLevelBase(BaseModel):
    education_code: str = Field(..., description="학력 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class EducationLevel(EducationLevelBase):
    class Config:
        from_attributes = True

# ============================================================================
# 소득 레벨 마스터 테이블 스키마
# ============================================================================
class IncomeLevelBase(BaseModel):
    income_code: str = Field(..., description="소득 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class IncomeLevel(IncomeLevelBase):
    class Config:
        from_attributes = True

# ============================================================================
# 종교 타입 마스터 테이블 스키마
# ============================================================================
class ReligionTypeBase(BaseModel):
    religion_code: str = Field(..., description="종교 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class ReligionType(ReligionTypeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 음주 타입 마스터 테이블 스키마
# ============================================================================
class DrinkingTypeBase(BaseModel):
    drinking_code: str = Field(..., description="음주 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class DrinkingType(DrinkingTypeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 흡연 타입 마스터 테이블 스키마
# ============================================================================
class SmokingTypeBase(BaseModel):
    smoking_code: str = Field(..., description="흡연 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class SmokingType(SmokingTypeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 결혼 상태 타입 마스터 테이블 스키마
# ============================================================================
class MaritalStatusTypeBase(BaseModel):
    status_code: str = Field(..., description="결혼 상태 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class MaritalStatusType(MaritalStatusTypeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 직업군 마스터 테이블 스키마
# ============================================================================
class JobCategoryBase(BaseModel):
    job_code: str = Field(..., description="직업 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class JobCategory(JobCategoryBase):
    class Config:
        from_attributes = True

# ============================================================================
# 지역 마스터 테이블 스키마
# ============================================================================
class LocationRegionBase(BaseModel):
    region_code: str = Field(..., description="지역 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class LocationRegion(LocationRegionBase):
    class Config:
        from_attributes = True 