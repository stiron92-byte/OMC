// matching API functions
import { httpAuth } from '../../../lib/httpClient';

// 매칭 시작 요청 타입
interface StartMatchingRequest {
  max_candidates: number;
  min_score: number;
}

// 매칭 시작 응답 타입
interface StartMatchingResponse {
  success: boolean;
  matching_id?: string;
  message?: string;
  data?: unknown;
}

// 매칭 시작 API
export const startMatching = async (
  params: StartMatchingRequest = {
    max_candidates: 5,
    min_score: 0.3,
  }
): Promise<StartMatchingResponse> => {
  try {
    console.log('🚀 매칭 시작 API 호출 - 전송 데이터:', params);

    const response = await httpAuth.post(
      '/api/v1/enhanced-matching/start',
      params,
    );

    console.log('✅ 매칭 시작 API 응답:', response.data);

    return response.data;
  } catch (error) {
    console.error('❌ 매칭 시작 API 호출 실패:', error);

    // 에러 정보를 더 자세히 로깅
    if (error && typeof error === 'object' && 'response' in error) {
      // 서버가 응답을 반환한 경우
      const errorResponse = error as {
        response: {
          data?: { message?: string; error?: string };
          statusText?: string;
        };
      };
      const errorMessage =
        errorResponse.response.data?.message ||
        errorResponse.response.data?.error ||
        errorResponse.response.statusText ||
        '매칭 시작에 실패했습니다.';
      throw new Error(errorMessage);
    } else if (error && typeof error === 'object' && 'request' in error) {
      // 요청이 전송되었지만 응답을 받지 못한 경우
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
    } else {
      // 요청 설정 중에 오류가 발생한 경우
      throw new Error(
        `요청 오류: ${
          error instanceof Error ? error.message : '알 수 없는 오류'
        }`,
      );
    }
  }
};