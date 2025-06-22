from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import survey_options as crud
from ..schemas.survey_options import SurveyOption, SurveyOptionCreate, SurveyOptionUpdate

router = APIRouter(
    prefix="/survey-options",
    tags=["survey-options"]
)


@router.post("/", response_model=SurveyOption, status_code=status.HTTP_201_CREATED)
def create_survey_option(
    survey_option: SurveyOptionCreate,
    db: Session = Depends(get_db)
):
    """새로운 설문 옵션을 생성합니다."""
    return crud.create_survey_option(db=db, survey_option=survey_option)


@router.get("/{option_id}", response_model=SurveyOption)
def get_survey_option(option_id: int, db: Session = Depends(get_db)):
    """ID로 설문 옵션을 조회합니다."""
    db_survey_option = crud.get_survey_option(db, option_id=option_id)
    if db_survey_option is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Survey option not found"
        )
    return db_survey_option


@router.get("/question/{question_id}", response_model=List[SurveyOption])
def get_survey_options_by_question_id(
    question_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """질문별 설문 옵션 목록을 조회합니다."""
    options = crud.get_survey_options_by_question_id(db, question_id=question_id, skip=skip, limit=limit)
    return options


@router.get("/question/{question_id}/active", response_model=List[SurveyOption])
def get_active_survey_options_by_question_id(
    question_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """질문별 활성화된 설문 옵션 목록을 조회합니다."""
    options = crud.get_active_survey_options_by_question_id(db, question_id=question_id, skip=skip, limit=limit)
    return options


@router.get("/", response_model=List[SurveyOption])
def get_survey_options(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 설문 옵션을 조회합니다."""
    options = crud.get_survey_options(db, skip=skip, limit=limit)
    return options


@router.put("/{option_id}", response_model=SurveyOption)
def update_survey_option(
    option_id: int,
    survey_option: SurveyOptionUpdate,
    db: Session = Depends(get_db)
):
    """설문 옵션을 업데이트합니다."""
    db_survey_option = crud.update_survey_option(db, option_id=option_id, survey_option=survey_option)
    if db_survey_option is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Survey option not found"
        )
    return db_survey_option


@router.delete("/{option_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_survey_option(option_id: int, db: Session = Depends(get_db)):
    """설문 옵션을 삭제합니다."""
    success = crud.delete_survey_option(db, option_id=option_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Survey option not found"
        )


@router.get("/count/question/{question_id}")
def get_option_count_by_question_id(question_id: int, db: Session = Depends(get_db)):
    """질문별 옵션 개수를 조회합니다."""
    count = crud.get_option_count_by_question_id(db, question_id=question_id)
    return {"question_id": question_id, "count": count}


@router.get("/count/question/{question_id}/active")
def get_active_option_count_by_question_id(question_id: int, db: Session = Depends(get_db)):
    """질문별 활성화된 옵션 개수를 조회합니다."""
    count = crud.get_active_option_count_by_question_id(db, question_id=question_id)
    return {"question_id": question_id, "active_count": count}


@router.get("/order/question/{question_id}", response_model=List[SurveyOption])
def get_options_by_order(
    question_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """질문별 옵션을 순서대로 조회합니다."""
    options = crud.get_options_by_order(db, question_id=question_id, skip=skip, limit=limit)
    return options


@router.put("/{option_id}/order", response_model=SurveyOption)
def update_option_order(
    option_id: int,
    new_order: int,
    db: Session = Depends(get_db)
):
    """옵션의 순서를 업데이트합니다."""
    db_survey_option = crud.update_option_order(db, option_id=option_id, new_order=new_order)
    if db_survey_option is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Survey option not found"
        )
    return db_survey_option 