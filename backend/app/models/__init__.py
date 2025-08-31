from app.models.users import *
from app.models.flexible_survey import *
from app.models.call_sessions import *
from app.models.refresh_tokens import *
from app.models.user_profiles import *
from app.models.master_tables import *
from app.models.user_ideal_preferences import *
from app.models.random_calls import *
from app.models.call_reports import *
from app.models.match_meetings import *
from app.models.user_ideal_result import *
from app.models.user_decision import *
from app.models.matching_results import *
from app.models.user_notifications import *
from app.models.call_next_steps import *
from app.models.support_tickets import *
from app.models.user_reviews import *
from app.models.user_heart_wallet import *
from app.models.payments import *
from app.models.heart_transactions import *
from app.models.user_devices import *
from app.models.user_likes import *
from app.models.faq import *
from app.models.user_contacts import UserContacts

# New matching models
from app.models.matching_sessions import MatchingSessions
from app.models.matching_meeting_places import MatchingMeetingPlaces
from app.models.matching_history import MatchingHistory

# Call sessions (Users 모델 이후에 로드)
from .call_sessions import CallSession, CallLog

# Flexible Survey System
from .flexible_survey import (
    SurveyCategory,
    SurveyQuestion,
    SurveyOption,
    UserSurveyAnswer,
    UserPsychologicalVector,
    MatchingRuleConfig,
    ComprehensiveMatchingScore,
    UserRecommendationCache
)

# Master tables
from .master_tables import (
    ChildrenStatusTypes,
    EducationLevels,
    IncomeLevels,
    ReligionTypes,
    DrinkingTypes,
    SmokingTypes,
    MaritalStatusTypes,
    JobCategories,
    LocationTypes,
    HeightRanges,
    WeightRanges,
    IdealPriorityTypes
)

# User Devices
from .user_devices import UserDevices

# Set up relationships after all models are loaded
from sqlalchemy.orm import relationship

# CallSession relationships
# CallSession.user_man_rel = relationship("Users", foreign_keys=[CallSession.user_man])
# CallSession.user_woman_rel = relationship("Users", foreign_keys=[CallSession.user_woman])

# CallLog relationships
# CallLog.call_session = relationship("CallSession")
# CallLog.user = relationship("Users") 