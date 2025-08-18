// src/app/call/end/hooks/useReviewForm.ts
import { useState } from 'react';
import { Alert } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { submitCallReview } from '../services/reviewApi';

export const useReviewForm = () => {
  const route = useRoute();
  const params = (route.params as any) || {};
  const callId = params.callId || 'unknown';

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    if (rating === 0) {
      Alert.alert('알림', '별점을 선택해주세요.');
      return;
    }

    if (isSubmitting) {
      return; // 이미 제출 중인 경우 중복 제출 방지
    }

    try {
      setIsSubmitting(true);
      console.log('⭐ 후기 제출 시작:', { callId, rating, review });

      const result = await submitCallReview({
        callId: callId,
        rating: rating,
        comment: review.trim() || undefined,
        // revieweeUserCode는 추후 상대방 정보에서 가져올 예정
      });

      if (result.success) {
        Alert.alert('후기 제출 완료', '소중한 후기를 남겨주셔서 감사합니다!', [
          {
            text: '확인',
            onPress: () => {
              // 폼 초기화 및 닫기
              setRating(0);
              setReview('');
              setShowReviewForm(false);
            },
          },
        ]);
      } else {
        Alert.alert('후기 제출 실패', result.message);
      }
    } catch (error) {
      console.error('❌ 후기 제출 중 오류:', error);
      Alert.alert(
        '오류',
        '후기 제출 중 문제가 발생했습니다.\n잠시 후 다시 시도해주세요.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRating(0);
    setReview('');
    setShowReviewForm(false);
  };

  return {
    showReviewForm,
    rating,
    review,
    isSubmitting,
    setShowReviewForm,
    setRating,
    setReview,
    handleSubmitReview,
    resetForm,
  };
};
