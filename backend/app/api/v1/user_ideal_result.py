from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.schemas.user_ideal_result import UserIdealResultCreate, UserIdealResult
from app.crud.user_ideal_result import create_user_ideal_result, get_user_ideal_result, get_user_ideal_results_by_user, delete_user_ideal_result
from app.database import get_db

router = APIRouter()

@router.post("/", response_model=UserIdealResult)
def create_result(result: UserIdealResultCreate, db: Session = Depends(get_db)):
    return create_user_ideal_result(db, result)

@router.get("/{result_id}", response_model=UserIdealResult)
def read_result(result_id: int, db: Session = Depends(get_db)):
    result = get_user_ideal_result(db, result_id)
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    return result

@router.get("/user/{user_id}", response_model=List[UserIdealResult])
def read_results_by_user(user_id: int, db: Session = Depends(get_db)):
    return get_user_ideal_results_by_user(db, user_id)

@router.delete("/{result_id}", response_model=UserIdealResult)
def delete_result(result_id: int, db: Session = Depends(get_db)):
    result = delete_user_ideal_result(db, result_id)
    if not result:
        raise HTTPException(status_code=404, detail="Result not found")
    return result 