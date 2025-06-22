// src/app/call/end/hooks/useReviewForm.ts
'use client'
import { useState } from 'react';

export const useReviewForm = () => {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  const handleSubmitReview = () => {
    if (rating === 0) {
      alert('별점을 선택해주세요!');
      return;
    }
    
    // 후기 제출
    console.log('후기 제출:', { rating, review });
    alert('후기가 등록되었습니다!');
    
    // 초기화
    setShowReviewForm(false);
    setRating(0);
    setReview('');
  };

  return {
    showReviewForm,
    rating,
    review,
    setShowReviewForm,
    setRating,
    setReview,
    handleSubmitReview
  };
};