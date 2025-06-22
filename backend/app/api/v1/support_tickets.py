from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.support_tickets import SupportTicketCreate, SupportTicket
from app.crud.support_tickets import create_support_ticket, get_support_ticket, get_support_tickets_by_user, delete_support_ticket
from app.database import get_db

router = APIRouter()

@router.post("/", response_model=SupportTicket)
def create_ticket(ticket: SupportTicketCreate, db: Session = Depends(get_db)):
    return create_support_ticket(db, ticket)

@router.get("/{ticket_id}", response_model=SupportTicket)
def read_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = get_support_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket

@router.get("/user/{user_id}", response_model=List[SupportTicket])
def read_tickets_by_user(user_id: int, db: Session = Depends(get_db)):
    return get_support_tickets_by_user(db, user_id)

@router.delete("/{ticket_id}", response_model=SupportTicket)
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = delete_support_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket 