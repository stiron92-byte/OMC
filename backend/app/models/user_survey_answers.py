from sqlalchemy import Column, Integer, String, ForeignKey, TIMESTAMP
from app.utility.database import Base

class UserSurveyAnswers(Base):
    __tablename__ = "user_survey_answers"

    answer_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    question_id = Column(Integer, ForeignKey("survey_questions.question_id"), nullable=False)
    option_id = Column(Integer, ForeignKey("survey_options.option_id"), nullable=False)
    created_at = Column(TIMESTAMP, nullable=False) 