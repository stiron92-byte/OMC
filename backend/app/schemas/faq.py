from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class FAQBase(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    sort_order: Optional[int] = 0p

class FAQCreate(FAQBase):
    pass

class FAQUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None

class FAQResponse(FAQBase):
    faq_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class FAQListResponse(BaseModel):
    total_count: int
    faqs: List[FAQResponse]

class FAQCategoryResponse(BaseModel):
    total_count: int
    category: str
    faqs: List[FAQResponse]

class FAQCategoriesResponse(BaseModel):
    categories: List[str] 