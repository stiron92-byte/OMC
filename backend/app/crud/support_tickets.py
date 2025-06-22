from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from app.models.support_tickets import SupportTicket
from app.schemas.support_tickets import SupportTicketCreate, SupportTicketUpdate

# Create a new support ticket
def create_support_ticket(db: Session, support_ticket: SupportTicketCreate) -> SupportTicket:
    """지원 티켓 생성"""
    db_support_ticket = SupportTicket(**support_ticket.model_dump())
    db.add(db_support_ticket)
    db.commit()
    db.refresh(db_support_ticket)
    return db_support_ticket

# Get a support ticket by id
def get_support_ticket(db: Session, ticket_id: int) -> Optional[SupportTicket]:
    """ID로 지원 티켓 조회"""
    return db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()

# Get all support tickets for a user
def get_support_tickets_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """사용자의 모든 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.user_id == user_id
    ).offset(skip).limit(limit).all()

# Get all support tickets by status
def get_support_tickets_by_status(
    db: Session, 
    status: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """상태별 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.status == status
    ).offset(skip).limit(limit).all()

# Get all support tickets by priority
def get_support_tickets_by_priority(
    db: Session, 
    priority: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """우선순위별 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.priority == priority
    ).offset(skip).limit(limit).all()

# Get all support tickets by type
def get_support_tickets_by_type(db: Session, ticket_type: str, skip: int = 0, limit: int = 100) -> List[SupportTicket]:
    return db.query(SupportTicket).filter(SupportTicket.ticket_type == ticket_type).offset(skip).limit(limit).all()

# Get all support tickets by user and status
def get_support_tickets_by_user_and_status(db: Session, user_id: int, status: str, skip: int = 0, limit: int = 100) -> List[SupportTicket]:
    return db.query(SupportTicket).filter(
        and_(SupportTicket.user_id == user_id, SupportTicket.status == status)
    ).offset(skip).limit(limit).all()

# Get all support tickets
def get_all_support_tickets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """모든 지원 티켓 조회"""
    return db.query(SupportTicket).offset(skip).limit(limit).all()

# Update a support ticket
def update_support_ticket(
    db: Session, 
    ticket_id: int, 
    support_ticket_update: SupportTicketUpdate
) -> Optional[SupportTicket]:
    """지원 티켓 업데이트"""
    db_support_ticket = get_support_ticket(db, ticket_id)
    if db_support_ticket:
        update_data = support_ticket_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_support_ticket, field, value)
        db.commit()
        db.refresh(db_support_ticket)
    return db_support_ticket

# Update a support ticket status
def update_support_ticket_status(db: Session, ticket_id: int, status: str) -> Optional[SupportTicket]:
    """지원 티켓 상태를 업데이트합니다."""
    db_support_ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if db_support_ticket:
        db_support_ticket.status = status
        db.commit()
        db.refresh(db_support_ticket)
    return db_support_ticket

# Update a support ticket priority
def update_support_ticket_priority(db: Session, ticket_id: int, priority: str) -> Optional[SupportTicket]:
    """지원 티켓 우선순위를 업데이트합니다."""
    db_support_ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if db_support_ticket:
        db_support_ticket.priority = priority
        db.commit()
        db.refresh(db_support_ticket)
    return db_support_ticket

# Delete a support ticket
def delete_support_ticket(db: Session, ticket_id: int) -> bool:
    """지원 티켓 삭제"""
    db_support_ticket = get_support_ticket(db, ticket_id)
    if db_support_ticket:
        db.delete(db_support_ticket)
        db.commit()
        return True
    return False

# Get ticket count by user id
def get_ticket_count_by_user(
    db: Session, 
    user_id: int
) -> int:
    """사용자의 티켓 개수 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.user_id == user_id
    ).count()

# Get ticket count by status
def get_ticket_count_by_status(
    db: Session, 
    status: str
) -> int:
    """상태별 티켓 개수 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.status == status
    ).count()

# Get ticket count by priority
def get_ticket_count_by_priority(db: Session, priority: str = None) -> int:
    """우선순위별 티켓 개수를 조회합니다."""
    query = db.query(SupportTicket)
    if priority:
        query = query.filter(SupportTicket.priority == priority)
    return query.count()

# Get recent support tickets by user id
def get_recent_support_tickets_by_user_id(db: Session, user_id: int, days: int = 30) -> List[SupportTicket]:
    """사용자의 최근 지원 티켓을 조회합니다."""
    from datetime import datetime, timedelta
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    return db.query(SupportTicket).filter(
        and_(SupportTicket.user_id == user_id, SupportTicket.created_at >= cutoff_date)
    ).order_by(SupportTicket.created_at.desc()).all()

# Get open tickets by priority
def get_open_tickets_by_priority(db: Session, priority: str = None) -> List[SupportTicket]:
    """열린 티켓을 우선순위별로 조회합니다."""
    query = db.query(SupportTicket).filter(SupportTicket.status == "open")
    if priority:
        query = query.filter(SupportTicket.priority == priority)
    return query.order_by(SupportTicket.created_at.asc()).all()

def get_active_support_tickets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """활성 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.is_active == True
    ).offset(skip).limit(limit).all()

def get_open_support_tickets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """열린 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.status.in_(["open", "in_progress"])
    ).offset(skip).limit(limit).all()

def get_resolved_support_tickets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """해결된 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.status == "resolved"
    ).offset(skip).limit(limit).all()

def get_urgent_support_tickets(
    db: Session, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """긴급 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        and_(
            SupportTicket.priority == "urgent",
            SupportTicket.status.in_(["open", "in_progress"])
        )
    ).offset(skip).limit(limit).all()

def get_support_tickets_by_category(
    db: Session, 
    category: str, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """카테고리별 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.category == category
    ).offset(skip).limit(limit).all()

def get_support_tickets_by_assigned_to(
    db: Session, 
    assigned_to: int, 
    skip: int = 0, 
    limit: int = 100
) -> List[SupportTicket]:
    """담당자별 지원 티켓 조회"""
    return db.query(SupportTicket).filter(
        SupportTicket.assigned_to == assigned_to
    ).offset(skip).limit(limit).all() 