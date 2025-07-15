import { http } from '@/lib/httpClient';

// ID 중복 체크 API 호출
export const checkUserIdDuplicate = async (userId) => {
  try {
    console.log('🔍 ID 중복 체크 API 호출 시작');
    console.log('🔍 체크할 ID:', userId);
    
    const response = await http.post('/api/v1/users/check-user-id', {
      user_id: userId
    });
    
    console.log('✅ ID 중복 체크 응답:', response);
    console.log('✅ 응답 데이터:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ ID 중복 체크 API 오류:', error);
    console.error('❌ 오류 응답:', error.response?.data);
    console.error('❌ 오류 상태:', error.response?.status);
    
    if (error.response) {
      throw new Error(`ID 중복 체크 실패: ${error.response.data?.message || error.response.statusText}`);
    } else if (error.request) {
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
    } else {
      throw new Error(`요청 오류: ${error.message}`);
    }
  }
};

// 회원가입 API 호출
export const signup = async (signupData) => {
  try {
    console.log('🚀 회원가입 API 호출 시작');
    console.log('🚀 전송할 데이터:', signupData);
    console.log('🚀 API Base URL:', process.env.NEXT_PUBLIC_API_URL);
    console.log('🚀 전체 요청 URL:', `${process.env.NEXT_PUBLIC_API_URL}/api/v1/users/signup`);
    
    const response = await http.post('/api/v1/users/signup', signupData);
    
    console.log('✅ 회원가입 API 응답:', response);
    console.log('✅ 응답 데이터:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ 회원가입 API 오류:', error);
    console.error('❌ 오류 응답:', error.response?.data);
    console.error('❌ 오류 상태:', error.response?.status);
    console.error('❌ 요청 설정:', error.config);
    
    // 에러 정보를 더 자세히 로깅
    if (error.response) {
      // 서버가 응답을 반환한 경우
      throw new Error(`회원가입 실패: ${error.response.data?.message || error.response.statusText}`);
    } else if (error.request) {
      // 요청이 전송되었지만 응답을 받지 못한 경우
      throw new Error('서버에 연결할 수 없습니다. 네트워크를 확인해주세요.');
    } else {
      // 요청 설정 중에 오류가 발생한 경우
      throw new Error(`요청 오류: ${error.message}`);
    }
  }
};

// 이상형 질문 템플릿 조회 (기존 유지)
export const getIdealQuestionTemplates = async () => {
  try {
    console.log('🔍 이상형 질문 템플릿 조회 시작');
    
    const response = await http.get('/api/v1/user-ideal-preferences/');
    
    console.log('✅ 이상형 질문 템플릿 응답:', response);
    
    return response.data;
  } catch (error) {
    console.error('❌ 이상형 질문 템플릿 조회 오류:', error);
    throw error;
  }
};
