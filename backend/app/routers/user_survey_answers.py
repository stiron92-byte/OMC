from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..crud import user_survey_answers as crud
from ..schemas.user_survey_answers import UserSurveyAnswers, UserSurveyAnswersCreate, UserSurveyAnswersUpdate

router = APIRouter(
    prefix="/user-survey-answers",
    tags=["user-survey-answers"]
)


@router.post("/", response_model=UserSurveyAnswers, status_code=status.HTTP_201_CREATED)
def create_user_survey_answer(
    user_survey_answer: UserSurveyAnswersCreate,
    db: Session = Depends(get_db)
):
    """새로운 설문 응답을 생성합니다."""
    return crud.create_user_survey_answer(db=db, user_survey_answer=user_survey_answer)


@router.get("/{answer_id}", response_model=UserSurveyAnswers)
def get_user_survey_answer(answer_id: int, db: Session = Depends(get_db)):
    """ID로 설문 응답을 조회합니다."""
    db_user_survey_answer = crud.get_user_survey_answer(db, answer_id=answer_id)
    if db_user_survey_answer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User survey answer not found"
        )
    return db_user_survey_answer


@router.get("/user/{user_id}", response_model=List[UserSurveyAnswers])
def get_user_survey_answers_by_user_id(
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """사용자별 설문 응답 목록을 조회합니다."""
    answers = crud.get_user_survey_answers_by_user_id(db, user_id=user_id, skip=skip, limit=limit)
    return answers


@router.get("/question/{question_id}", response_model=List[UserSurveyAnswers])
def get_user_survey_answers_by_question_id(
    question_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """질문별 설문 응답 목록을 조회합니다."""
    answers = crud.get_user_survey_answers_by_question_id(db, question_id=question_id, skip=skip, limit=limit)
    return answers


@router.get("/user/{user_id}/question/{question_id}", response_model=UserSurveyAnswers)
def get_user_survey_answers_by_user_and_question(
    user_id: int,
    question_id: int,
    db: Session = Depends(get_db)
):
    """사용자별, 질문별 설문 응답을 조회합니다."""
    answer = crud.get_user_survey_answers_by_user_and_question(db, user_id=user_id, question_id=question_id)
    if answer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User survey answer not found"
        )
    return answer


@router.get("/", response_model=List[UserSurveyAnswers])
def get_user_survey_answers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """모든 설문 응답을 조회합니다."""
    answers = crud.get_user_survey_answers(db, skip=skip, limit=limit)
    return answers


@router.put("/{answer_id}", response_model=UserSurveyAnswers)
def update_user_survey_answer(
    answer_id: int,
    user_survey_answer: UserSurveyAnswersUpdate,
    db: Session = Depends(get_db)
):
    """설문 응답을 업데이트합니다."""
    db_user_survey_answer = crud.update_user_survey_answer(db, answer_id=answer_id, user_survey_answer=user_survey_answer)
    if db_user_survey_answer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User survey answer not found"
        )
    return db_user_survey_answer


@router.delete("/{answer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_survey_answer(answer_id: int, db: Session = Depends(get_db)):
    """설문 응답을 삭제합니다."""
    success = crud.delete_user_survey_answer(db, answer_id=answer_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User survey answer not found"
        )


@router.get("/count/user/{user_id}")
def get_answer_count_by_user_id(user_id: int, db: Session = Depends(get_db)):
    """사용자별 설문 응답 개수를 조회합니다."""
    count = crud.get_answer_count_by_user_id(db, user_id=user_id)
    return {"user_id": user_id, "count": count}


@router.get("/count/question/{question_id}")
def get_answer_count_by_question_id(question_id: int, db: Session = Depends(get_db)):
    """질문별 설문 응답 개수를 조회합니다."""
    count = crud.get_answer_count_by_question_id(db, question_id=question_id)
    return {"question_id": question_id, "count": count}


@router.get("/count/user/{user_id}/question/{question_id}")
def get_answer_count_by_user_and_question(user_id: int, question_id: int, db: Session = Depends(get_db)):
    """사용자별, 질문별 설문 응답 개수를 조회합니다."""
    count = crud.get_answer_count_by_user_and_question(db, user_id=user_id, question_id=question_id)
    return {"user_id": user_id, "question_id": question_id, "count": count} 