from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import uuid

from app.models.matching_sessions import MatchingSessions
from app.models.matching_meeting_places import MatchingMeetingPlaces
from app.models.matching_history import MatchingHistory
from app.models.users import Users
from app.models.user_profiles import UserProfiles
from app.models.user_devices import UserDevices
from app.models.user_heart_wallet import UserHeartWallet

def create_matching_session(
    db: Session, 
    requester_code: str, 
    candidates: List[Dict[str, Any]],
    expires_in_hours: int = 72
) -> MatchingSessions:
    """매칭 세션 생성"""
    matching_id = f"MATCH_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{str(uuid.uuid4())[:8]}"
    expires_at = datetime.utcnow() + timedelta(hours=expires_in_hours)
    
    session = MatchingSessions(
        matching_id=matching_id,
        requester_code=requester_code,
        status='searching',
        candidates=candidates,
        expires_at=expires_at
    )
    
    db.add(session)
    db.commit()
    db.refresh(session)
    return session

def get_matching_session_by_id(db: Session, matching_id: str) -> Optional[MatchingSessions]:
    """매칭 ID로 세션 조회"""
    return db.query(MatchingSessions).filter(MatchingSessions.matching_id == matching_id).first()

def get_user_matching_sessions(
    db: Session, 
    user_code: str, 
    status: Optional[str] = None,
    limit: int = 50
) -> List[MatchingSessions]:
    """사용자의 매칭 세션 목록 조회"""
    query = db.query(MatchingSessions).filter(
        or_(
            MatchingSessions.requester_code == user_code,
            MatchingSessions.matched_user_code == user_code
        )
    )
    
    if status:
        query = query.filter(MatchingSessions.status == status)
    
    return query.order_by(MatchingSessions.created_at.desc()).limit(limit).all()

def update_matching_session_status(
    db: Session, 
    matching_id: str, 
    status: str,
    matched_user_code: Optional[str] = None
) -> Optional[MatchingSessions]:
    """매칭 세션 상태 업데이트"""
    session = get_matching_session_by_id(db, matching_id)
    if not session:
        return None
    
    session.status = status
    if matched_user_code:
        session.matched_user_code = matched_user_code
        session.matched_at = datetime.utcnow()
    
    if status in ['completed', 'failed']:
        session.completed_at = datetime.utcnow()
    
    db.commit()
    db.refresh(session)
    return session

def update_candidate_response(
    db: Session, 
    matching_id: str, 
    candidate_code: str, 
    response: str,
    rejection_reason: Optional[str] = None
) -> bool:
    """후보자 응답 업데이트"""
    session = get_matching_session_by_id(db, matching_id)
    if not session or not session.candidates:
        return False
    
    # 후보자 목록에서 해당 사용자 찾아서 응답 업데이트
    updated_candidates = []
    for candidate in session.candidates:
        if candidate.get('user_code') == candidate_code:
            candidate['response'] = response
            candidate['responded_at'] = datetime.utcnow().isoformat()
            if rejection_reason:
                candidate['rejection_reason'] = rejection_reason
        updated_candidates.append(candidate)
    
    session.candidates = updated_candidates
    db.commit()
    return True

def create_matching_history(
    db: Session,
    matching_id: str,
    user_code: str,
    other_user_code: str,
    result: str,
    rejection_reason: Optional[str] = None
) -> MatchingHistory:
    """매칭 히스토리 생성"""
    history = MatchingHistory(
        matching_id=matching_id,
        user_code=user_code,
        other_user_code=other_user_code,
        result=result,
        rejection_reason=rejection_reason,
        attempted_at=datetime.utcnow()
    )
    
    db.add(history)
    db.commit()
    db.refresh(history)
    return history

def get_matching_history(
    db: Session,
    user_code: str,
    other_user_code: str,
    days: int = 30
) -> List[MatchingHistory]:
    """특정 사용자와의 매칭 히스토리 조회"""
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    return db.query(MatchingHistory).filter(
        and_(
            or_(
                and_(MatchingHistory.user_code == user_code, MatchingHistory.other_user_code == other_user_code),
                and_(MatchingHistory.user_code == other_user_code, MatchingHistory.other_user_code == user_code)
            ),
            MatchingHistory.attempted_at >= cutoff_date
        )
    ).all()

def create_meeting_places(
    db: Session,
    matching_id: str,
    places: List[Dict[str, Any]]
) -> List[MatchingMeetingPlaces]:
    """만남 장소들 생성"""
    meeting_places = []
    
    for place_data in places:
        place = MatchingMeetingPlaces(
            matching_id=matching_id,
            place_name=place_data['place_name'],
            place_address=place_data['place_address'],
            place_type=place_data['place_type'],
            place_id_naver=place_data.get('place_id_naver'),
            place_phone=place_data.get('place_phone'),
            place_url=place_data.get('place_url'),
            latitude=place_data.get('latitude'),
            longitude=place_data.get('longitude')
        )
        db.add(place)
        meeting_places.append(place)
    
    db.commit()
    for place in meeting_places:
        db.refresh(place)
    
    return meeting_places

def get_meeting_places_by_matching_id(
    db: Session,
    matching_id: str
) -> List[MatchingMeetingPlaces]:
    """매칭 ID로 만남 장소들 조회"""
    return db.query(MatchingMeetingPlaces).filter(
        MatchingMeetingPlaces.matching_id == matching_id
    ).all()

def update_place_selection(
    db: Session,
    place_id: int,
    selected_date: str,
    selected_time: str,
    selected_by: str
) -> Optional[MatchingMeetingPlaces]:
    """장소 선택 업데이트"""
    place = db.query(MatchingMeetingPlaces).filter(MatchingMeetingPlaces.place_id == place_id).first()
    if not place:
        return None
    
    # 기존 선택된 일정들에 새로운 선택 추가
    selected_dates = place.selected_dates or []
    selected_dates.append({
        'date': selected_date,
        'time': selected_time,
        'selected_by': selected_by,
        'selected_at': datetime.utcnow().isoformat()
    })
    
    place.selected_dates = selected_dates
    place.status = 'selected'
    db.commit()
    db.refresh(place)
    return place

def complete_matching(
    db: Session,
    matching_id: str,
    final_place_id: Optional[int] = None,
    final_date: Optional[str] = None,
    final_time: Optional[str] = None
) -> bool:
    """매칭 완료 처리"""
    session = get_matching_session_by_id(db, matching_id)
    if not session:
        return False
    
    # 매칭 세션 상태 업데이트
    session.status = 'completed'
    session.completed_at = datetime.utcnow()
    
    # 최종 장소 정보 업데이트
    if final_place_id and final_date and final_time:
        place = db.query(MatchingMeetingPlaces).filter(
            MatchingMeetingPlaces.place_id == final_place_id
        ).first()
        if place:
            place.final_date = final_date
            place.final_time = final_time
            place.status = 'confirmed'
    
    # 요청자의 하트 차감
    if session.requester_code:
        wallet = db.query(UserHeartWallet).filter(
            UserHeartWallet.user_code == session.requester_code
        ).first()
        if wallet and wallet.heart_balance >= 1:
            wallet.heart_balance -= 1
            wallet.updated_at = datetime.utcnow()
    
    db.commit()
    return True

def get_user_profile_for_matching(
    db: Session,
    user_code: str
) -> Optional[Dict[str, Any]]:
    """매칭용 사용자 프로필 조회"""
    user = db.query(Users).filter(Users.user_code == user_code).first()
    profile = db.query(UserProfiles).filter(UserProfiles.user_code == user_code).first()
    
    if not user or not profile:
        return None
    
    return {
        'user_code': user.user_code,
        'name': profile.name,
        'age': profile.age,
        'gender': profile.gender,
        'location': profile.location,
        'has_profile_image': bool(profile.profile_image_url),
        'profile_image_url': profile.profile_image_url
    }

def get_active_fcm_tokens(
    db: Session,
    user_code: str
) -> List[str]:
    """사용자의 활성 FCM 토큰들 조회"""
    devices = db.query(UserDevices).filter(
        and_(
            UserDevices.user_code == user_code,
            UserDevices.is_active == 'Y'
        )
    ).all()
    
    return [device.fcm_token for device in devices if device.fcm_token]

def cleanup_expired_sessions(db: Session) -> int:
    """만료된 매칭 세션 정리"""
    expired_sessions = db.query(MatchingSessions).filter(
        and_(
            MatchingSessions.expires_at < datetime.utcnow(),
            MatchingSessions.status.in_(['searching', 'waiting_response'])
        )
    ).all()
    
    count = 0
    for session in expired_sessions:
        session.status = 'expired'
        session.completed_at = datetime.utcnow()
        count += 1
    
    db.commit()
    return count
