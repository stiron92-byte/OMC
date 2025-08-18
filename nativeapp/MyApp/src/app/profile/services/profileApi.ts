// src/app/profile/services/profileApi.ts - 프로필 관련 API 서비스
import { httpAuth } from '../../../lib/httpClient';
import { checkNicknameDuplicate } from '../../signup/services/signupApi';

// 닉네임 중복체크 (회원가입 서비스 재사용)
export { checkNicknameDuplicate };

// 프로필 업데이트 API
export const updateProfile = async (
  userCode: string,
  profileData: { nickname: string },
): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('📝 프로필 업데이트 API 호출:', { userCode, profileData });

    const response = await httpAuth.put(
      `/api/v1/mypage/${userCode}`,
      profileData,
    );

    console.log('✅ 프로필 업데이트 API 응답:', response.data);

    return {
      success: true,
      message: '프로필이 성공적으로 업데이트되었습니다',
    };
  } catch (error: any) {
    console.error('❌ 프로필 업데이트 API 실패:', error);

    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
      });

      return {
        success: false,
        message: error.response.data?.message || '서버 오류가 발생했습니다',
      };
    }

    return {
      success: false,
      message: '네트워크 오류가 발생했습니다',
    };
  }
};
