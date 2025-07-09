from sqlalchemy import Column, Integer, Float, ForeignKey, TIMESTAMP, String
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserHeartWallet(Base):
    __tablename__ = "user_heart_wallet"

    wallet_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    heart_balance = Column(Float, nullable=False)
    updated_at = Column(TIMESTAMP, nullable=False)

    user = relationship("Users") 