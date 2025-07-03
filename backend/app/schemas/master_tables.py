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
# 지역 마스터 테이블 스키마 (location_regions → location_types로 변경)
# ============================================================================
class LocationTypeBase(BaseModel):
    location_code: str = Field(..., description="지역 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class LocationType(LocationTypeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 키 범위 마스터 테이블 스키마 (새로 추가)
# ============================================================================
class HeightRangeBase(BaseModel):
    height_code: str = Field(..., description="키 범위 코드")
    display_name: str = Field(..., description="표시명")
    min_height: Optional[int] = Field(None, description="최소 키")
    max_height: Optional[int] = Field(None, description="최대 키")
    sort_order: int = Field(0, description="정렬 순서")
    is_active: bool = Field(True, description="활성 상태")

class HeightRange(HeightRangeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 몸무게 범위 마스터 테이블 스키마 (새로 추가)
# ============================================================================
class WeightRangeBase(BaseModel):
    weight_code: str = Field(..., description="몸무게 범위 코드")
    display_name: str = Field(..., description="표시명")
    min_weight: Optional[int] = Field(None, description="최소 몸무게")
    max_weight: Optional[int] = Field(None, description="최대 몸무게")
    sort_order: int = Field(0, description="정렬 순서")
    is_active: bool = Field(True, description="활성 상태")

class WeightRange(WeightRangeBase):
    class Config:
        from_attributes = True

# ============================================================================
# 이상형 우선순위 항목 마스터 테이블 스키마 (새로 추가)
# ============================================================================
class IdealPriorityTypeBase(BaseModel):
    priority_code: str = Field(..., description="우선순위 항목 코드")
    display_name: str = Field(..., description="표시명")
    is_active: bool = Field(True, description="활성 상태")
    sort_order: int = Field(0, description="정렬 순서")

class IdealPriorityType(IdealPriorityTypeBase):
    class Config:
        from_attributes = True 