import { http } from '@/lib/httpClient';

/**
 * 지역 정보를 가져오는 API 함수
 * GET /api/v1/master/location-regions/primary?active_only=true
 */
export const getLocation = async () => {
  try {
    console.log('🌍 지역 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/location-regions/primary?active_only=true');
    
    console.log('✅ 지역 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 지역 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`지역 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 특정 지역의 하위 지역 정보를 가져오는 API 함수 (필요시 사용)
 * GET /api/v1/master/location-regions/secondary/{parentId}?active_only=true
 */
export const getSubLocation = async (parentId) => {
  try {
    console.log(`🌍 하위 지역 정보 API 호출 시작... (parent_id: ${parentId})`);
    
    const response = await http.get(`api/v1/master/location-regions/secondary/${parentId}?active_only=true`);
    
    console.log('✅ 하위 지역 정보 API 호출 성공:', response.data);
    
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 하위 지역 정보 API 호출 실패:', error);
    throw new Error(`하위 지역 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 1차 직업군 정보를 가져오는 API 함수
 * GET /api/v1/master/job-categories/primary?active_only=true
 */
export const getJobCategories = async () => {
  try {
    console.log('💼 직업군 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/job-categories/primary?active_only=true');
    
    console.log('✅ 직업군 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 직업군 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`직업군 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 특정 직업군의 하위 직업 정보를 가져오는 API 함수
 * GET /api/v1/master/job-categories/secondary/{primaryCode}?active_only=true
 */
export const getSubJobCategories = async (primaryCode) => {
  try {
    console.log(`💼 하위 직업 정보 API 호출 시작... (primary_code: ${primaryCode})`);
    
    const response = await http.get(`api/v1/master/job-categories/secondary/${primaryCode}?active_only=true`);
    
    console.log('✅ 하위 직업 정보 API 호출 성공:', response.data);
    
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 하위 직업 정보 API 호출 실패:', error);
    throw new Error(`하위 직업 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 학력 정보를 가져오는 API 함수
 * GET /api/v1/master/education-levels?skip=0&limit=100&active_only=true
 */
export const getEducationLevels = async () => {
  try {
    console.log('🎓 학력 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/education-levels?skip=0&limit=100&active_only=true');
    
    console.log('✅ 학력 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 학력 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`학력 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 연소득 정보를 가져오는 API 함수
 * GET /api/v1/master/income-levels?skip=0&limit=100&active_only=true
 */
export const getIncomeLevels = async () => {
  try {
    console.log('💰 연소득 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/income-levels?skip=0&limit=100&active_only=true');
    
    console.log('✅ 연소득 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 연소득 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`연소득 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 결혼경험 정보를 가져오는 API 함수
 * GET /api/v1/master/marital-status-types?skip=0&limit=100&active_only=true
 */
export const getMaritalStatusTypes = async () => {
  try {
    console.log('💒 결혼경험 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/marital-status-types?skip=0&limit=100&active_only=true');
    
    console.log('✅ 결혼경험 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 결혼경험 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`결혼경험 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 자녀여부 정보를 가져오는 API 함수
 * GET /api/v1/master/children-status-types?skip=0&limit=100&active_only=true
 */
export const getChildrenStatusTypes = async () => {
  try {
    console.log('👶 자녀여부 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/children-status-types?skip=0&limit=100&active_only=true');
    
    console.log('✅ 자녀여부 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 자녀여부 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`자녀여부 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 종교여부 정보를 가져오는 API 함수
 * GET /api/v1/master/religion-types?skip=0&limit=100&active_only=true
 */
export const getReligionTypes = async () => {
  try {
    console.log('🙏 종교여부 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/religion-types?skip=0&limit=100&active_only=true');
    
    console.log('✅ 종교여부 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 종교여부 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`종교여부 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 흡연여부 정보를 가져오는 API 함수
 * GET /api/v1/master/smoking-types?skip=0&limit=100&active_only=true
 */
export const getSmokingTypes = async () => {
  try {
    console.log('🚭 흡연여부 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/smoking-types?skip=0&limit=100&active_only=true');
    
    console.log('✅ 흡연여부 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 흡연여부 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`흡연여부 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 음주여부 정보를 가져오는 API 함수
 * GET /api/v1/master/drinking-types?skip=0&limit=100&active_only=true
 */
export const getDrinkingTypes = async () => {
  try {
    console.log('🍷 음주여부 정보 API 호출 시작...');
    
    const response = await http.get('api/v1/master/drinking-types?skip=0&limit=100&active_only=true');
    
    console.log('✅ 음주여부 정보 API 호출 성공:', response.data);
    
    // 응답 데이터 구조 확인
    if (response.data && Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      console.warn('⚠️ 예상과 다른 응답 구조:', response.data);
      return response.data;
    }
    
  } catch (error) {
    console.error('❌ 음주여부 정보 API 호출 실패:', error);
    
    // 에러 상세 정보 로깅
    if (error.response) {
      console.error('응답 에러:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
    } else if (error.request) {
      console.error('요청 에러:', error.request);
    } else {
      console.error('설정 에러:', error.message);
    }
    
    // 기본값 반환 또는 에러 재발생
    throw new Error(`음주여부 정보를 불러오는데 실패했습니다: ${error.message}`);
  }
}; 