from sqlalchemy import Column, Integer, String, Text, TIMESTAMP
from app.utility.database import Base

class SurveyQuestions(Base):
    __tablename__ = "survey_questions"

    question_id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    category = Column(String(50), nullable=False)
    direction = Column(String(50), nullable=False)
    created_at = Column(TIMESTAMP, nullable=False) 