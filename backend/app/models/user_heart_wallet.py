from sqlalchemy import Column, Integer, Float, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserHeartWallet(Base):
    __tablename__ = "user_heart_wallet"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    heart_balance = Column(Float, nullable=False)
    updated_at = Column(TIMESTAMP, nullable=False)

    user = relationship("User") 