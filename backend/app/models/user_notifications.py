from sqlalchemy import Column, Integer, Boolean, String, ForeignKey
from sqlalchemy.orm import relationship
from app.utility.database import Base

class UserNotifications(Base):
    __tablename__ = "user_notifications"

    notification_id = Column(Integer, primary_key=True, index=True)
    user_code = Column(String(20), ForeignKey("users.user_code"), nullable=False)
    marketing_push = Column(Boolean, default=False)
    match_alerts = Column(Boolean, default=False)
    call_alerts = Column(Boolean, default=False)

    user = relationship("Users") 