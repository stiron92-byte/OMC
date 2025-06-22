from sqlalchemy import Column, Integer, String, ForeignKey
from app.utility.database import Base

class SurveyOptions(Base):
    __tablename__ = "survey_options"

    option_id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("survey_questions.question_id"), nullable=False)
    content = Column(String(255), nullable=False)
    score = Column(Integer) 