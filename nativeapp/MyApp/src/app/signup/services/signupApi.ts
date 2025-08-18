// src/app/signup/services/signupApi.ts - 회원가입 관련 API 서비스
import httpClient from '../../../lib/httpClient';

// 사용자 ID 중복 체크 API
export const checkUserIdDuplicate = async (
  userId: string,
): Promise<{ available: boolean; message: string }> => {
  try {
    console.log('🔍 ID 중복 체크 API 호출:', userId);

    const response = await httpClient.post('/api/v1/users/check-user-id', {
      user_id: userId,
    });

    console.log('✅ ID 중복 체크 API 응답:', response.data);

    if (response.data && typeof response.data.available === 'boolean') {
      return {
        available: response.data.available,
        message:
          response.data.message ||
          (response.data.available
            ? '사용 가능한 ID입니다'
            : '이미 사용중인 ID입니다'),
      };
    }

    // 예상과 다른 응답 구조인 경우
    console.warn('⚠️ 예상과 다른 ID 체크 응답 구조:', response.data);
    return {
      available: false,
      message: '응답을 처리할 수 없습니다',
    };
  } catch (error: any) {
    console.error('❌ ID 중복 체크 API 실패:', error);

    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
      });

      return {
        available: false,
        message: error.response.data?.message || '서버 오류가 발생했습니다',
      };
    }

    return {
      available: false,
      message: '네트워크 오류가 발생했습니다',
    };
  }
};

// 닉네임 중복 체크 API
export const checkNicknameDuplicate = async (
  nickname: string,
): Promise<{ available: boolean; message: string }> => {
  try {
    console.log('🔍 닉네임 중복 체크 API 호출:', nickname);

    const response = await httpClient.post('/api/v1/users/check-nickname', {
      nickname: nickname,
    });

    console.log('✅ 닉네임 중복 체크 API 응답:', response.data);

    if (response.data && typeof response.data.available === 'boolean') {
      return {
        available: response.data.available,
        message:
          response.data.message ||
          (response.data.available
            ? '사용 가능한 닉네임입니다'
            : '이미 사용중인 닉네임입니다'),
      };
    }

    // 예상과 다른 응답 구조인 경우
    console.warn('⚠️ 예상과 다른 닉네임 체크 응답 구조:', response.data);
    return {
      available: false,
      message: '응답을 처리할 수 없습니다',
    };
  } catch (error: any) {
    console.error('❌ 닉네임 중복 체크 API 실패:', error);

    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
      });

      return {
        available: false,
        message: error.response.data?.message || '서버 오류가 발생했습니다',
      };
    }

    return {
      available: false,
      message: '네트워크 오류가 발생했습니다',
    };
  }
};

// 회원가입 API
export const signup = async (
  userData: any,
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    console.log('🚀 회원가입 API 호출 시작');
    console.log('🚀 전송할 데이터:', userData);

    const response = await httpClient.post('/api/v1/users/signup', userData);

    console.log('✅ 회원가입 API 응답:', response);
    console.log('✅ 응답 데이터:', response.data);

    return {
      success: true,
      message: '회원가입이 완료되었습니다',
      data: response.data,
    };
  } catch (error: any) {
    console.error('❌ 회원가입 API 오류:', error);

    // 에러 정보를 더 자세히 로깅
    if (error.response) {
      console.error('❌ ========== 회원가입 API 에러 상세 로그 ==========');
      console.error('❌ HTTP 상태 코드:', error.response.status);
      console.error('❌ 상태 텍스트:', error.response.statusText);
      console.error(
        '❌ 응답 헤더:',
        JSON.stringify(error.response.headers, null, 2),
      );
      console.error(
        '❌ 에러 응답 데이터:',
        JSON.stringify(error.response.data, null, 2),
      );

      // 422 에러 (유효성 검사 실패)에 대한 특별 처리
      if (error.response.status === 422) {
        console.error('❌ 422 Unprocessable Entity - 데이터 검증 실패');
        console.error('❌ 서버 검증 에러 상세:', error.response.data);

        if (error.response.data && error.response.data.detail) {
          console.error(
            '❌ 유효성 검사 실패 필드들:',
            error.response.data.detail,
          );
        }
      }

      console.error('❌ =================================================');

      return {
        success: false,
        message:
          error.response.data?.message ||
          `서버 오류 (${error.response.status}): ${error.response.statusText}`,
      };
    } else if (error.request) {
      console.error('❌ 요청 에러 - 서버 응답 없음:', error.request);
      return {
        success: false,
        message: '서버에 연결할 수 없습니다. 네트워크를 확인해주세요.',
      };
    } else {
      console.error('❌ 설정 에러:', error.message);
      return {
        success: false,
        message: `요청 오류: ${error.message}`,
      };
    }
  }
};

/**
 * 공통 마스터 데이터 API 호출 함수
 */
const fetchMasterData = async (
  endpoint: string,
  logEmoji: string,
  description: string,
): Promise<any[]> => {
  try {
    console.log(`${logEmoji} ${description} API 호출 시작...`);

    const response = await httpClient.get(endpoint);

    console.log(`✅ ${description} API 호출 성공:`, response.data);

    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (
      response.data &&
      response.data.data &&
      Array.isArray(response.data.data)
    ) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
  } catch (error: any) {
    console.error(`❌ ${description} API 호출 실패:`, error);

    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }

    // 기본값 반환 또는 에러 재발생
    throw new Error(
      `${description}를 불러오는데 실패했습니다: ${error.message}`,
    );
  }
};

/**
 * 지역 정보를 가져오는 API 함수
 * GET /api/v1/master/location-types/primary?active_only=true
 */
export const getLocation = () =>
  fetchMasterData(
    'api/v1/master/location-types/primary?active_only=true',
    '🌍',
    '지역 정보',
  );

/**
 * 특정 지역의 하위 지역 정보를 가져오는 API 함수
 * GET /api/v1/master/location-types/secondary/{parentId}?active_only=true
 */
export const getSubLocation = async (parentId: string) => {
  console.log(`🌍 하위 지역 정보 API 호출 시작... (parent_id: ${parentId})`);
  return fetchMasterData(
    `api/v1/master/location-types/secondary/${parentId}?active_only=true`,
    '🌍',
    '하위 지역 정보',
  );
};

/**
 * 1차 직업군 정보를 가져오는 API 함수
 * GET /api/v1/master/job-categories/primary?active_only=true
 */
export const getJobCategories = () =>
  fetchMasterData(
    'api/v1/master/job-categories/primary?active_only=true',
    '💼',
    '직업군 정보',
  );

/**
 * 특정 직업군의 하위 직업 정보를 가져오는 API 함수
 * GET /api/v1/master/job-categories/secondary/{primaryCode}?active_only=true
 */
export const getSubJobCategories = async (primaryCode: string) => {
  console.log(
    `💼 하위 직업 정보 API 호출 시작... (primary_code: ${primaryCode})`,
  );
  return fetchMasterData(
    `api/v1/master/job-categories/secondary/${primaryCode}?active_only=true`,
    '💼',
    '하위 직업 정보',
  );
};

/**
 * 학력 정보를 가져오는 API 함수
 * GET /api/v1/master/education-levels?skip=0&limit=100&active_only=true
 */
export const getEducationLevels = () =>
  fetchMasterData(
    'api/v1/master/education-levels?skip=0&limit=100&active_only=true',
    '🎓',
    '학력 정보',
  );

/**
 * 연소득 정보를 가져오는 API 함수
 * GET /api/v1/master/income-levels?skip=0&limit=100&active_only=true
 */
export const getIncomeLevels = () =>
  fetchMasterData(
    'api/v1/master/income-levels?skip=0&limit=100&active_only=true',
    '💰',
    '연소득 정보',
  );

/**
 * 결혼경험 정보를 가져오는 API 함수
 * GET /api/v1/master/marital-status-types?skip=0&limit=100&active_only=true
 */
export const getMaritalStatusTypes = () =>
  fetchMasterData(
    'api/v1/master/marital-status-types?skip=0&limit=100&active_only=true',
    '💒',
    '결혼경험 정보',
  );

/**
 * 자녀여부 정보를 가져오는 API 함수
 * GET /api/v1/master/children-status-types?skip=0&limit=100&active_only=true
 */
export const getChildrenStatusTypes = () =>
  fetchMasterData(
    'api/v1/master/children-status-types?skip=0&limit=100&active_only=true',
    '👶',
    '자녀여부 정보',
  );

/**
 * 종교여부 정보를 가져오는 API 함수
 * GET /api/v1/master/religion-types?skip=0&limit=100&active_only=true
 */
export const getReligionTypes = () =>
  fetchMasterData(
    'api/v1/master/religion-types?skip=0&limit=100&active_only=true',
    '🙏',
    '종교여부 정보',
  );

/**
 * 흡연여부 정보를 가져오는 API 함수
 * GET /api/v1/master/smoking-types?skip=0&limit=100&active_only=true
 */
export const getSmokingTypes = () =>
  fetchMasterData(
    'api/v1/master/smoking-types?skip=0&limit=100&active_only=true',
    '🚭',
    '흡연여부 정보',
  );

/**
 * 음주여부 정보를 가져오는 API 함수
 * GET /api/v1/master/drinking-types?skip=0&limit=100&active_only=true
 */
export const getDrinkingTypes = () =>
  fetchMasterData(
    'api/v1/master/drinking-types?skip=0&limit=100&active_only=true',
    '🍷',
    '음주여부 정보',
  );

/**
 * 이상형 우선순위 정보를 가져오는 API 함수
 * GET /api/v1/master/ideal-priority-types?skip=0&limit=100&active_only=true
 */
export const getIdealPriorityTypes = () =>
  fetchMasterData(
    'api/v1/master/ideal-priority-types?skip=0&limit=100&active_only=true',
    '💝',
    '이상형 우선순위 정보',
  );

/**
 * 키 범위 정보를 가져오는 API 함수
 * GET /api/v1/master/height-ranges?skip=0&limit=100&active_only=true
 */
export const getHeightRanges = () =>
  fetchMasterData(
    'api/v1/master/height-ranges?skip=0&limit=100&active_only=true',
    '📏',
    '키 범위 정보',
  );

/**
 * 몸무게 범위 정보를 가져오는 API 함수
 * GET /api/v1/master/weight-ranges?skip=0&limit=100&active_only=true
 */
export const getWeightRanges = () =>
  fetchMasterData(
    'api/v1/master/weight-ranges?skip=0&limit=100&active_only=true',
    '⚖️',
    '몸무게 범위 정보',
  );
