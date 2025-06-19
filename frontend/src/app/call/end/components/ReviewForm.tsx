// src/app/call/end/components/ReviewForm.tsx
'use client'
import React from 'react';
import { Star } from 'lucide-react';

interface ReviewFormProps {
  rating: number;
  review: string;
  onRatingChange: (rating: number) => void;
  onReviewChange: (review: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export const ReviewForm = ({
  rating,
  review,
  onRatingChange,
  onReviewChange,
  onSubmit,
  onCancel
}: ReviewFormProps) => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8 animate-slide-up">
      <h4 className="text-lg font-bold text-white mb-4 text-center">후기 작성</h4>
      
      {/* 별점 선택 */}
      <div className="mb-4">
        <p className="text-white/80 text-sm mb-2 text-center">만족도를 평가해주세요</p>
        <div className="flex justify-center space-x-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => onRatingChange(star)}
              className="transition-all duration-200 hover:scale-110"
            >
              <Star
                className={`w-8 h-8 ${
                  star <= rating 
                    ? 'text-yellow-400 fill-current' 
                    : 'text-gray-400'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* 후기 텍스트 */}
      <div className="mb-4">
        <textarea
          value={review}
          onChange={(e) => onReviewChange(e.target.value)}
          placeholder="통화는 어떠셨나요? 솔직한 후기를 남겨주세요."
          className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:border-pink-400 transition-all duration-200"
          rows={3}
          maxLength={200}
        />
        <p className="text-xs text-gray-400 mt-1 text-right">{review.length}/200</p>
      </div>

      {/* 제출 버튼 */}
      <div className="flex space-x-3">
        <button
          onClick={onCancel}
          className="flex-1 bg-gray-600/60 text-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-600/80 transition-all duration-200"
        >
          취소
        </button>
        <button
          onClick={onSubmit}
          className="flex-1 bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
        >
          등록
        </button>
      </div>
    </div>
  );
};