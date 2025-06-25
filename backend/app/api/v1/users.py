from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user import UserSignUp, UserSignUpResponse
from app.crud.users import create_user_signup
from app.database import get_db

router = APIRouter(tags=["users"])

@router.post("/signup", response_model=UserSignUpResponse)
def signup_user(signup_data: UserSignUp, db: Session = Depends(get_db)):
    # TODO: Check if user with the same phone number already exists
    return create_user_signup(db, signup_data) 