// src/app/signup/hooks/useInterestKeywords.ts - 관심 키워드 관리 Hook
import { useState, useEffect } from 'react';
import { getIdealPriorityTypes } from '../services/signupApi';

// useIdealStepData 관련 타입들
interface IdealStepDataItem {
  loading: boolean;
  error: Error | null;
  options: Array<{ display: string; value: string }>;
}

interface IdealStepData {
  [keywordId: string]: IdealStepDataItem;
}

// 키워드 아이템 타입 정의
interface KeywordItem {
  id: string;
  label: string;
  icon: string;
  apiField: string; // API에서 사용할 필드명
  sortOrder: number;
}

interface KeywordData {
  keywordOptions: KeywordItem[];
  loading: boolean;
  error: Error | null;
  convertToUserIdealPreferences: (selectedKeywords: string[], formData: Record<string, unknown>) => Record<string, string>;
}

// API 응답 데이터 타입 정의
interface IdealPriorityTypeResponse {
  priority_code?: string;     // 예상 구조
  code?: string;              // 실제 구조일 가능성
  display_name: string;
  api_field?: string;         // API 필드명
  icon?: string;              // 아이콘
  sort_order: number;
  is_active: boolean;
}

// 백업용 하드코딩 데이터
const fallbackKeywords: KeywordItem[] = [
  { id: 'height', label: '키', icon: '📏', apiField: 'height_ranges', sortOrder: 1 },
  { id: 'weight', label: '체형', icon: '⚖️', apiField: 'weight_ranges', sortOrder: 2 },
  { id: 'location', label: '지역', icon: '📍', apiField: 'location_types', sortOrder: 3 },
  { id: 'has_children', label: '자녀', icon: '👶', apiField: 'children_status_types', sortOrder: 4 },
  { id: 'income', label: '연소득', icon: '💰', apiField: 'income_levels', sortOrder: 5 },
  { id: 'maritalStatus', label: '결혼경험', icon: '💒', apiField: 'marital_status_types', sortOrder: 6 },
  { id: 'religion', label: '종교', icon: '🙏', apiField: 'religion_types', sortOrder: 7 },
  { id: 'education', label: '학력', icon: '🎓', apiField: 'education_levels', sortOrder: 8 },
  { id: 'job', label: '직업', icon: '💼', apiField: 'job_categories', sortOrder: 9 },
  { id: 'smoking', label: '흡연', icon: '🚭', apiField: 'smoking_types', sortOrder: 10 },
  { id: 'drinking', label: '음주', icon: '🍷', apiField: 'drinking_types', sortOrder: 11 },
];

export const useInterestKeywords = (): KeywordData => {
  const [keywordOptions, setKeywordOptions] = useState<KeywordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadKeywordOptions = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('💕 관심 키워드 정보 로딩 시작...');
        
        const keywordData = await getIdealPriorityTypes();
        
        console.log('💕 키워드 API 응답:', keywordData);

        // 키워드 데이터 변환 (나이 관련 키워드 제외)
        const transformedKeywordOptions: KeywordItem[] = (keywordData as IdealPriorityTypeResponse[])
          .filter((item: IdealPriorityTypeResponse) => {
            // 활성화된 항목만
            if (!item.is_active) return false;
            
            // 나이 관련 키워드 제외
            const codeValue = item.priority_code || item.code || '';
            const excludeAgeKeywords = ['age', 'ages', 'age_ranges', 'AGE', 'AGES', 'AGE_RANGES'];
            if (excludeAgeKeywords.some(keyword => codeValue.toLowerCase().includes(keyword.toLowerCase()))) {
              console.log(`🚫 나이 관련 키워드 제외: ${codeValue}`);
              return false;
            }
            
            return true;
          })
          .sort((a: IdealPriorityTypeResponse, b: IdealPriorityTypeResponse) => a.sort_order - b.sort_order)
          .map((item: IdealPriorityTypeResponse) => {
            // priority_code 또는 code 중 존재하는 것 사용
            const codeValue = item.priority_code || item.code || `KEYWORD_${item.sort_order}`;
            
            // 기본 아이콘 매핑
            const iconMap: Record<string, string> = {
              'height': '📏', 'weight': '⚖️', 'location': '📍', 'has_children': '👶',
              'income': '💰', 'maritalStatus': '💒', 'religion': '🙏', 'education': '🎓',
              'job': '💼', 'smoking': '🚭', 'drinking': '🍷'
            };
            
            // id를 codeValue의 소문자로 변환
            const id = codeValue.toLowerCase().replace(/_/g, '');
            const icon = item.icon || iconMap[id] || '💝';
            
            return {
              id: id,
              label: item.display_name,
              icon: icon,
              apiField: codeValue, // priority_code를 그대로 사용
              sortOrder: item.sort_order
            };
          });

        setKeywordOptions(transformedKeywordOptions);
        
        console.log('💕 변환된 키워드 옵션:', transformedKeywordOptions);
        
      } catch (err) {
        console.error('키워드 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        console.log('🔄 백업 키워드 데이터 사용');
        setKeywordOptions(fallbackKeywords);
      } finally {
        setLoading(false);
      }
    };

    loadKeywordOptions();
  }, []);

  // 선택된 키워드들을 user_ideal_preferences 형태로 변환하는 함수
  const convertToUserIdealPreferences = (selectedKeywords: string[], formData: Record<string, unknown>) => {
    const preferences: Record<string, string> = {};
    
    selectedKeywords.forEach((keywordId, index) => {
      const keyword = keywordOptions.find(k => k.id === keywordId);
      if (keyword) {
        const priorityNum = index + 1;
        preferences[`priority_${priorityNum}`] = keyword.apiField;
        
        // 실제 선택된 값을 user_ideal_preferences에 저장
        const selectedValue = formData[`ideal_${keywordId}_value`] as string;
        preferences[`priority_${priorityNum}_value`] = selectedValue || '';
      }
    });
    
    return preferences;
  };

  return {
    keywordOptions,
    loading,
    error,
    convertToUserIdealPreferences,
  };
};

// useIdealStepData 훅
export const useIdealStepData = (selectedKeywords: string[], priorityCodeMap: Record<string, string>, shouldFetch: boolean = false) => {
  const [data, setData] = useState<IdealStepData>({});

  // priority_code에 따른 API 함수 매핑
  const getApiFunction = async (priorityCode: string) => {
    const {
      getHeightRanges,
      getWeightRanges,
      getLocation,
      getChildrenStatusTypes,
      getIncomeLevels,
      getMaritalStatusTypes,
      getReligionTypes,
      getEducationLevels,
      getSmokingTypes,
      getDrinkingTypes,
      getJobCategories
    } = await import('../services/signupApi');

    const apiMap: Record<string, () => Promise<unknown>> = {
      'height_ranges': getHeightRanges,
      'weight_ranges': getWeightRanges,
      'location_types': getLocation,
      'children_status_types': getChildrenStatusTypes,
      'income_levels': getIncomeLevels,
      'marital_status_types': getMaritalStatusTypes,
      'religion_types': getReligionTypes,
      'education_levels': getEducationLevels,
      'smoking_types': getSmokingTypes,
      'drinking_types': getDrinkingTypes,
      'job_categories': getJobCategories
    };

    return apiMap[priorityCode];
  };

  useEffect(() => {
    const fetchDataForKeywords = async () => {
      const newData: IdealStepData = {};

      for (const keywordId of selectedKeywords) {
        const priorityCode = priorityCodeMap[keywordId];
        
        if (!priorityCode) {
          console.warn(`⚠️ 키워드 ${keywordId}에 대한 priority_code를 찾을 수 없습니다.`);
          continue;
        }

        // 초기 로딩 상태 설정
        newData[keywordId] = {
          loading: true,
          error: null,
          options: []
        };

        try {
          const apiFunction = await getApiFunction(priorityCode);
          let options: Array<{ display: string; value: string }> = [];

          if (apiFunction) {
            console.log(`🚀 API 호출: ${priorityCode}`);
            const apiData = await apiFunction() as any[];
            
            // API 응답을 옵션 배열로 변환
            options = apiData
              .filter(item => item.is_active !== false)
              .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
              .map(item => ({
                display: item.display_name,
                value: item.code || item.status_code || item.children_code || item.religion_code || item.value || item.id || item.display_name
              }));
          } else {
            console.warn(`⚠️ priority_code ${priorityCode}에 대한 API 함수를 찾을 수 없습니다.`);
            options = [{ display: '선택 불가', value: 'unavailable' }];
          }

          newData[keywordId] = {
            loading: false,
            error: null,
            options
          };

          console.log(`✅ ${priorityCode} 옵션 로딩 완료:`, options.length, '개');

        } catch (error) {
          console.error(`❌ ${priorityCode} API 호출 실패:`, error);
          newData[keywordId] = {
            loading: false,
            error: error as Error,
            options: [{ display: '데이터 로딩 실패', value: 'error' }]
          };
        }
      }

      setData(newData);
    };

    // shouldFetch가 true이고 키워드가 있을 때만 API 호출
    if (shouldFetch && selectedKeywords.length > 0) {
      console.log('🚀 이상형 API 호출 시작:', selectedKeywords);
      fetchDataForKeywords();
    } else {
      // shouldFetch가 false면 데이터 초기화
      setData({});
    }
  }, [selectedKeywords, priorityCodeMap, shouldFetch]);

  return data;
}; 