from fastapi import APIRouter, Depends, HTTPException, status, Query, Path
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import support_tickets as crud
from ..schemas.support_tickets import SupportTicket, SupportTicketCreate, SupportTicketUpdate, TicketStatus, TicketPriority, TicketCategory

router = APIRouter(
    prefix="/support-tickets",
    tags=["support-tickets"]
)


@router.post("/", response_model=SupportTicket, status_code=status.HTTP_201_CREATED, summary="지원 티켓 생성")
def create_support_ticket(
    support_ticket: SupportTicketCreate,
    db: Session = Depends(get_db)
):
    """새로운 지원 티켓을 생성합니다."""
    # 우선순위 검증
    valid_priorities = ["low", "medium", "high", "urgent"]
    if support_ticket.priority not in valid_priorities:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Priority must be one of: {valid_priorities}"
        )
    
    # 상태 검증
    valid_statuses = ["open", "in_progress", "resolved", "closed"]
    if support_ticket.status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Status must be one of: {valid_statuses}"
        )
    
    return crud.create_support_ticket(db=db, support_ticket=support_ticket)


@router.get("/{ticket_id}", response_model=SupportTicket, summary="지원 티켓 조회")
def get_support_ticket(ticket_id: int, db: Session = Depends(get_db)):
    """ID로 지원 티켓을 조회합니다."""
    db_support_ticket = crud.get_support_ticket(db, ticket_id=ticket_id)
    if db_support_ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )
    return db_support_ticket


@router.get("/user/{user_id}", response_model=List[SupportTicket], summary="사용자의 지원 티켓 조회")
def get_support_tickets_by_user_id(
    user_id: int,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """사용자의 지원 티켓 목록을 조회합니다."""
    support_tickets = crud.get_support_tickets_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return support_tickets


@router.get("/status/{status}", response_model=List[SupportTicket], summary="상태별 지원 티켓 조회")
def get_support_tickets_by_status(
    status: TicketStatus,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """상태별로 지원 티켓 목록을 조회합니다."""
    support_tickets = crud.get_support_tickets_by_status(db, status=status, skip=skip, limit=limit)
    return support_tickets


@router.get("/priority/{priority}", response_model=List[SupportTicket], summary="우선순위별 지원 티켓 조회")
def get_support_tickets_by_priority(
    priority: TicketPriority,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """우선순위별로 지원 티켓 목록을 조회합니다."""
    support_tickets = crud.get_support_tickets_by_priority(db, priority=priority, skip=skip, limit=limit)
    return support_tickets


@router.get("/type/{ticket_type}", response_model=List[SupportTicket])
def get_support_tickets_by_type(
    ticket_type: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """타입별로 지원 티켓 목록을 조회합니다."""
    support_tickets = crud.get_support_tickets_by_type(db, ticket_type=ticket_type, skip=skip, limit=limit)
    return support_tickets


@router.get("/user/{user_id}/status/{status}", response_model=List[SupportTicket])
def get_support_tickets_by_user_and_status(
    user_id: int,
    status: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자의 특정 상태 지원 티켓 목록을 조회합니다."""
    support_tickets = crud.get_support_tickets_by_user_and_status(db, user_id=user_id, status=status, skip=skip, limit=limit)
    return support_tickets


@router.get("/", response_model=List[SupportTicket], summary="지원 티켓 목록 조회")
def get_support_tickets(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 지원 티켓을 조회합니다."""
    support_tickets = crud.get_support_tickets(db, skip=skip, limit=limit)
    return support_tickets


@router.put("/{ticket_id}", response_model=SupportTicket, summary="지원 티켓 업데이트")
def update_support_ticket(
    ticket_id: int,
    support_ticket: SupportTicketUpdate,
    db: Session = Depends(get_db)
):
    """지원 티켓을 업데이트합니다."""
    # 우선순위 검증
    if support_ticket.priority is not None:
        valid_priorities = ["low", "medium", "high", "urgent"]
        if support_ticket.priority not in valid_priorities:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Priority must be one of: {valid_priorities}"
            )
    
    # 상태 검증
    if support_ticket.status is not None:
        valid_statuses = ["open", "in_progress", "resolved", "closed"]
        if support_ticket.status not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Status must be one of: {valid_statuses}"
            )
    
    db_support_ticket = crud.update_support_ticket(db, ticket_id=ticket_id, support_ticket=support_ticket)
    if db_support_ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )
    return db_support_ticket


@router.put("/{ticket_id}/status", response_model=SupportTicket)
def update_support_ticket_status(
    ticket_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    """지원 티켓 상태를 업데이트합니다."""
    valid_statuses = ["open", "in_progress", "resolved", "closed"]
    if status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Status must be one of: {valid_statuses}"
        )
    
    db_support_ticket = crud.update_support_ticket_status(db, ticket_id=ticket_id, status=status)
    if db_support_ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )
    return db_support_ticket


@router.put("/{ticket_id}/priority", response_model=SupportTicket)
def update_support_ticket_priority(
    ticket_id: int,
    priority: str,
    db: Session = Depends(get_db)
):
    """지원 티켓 우선순위를 업데이트합니다."""
    valid_priorities = ["low", "medium", "high", "urgent"]
    if priority not in valid_priorities:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Priority must be one of: {valid_priorities}"
        )
    
    db_support_ticket = crud.update_support_ticket_priority(db, ticket_id=ticket_id, priority=priority)
    if db_support_ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )
    return db_support_ticket


@router.delete("/{ticket_id}", summary="지원 티켓 삭제")
def delete_support_ticket(ticket_id: int, db: Session = Depends(get_db)):
    """지원 티켓을 삭제합니다."""
    success = crud.delete_support_ticket(db, ticket_id=ticket_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )
    return {"message": "지원 티켓이 성공적으로 삭제되었습니다"}


@router.get("/user/{user_id}/count", summary="사용자 지원 티켓 개수 조회")
def get_ticket_count_by_user_id(
    user_id: int,
    status: str = Query(None, description="티켓 상태 (선택사항)"),
    db: Session = Depends(get_db)
):
    """사용자의 티켓 개수를 조회합니다."""
    count = crud.get_ticket_count_by_user_id(db, user_id=user_id, status=status)
    return {"user_id": user_id, "ticket_count": count, "status": status}


@router.get("/status/{status}/count", summary="상태별 지원 티켓 개수 조회")
def get_ticket_count_by_status(
    status: TicketStatus,
    db: Session = Depends(get_db)
):
    """상태별 티켓 개수를 조회합니다."""
    count = crud.get_ticket_count_by_status(db, status=status)
    return {"status": status, "ticket_count": count}


@router.get("/priority/{priority}/count")
def get_ticket_count_by_priority(
    priority: TicketPriority,
    db: Session = Depends(get_db)
):
    """우선순위별 티켓 개수를 조회합니다."""
    count = crud.get_ticket_count_by_priority(db, priority=priority)
    return {"priority": priority, "ticket_count": count}


@router.get("/user/{user_id}/recent")
def get_recent_support_tickets_by_user_id(
    user_id: int,
    days: int = Query(30, description="조회할 일수"),
    db: Session = Depends(get_db)
):
    """사용자의 최근 지원 티켓을 조회합니다."""
    support_tickets = crud.get_recent_support_tickets_by_user_id(db, user_id=user_id, days=days)
    return {"user_id": user_id, "days": days, "support_tickets": support_tickets}


@router.get("/open/priority/{priority}")
def get_open_tickets_by_priority(
    priority: str = Path(..., description="우선순위 (필수)"),
    db: Session = Depends(get_db)
):
    """열린 티켓을 우선순위별로 조회합니다."""
    support_tickets = crud.get_open_tickets_by_priority(db, priority=priority)
    return {"priority": priority, "open_tickets": support_tickets} 