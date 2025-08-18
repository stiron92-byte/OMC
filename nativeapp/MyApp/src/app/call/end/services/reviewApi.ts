// src/app/call/end/services/reviewApi.ts
import { httpAuth } from '../../../../lib/httpClient';

export interface CallReviewData {
  callId: string;
  rating: number;
  comment?: string;
  revieweeUserCode?: string; // 후기를 받을 상대방의 user_code
}

export interface CallReviewResponse {
  success: boolean;
  message: string;
  reviewId?: string;
}

/**
 * 통화 후기 제출
 */
export const submitCallReview = async (
  reviewData: CallReviewData,
): Promise<CallReviewResponse> => {
  try {
    console.log('📝 통화 후기 제출 시작:', reviewData);

    const response = await httpAuth.post('/api/v1/call-reviews', {
      call_id: reviewData.callId,
      rating: reviewData.rating,
      comment: reviewData.comment || '',
      reviewee_user_code: reviewData.revieweeUserCode,
    });

    console.log('✅ 통화 후기 제출 성공:', response.data);

    return {
      success: true,
      message: '후기가 성공적으로 제출되었습니다.',
      reviewId: response.data.review_id,
    };
  } catch (error: any) {
    console.error('❌ 통화 후기 제출 실패:', error);

    if (error.response?.status === 400) {
      return {
        success: false,
        message: '잘못된 요청입니다. 다시 시도해주세요.',
      };
    }

    if (error.response?.status === 404) {
      return {
        success: false,
        message: '통화 정보를 찾을 수 없습니다.',
      };
    }

    if (error.response?.status === 409) {
      return {
        success: false,
        message: '이미 후기를 작성하셨습니다.',
      };
    }

    return {
      success: false,
      message: '후기 제출 중 오류가 발생했습니다.',
    };
  }
};

/**
 * 특정 통화의 후기 조회
 */
export const getCallReviews = async (callId: string) => {
  try {
    console.log('📖 통화 후기 조회 시작:', callId);

    const response = await httpAuth.get(`/api/v1/call-reviews/${callId}`);

    console.log('✅ 통화 후기 조회 성공:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ 통화 후기 조회 실패:', error);
    throw error;
  }
};
