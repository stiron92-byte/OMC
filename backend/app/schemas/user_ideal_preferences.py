from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

class UserIdealPreferenceItem(BaseModel):
    priority_order: int = Field(..., description="우선순위 (1, 2, 3...)", ge=1)
    field_code: Literal[
        'AGE', 'height_ranges', 'weight_ranges', 'location_types', 'children_status_types', 'income_levels', 
        'marital_status_types', 'religion_types', 'job_categories', 'education_levels', 'smoking_types', 'drinking_types'
    ] = Field(..., description="선호 항목 코드 (마스터테이블명)")
    desired_code: Optional[str] = Field(None, description="선택한 코드값")
    desired_value: Optional[str] = Field(None, description="선택한 이름")

class UserIdealPreferencesSignUpCreate(BaseModel):
    preferences: list[UserIdealPreferenceItem] = Field(..., description="이상형 선호도 목록", min_items=1, max_items=5)

    class Config:
        json_schema_extra = {
            "example": {
                "preferences": [
                    {
                        "priority_order": 1,
                        "field_code": "AGE",
                        "desired_code": "25-35",
                        "desired_value": "25-35세"
                    },
                    {
                        "priority_order": 2,
                        "field_code": "location_types",
                        "desired_code": "11",
                        "desired_value": "서울"
                    },
                    {
                        "priority_order": 3,
                        "field_code": "education_levels",
                        "desired_code": "08",
                        "desired_value": "대학(4년) 졸업"
                    }
                ]
            }
        }

class UserIdealPreferencesBase(BaseModel):
    user_code: str = Field(..., description="사용자 코드")
    priority_order: int = Field(..., description="우선순위")
    field_code: str = Field(..., description="항목 코드")
    desired_code: Optional[str] = Field(None, description="선택한 코드값")
    desired_value: Optional[str] = Field(None, description="선택한 이름")

class UserIdealPreferencesCreate(UserIdealPreferencesBase):
    pass

class UserIdealPreferencesUpdate(BaseModel):
    priority_order: Optional[int] = Field(None, description="우선순위")
    field_code: Optional[str] = Field(None, description="항목 코드")
    desired_code: Optional[str] = Field(None, description="선택한 코드값")
    desired_value: Optional[str] = Field(None, description="선택한 이름")

class UserIdealPreferencesInDB(UserIdealPreferencesBase):
    preference_id: int = Field(..., description="이상형 선호도 ID")
    created_at: datetime = Field(..., description="생성 시간")

    class Config:
        from_attributes = True

class UserIdealPreferences(UserIdealPreferencesInDB):
    pass 