from sqlalchemy import Column, Integer, String, Float, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.database import Base

class HeartTransaction(Base):
    __tablename__ = "heart_transactions"

    transaction_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    amount = Column(Float, nullable=False)
    transaction_type = Column(String(50), nullable=False)
    description = Column(String(255))
    created_at = Column(TIMESTAMP, nullable=False)

    user = relationship("Users") 