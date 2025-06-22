from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import survey_questions as crud
from ..schemas.survey_questions import (
    SurveyQuestion, 
    SurveyQuestionCreate, 
    SurveyQuestionUpdate,
    QuestionType,
    SurveyCategory
)

router = APIRouter(
    prefix="/survey-questions",
    tags=["survey-questions"]
)


@router.post("/", response_model=SurveyQuestion, summary="설문 질문 생성")
def create_survey_question(
    survey_question: SurveyQuestionCreate,
    db: Session = Depends(get_db)
):
    """새로운 설문 질문을 생성합니다."""
    return crud.create_survey_question(db=db, survey_question=survey_question)


@router.get("/{question_id}", response_model=SurveyQuestion, summary="설문 질문 조회")
def read_survey_question(question_id: int, db: Session = Depends(get_db)):
    """ID로 설문 질문을 조회합니다."""
    db_survey_question = crud.get_survey_question(db, question_id=question_id)
    if db_survey_question is None:
        raise HTTPException(status_code=404, detail="설문 질문을 찾을 수 없습니다")
    return db_survey_question


@router.get("/", response_model=List[SurveyQuestion], summary="설문 질문 목록 조회")
def read_survey_questions(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """모든 설문 질문을 조회합니다."""
    survey_questions = crud.get_all_survey_questions(db, skip=skip, limit=limit)
    return survey_questions


@router.get("/category/{category}", response_model=List[SurveyQuestion], summary="카테고리별 설문 질문 조회")
def read_survey_questions_by_category(
    category: SurveyCategory,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 카테고리의 설문 질문을 조회합니다."""
    survey_questions = crud.get_survey_questions_by_category(
        db, category=category, skip=skip, limit=limit
    )
    return survey_questions


@router.get("/type/{question_type}", response_model=List[SurveyQuestion], summary="질문 타입별 설문 질문 조회")
def read_survey_questions_by_type(
    question_type: QuestionType,
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 타입의 설문 질문을 조회합니다."""
    survey_questions = crud.get_survey_questions_by_type(
        db, question_type=question_type, skip=skip, limit=limit
    )
    return survey_questions


@router.get("/active/", response_model=List[SurveyQuestion], summary="활성 설문 질문 조회")
def read_active_survey_questions(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """활성 설문 질문을 조회합니다."""
    survey_questions = crud.get_active_survey_questions(db, skip=skip, limit=limit)
    return survey_questions


@router.get("/required/", response_model=List[SurveyQuestion], summary="필수 설문 질문 조회")
def read_required_survey_questions(
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """필수 설문 질문을 조회합니다."""
    survey_questions = crud.get_required_survey_questions(db, skip=skip, limit=limit)
    return survey_questions


@router.get("/order-range/", response_model=List[SurveyQuestion], summary="순서 범위별 설문 질문 조회")
def read_survey_questions_by_order_range(
    min_order: int = Query(..., ge=1, description="최소 순서"),
    max_order: int = Query(..., ge=1, description="최대 순서"),
    skip: int = Query(0, ge=0, description="건너뛸 레코드 수"),
    limit: int = Query(100, ge=1, le=100, description="가져올 레코드 수"),
    db: Session = Depends(get_db)
):
    """특정 순서 범위의 설문 질문을 조회합니다."""
    survey_questions = crud.get_survey_questions_by_order_range(
        db, min_order=min_order, max_order=max_order, skip=skip, limit=limit
    )
    return survey_questions


@router.get("/category/{category}/next-order", summary="다음 질문 순서 조회")
def read_next_question_order(category: SurveyCategory, db: Session = Depends(get_db)):
    """특정 카테고리의 다음 질문 순서를 조회합니다."""
    next_order = crud.get_next_question_order(db, category=category)
    return {"category": category, "next_order": next_order}


@router.get("/category/{category}/count", summary="카테고리별 질문 개수 조회")
def read_question_count_by_category(category: SurveyCategory, db: Session = Depends(get_db)):
    """특정 카테고리의 질문 개수를 조회합니다."""
    count = crud.get_question_count_by_category(db, category=category)
    return {"category": category, "question_count": count}


@router.get("/type/{question_type}/count", summary="타입별 질문 개수 조회")
def read_question_count_by_type(question_type: QuestionType, db: Session = Depends(get_db)):
    """특정 타입의 질문 개수를 조회합니다."""
    count = crud.get_question_count_by_type(db, question_type=question_type)
    return {"question_type": question_type, "question_count": count}


@router.put("/{question_id}", response_model=SurveyQuestion, summary="설문 질문 업데이트")
def update_survey_question(
    question_id: int,
    survey_question_update: SurveyQuestionUpdate,
    db: Session = Depends(get_db)
):
    """설문 질문을 업데이트합니다."""
    db_survey_question = crud.update_survey_question(
        db, question_id=question_id, survey_question_update=survey_question_update
    )
    if db_survey_question is None:
        raise HTTPException(status_code=404, detail="설문 질문을 찾을 수 없습니다")
    return db_survey_question


@router.put("/category/{category}/reorder", summary="설문 질문 순서 재정렬")
def reorder_survey_questions(category: SurveyCategory, db: Session = Depends(get_db)):
    """특정 카테고리의 설문 질문 순서를 재정렬합니다."""
    success = crud.reorder_survey_questions(db, category=category)
    if success:
        return {"message": f"{category} 카테고리의 질문 순서가 재정렬되었습니다"}
    raise HTTPException(status_code=400, detail="순서 재정렬에 실패했습니다")


@router.delete("/{question_id}", summary="설문 질문 삭제")
def delete_survey_question(question_id: int, db: Session = Depends(get_db)):
    """설문 질문을 삭제합니다."""
    success = crud.delete_survey_question(db, question_id=question_id)
    if not success:
        raise HTTPException(status_code=404, detail="설문 질문을 찾을 수 없습니다")
    return {"message": "설문 질문이 성공적으로 삭제되었습니다"} 