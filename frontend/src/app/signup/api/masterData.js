import { http } from '@/lib/httpClient';

/**
 * 공통 마스터 데이터 API 호출 함수
 * @param {string} endpoint - API 엔드포인트
 * @param {string} logEmoji - 로그에 표시할 이모지
 * @param {string} description - 데이터 설명
 * @returns {Promise<Array>} API 응답 데이터
 */
const fetchMasterData = async (endpoint, logEmoji, description) => {
  try {
    console.log(`${logEmoji} ${description} API 호출 시작...`);
    
    const response = await http.get(endpoint);
    
    console.log(`✅ ${description} API 호출 성공:`, response.data);
    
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
    console.error(`❌ ${description} API 호출 실패:`, error);
    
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
    throw new Error(`${description}를 불러오는데 실패했습니다: ${error.message}`);
  }
};

/**
 * 지역 정보를 가져오는 API 함수
 * GET /api/v1/master/location-types/primary?active_only=true
 */
export const getLocation = () => 
  fetchMasterData('api/v1/master/location-types/primary?active_only=true', '🌍', '지역 정보');

/**
 * 특정 지역의 하위 지역 정보를 가져오는 API 함수 (필요시 사용)
 * GET /api/v1/master/location-types/secondary/{parentId}?active_only=true
 */
export const getSubLocation = async (parentId) => {
  console.log(`🌍 하위 지역 정보 API 호출 시작... (parent_id: ${parentId})`);
  return fetchMasterData(`api/v1/master/location-types/secondary/${parentId}?active_only=true`, '🌍', '하위 지역 정보');
};

/**
 * 1차 직업군 정보를 가져오는 API 함수
 * GET /api/v1/master/job-categories/primary?active_only=true
 */
export const getJobCategories = () => 
  fetchMasterData('api/v1/master/job-categories/primary?active_only=true', '💼', '직업군 정보');

/**
 * 특정 직업군의 하위 직업 정보를 가져오는 API 함수
 * GET /api/v1/master/job-categories/secondary/{primaryCode}?active_only=true
 */
export const getSubJobCategories = async (primaryCode) => {
  console.log(`💼 하위 직업 정보 API 호출 시작... (primary_code: ${primaryCode})`);
  return fetchMasterData(`api/v1/master/job-categories/secondary/${primaryCode}?active_only=true`, '💼', '하위 직업 정보');
};

/**
 * 학력 정보를 가져오는 API 함수
 * GET /api/v1/master/education-levels?skip=0&limit=100&active_only=true
 */
export const getEducationLevels = () => 
  fetchMasterData('api/v1/master/education-levels?skip=0&limit=100&active_only=true', '🎓', '학력 정보');

/**
 * 연소득 정보를 가져오는 API 함수
 * GET /api/v1/master/income-levels?skip=0&limit=100&active_only=true
 */
export const getIncomeLevels = () => 
  fetchMasterData('api/v1/master/income-levels?skip=0&limit=100&active_only=true', '💰', '연소득 정보');

/**
 * 결혼경험 정보를 가져오는 API 함수
 * GET /api/v1/master/marital-status-types?skip=0&limit=100&active_only=true
 */
export const getMaritalStatusTypes = () => 
  fetchMasterData('api/v1/master/marital-status-types?skip=0&limit=100&active_only=true', '💒', '결혼경험 정보');

/**
 * 자녀여부 정보를 가져오는 API 함수
 * GET /api/v1/master/children-status-types?skip=0&limit=100&active_only=true
 */
export const getChildrenStatusTypes = () => 
  fetchMasterData('api/v1/master/children-status-types?skip=0&limit=100&active_only=true', '👶', '자녀여부 정보');

/**
 * 종교여부 정보를 가져오는 API 함수
 * GET /api/v1/master/religion-types?skip=0&limit=100&active_only=true
 */
export const getReligionTypes = () => 
  fetchMasterData('api/v1/master/religion-types?skip=0&limit=100&active_only=true', '🙏', '종교여부 정보');

/**
 * 흡연여부 정보를 가져오는 API 함수
 * GET /api/v1/master/smoking-types?skip=0&limit=100&active_only=true
 */
export const getSmokingTypes = () => 
  fetchMasterData('api/v1/master/smoking-types?skip=0&limit=100&active_only=true', '🚭', '흡연여부 정보');

/**
 * 음주여부 정보를 가져오는 API 함수
 * GET /api/v1/master/drinking-types?skip=0&limit=100&active_only=true
 */
export const getDrinkingTypes = () => 
  fetchMasterData('api/v1/master/drinking-types?skip=0&limit=100&active_only=true', '🍷', '음주여부 정보');

/**
 * 이상형 우선순위 정보를 가져오는 API 함수
 * GET /api/v1/master/ideal-priority-types?skip=0&limit=100&active_only=true
 */
export const getIdealPriorityTypes = () => 
  fetchMasterData('api/v1/master/ideal-priority-types?skip=0&limit=100&active_only=true', '💝', '이상형 우선순위 정보');

/**
 * 몸무게 범위 정보를 가져오는 API 함수
 * GET /api/v1/master/weight-ranges?skip=0&limit=100&active_only=true
 */
export const getWeightRanges = () => 
  fetchMasterData('api/v1/master/weight-ranges?skip=0&limit=100&active_only=true', '⚖️', '몸무게 범위 정보');

/**
 * 키 범위 정보를 가져오는 API 함수
 * GET /api/v1/master/height-ranges?skip=0&limit=100&active_only=true
 */
export const getHeightRanges = () => 
  fetchMasterData('api/v1/master/height-ranges?skip=0&limit=100&active_only=true', '📏', '키 범위 정보'); 