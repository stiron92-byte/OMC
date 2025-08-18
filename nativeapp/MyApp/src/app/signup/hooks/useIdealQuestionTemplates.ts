// src/app/signup/hooks/useIdealQuestionTemplates.ts - 이상형 질문 템플릿 관리 Hook
import { useState, useEffect } from 'react';
import { 
  getHeightRanges, 
  getWeightRanges, 
  getLocation, 
  getJobCategories,
  getEducationLevels,
  getIncomeLevels,
  getMaritalStatusTypes,
  getChildrenStatusTypes,
  getReligionTypes,
  getSmokingTypes,
  getDrinkingTypes
} from '../services/signupApi';

// 템플릿 타입 정의
export interface QuestionTemplate {
  question: string;
  icon: string;
  field: string;
  type?: string; // 질문 타입 (select, location, job 등)
  options?: Array<{ display: string; value: string }>; // 옵션 형태 수정
  displayName?: string;
  sortOrder?: number;
  hasSubSelection?: boolean; // 세부선택 여부
}

// 키워드 ID와 API 필드명 매핑
const keywordToApiFieldMapping: Record<string, string> = {
  // 키워드 ID는 underscore가 제거된 형태로 생성됨 (예: height_ranges -> heightranges)
  heightranges: 'height_ranges',
  weightranges: 'weight_ranges', 
  locationtypes: 'location_types',
  haschildren: 'children_status_types',
  childrenstatustypes: 'children_status_types',
  incomelevels: 'income_levels',
  maritalstatustypes: 'marital_status_types',
  religiontypes: 'religion_types',
  educationlevels: 'education_levels',
  jobcategories: 'job_categories',
  smokingtypes: 'smoking_types',
  drinkingtypes: 'drinking_types',
};

// 질문 텍스트 매핑
const questionMapping: Record<string, string> = {
  height_ranges: '선호하는 상대방의\n키는?',
  weight_ranges: '선호하는 상대방의\n체형은?',
  location_types: '선호하는 상대방의\n거주 지역은?',
  children_status_types: '상대방의 자녀 계획에 대한\n선호도는?',
  income_levels: '선호하는 상대방의\n연소득 수준은?',
  marital_status_types: '선호하는 상대방의\n결혼 경험은?',
  religion_types: '선호하는 상대방의\n종교는?',
  education_levels: '선호하는 상대방의\n학력은?',
  job_categories: '선호하는 상대방의\n직업 분야는?',
  smoking_types: '선호하는 상대방의\n흡연 여부는?',
  drinking_types: '선호하는 상대방의\n음주 여부는?',
};

// 아이콘 매핑
const iconMapping: Record<string, string> = {
  height_ranges: '📏',
  weight_ranges: '⚖️',
  location_types: '📍',
  children_status_types: '👶',
  income_levels: '💰',
  marital_status_types: '💒',
  religion_types: '🙏',
  education_levels: '🎓',
  job_categories: '💼',
  smoking_types: '🚭',
  drinking_types: '🍷',
};

export const useIdealQuestionTemplates = () => {
  const [idealQuestionTemplates, setIdealQuestionTemplates] = useState<Record<string, QuestionTemplate>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchIdealPriorityTypes = async () => {
      try {
        setLoading(true);
        console.log('💕 이상형 질문 템플릿 로딩 시작...');
        
        // 모든 마스터데이터를 병렬로 가져오기
        const [
          heightData,
          weightData,
          locationData,
          jobData,
          educationData,
          incomeData,
          maritalData,
          childrenData,
          religionData,
          smokingData,
          drinkingData
        ] = await Promise.all([
          getHeightRanges().catch(() => []),
          getWeightRanges().catch(() => []),
          getLocation().catch(() => []),
          getJobCategories().catch(() => []),
          getEducationLevels().catch(() => []),
          getIncomeLevels().catch(() => []),
          getMaritalStatusTypes().catch(() => []),
          getChildrenStatusTypes().catch(() => []),
          getReligionTypes().catch(() => []),
          getSmokingTypes().catch(() => []),
          getDrinkingTypes().catch(() => [])
        ]);

        // 템플릿 생성
        const templates: Record<string, QuestionTemplate> = {};

        // 각 데이터를 템플릿으로 변환
        const dataMapping = {
          height_ranges: heightData,
          weight_ranges: weightData,
          location_types: locationData,
          job_categories: jobData,
          education_levels: educationData,
          income_levels: incomeData,
          marital_status_types: maritalData,
          children_status_types: childrenData,
          religion_types: religionData,
          smoking_types: smokingData,
          drinking_types: drinkingData
        };

        Object.entries(dataMapping).forEach(([apiField, data]) => {
          if (Array.isArray(data) && data.length > 0) {
            // 데이터를 옵션 형태로 변환
            const options = data.map((item: any) => {
              // 각 마스터데이터의 구조에 맞게 변환
              const value = item.code || item.height_code || item.weight_code || 
                          item.status_code || item.children_code || item.religion_code || 
                          item.education_code || item.income_code || item.smoking_code || 
                          item.drinking_code || item.location_code || item.job_code || 
                          item.value;
              const display = item.display_name || item.name || item.display || item.label;
              
              return { display, value };
            }).filter(opt => opt.display && opt.value);

            console.log(`✅ ${apiField} 템플릿 생성:`, options.length, '개 옵션');

            templates[apiField] = {
              question: questionMapping[apiField] || `선호하는 ${apiField}을\n선택해주세요`,
              icon: iconMapping[apiField] || '💕',
              field: `ideal${apiField.charAt(0).toUpperCase() + apiField.slice(1)}`,
              type: apiField === 'location_types' ? 'location' : 
                    apiField === 'job_categories' ? 'job' : 'select',
              options,
              hasSubSelection: apiField === 'location_types' || apiField === 'job_categories'
            };
          }
        });

        console.log('🔄 API 기반 이상형 템플릿 데이터 로딩 완료:', Object.keys(templates));
        setIdealQuestionTemplates(templates);
        setError(null);
        
      } catch (err) {
        console.error('이상형 우선순위 타입 로딩 실패:', err);
        setError(err as Error);
        
        // 실패 시 빈 템플릿 사용
        setIdealQuestionTemplates({});
      } finally {
        setLoading(false);
      }
    };

    fetchIdealPriorityTypes();
  }, []);

  // 키워드 ID로 해당하는 이상형 질문 템플릿 반환
  const getIdealQuestionTemplateByKeyword = (keywordId: string): QuestionTemplate | null => {
    const apiField = keywordToApiFieldMapping[keywordId];
    
    if (!apiField) {
      console.warn(`⚠️ 알 수 없는 키워드 ID: ${keywordId}`);
      console.log(`🔍 사용 가능한 키워드들:`, Object.keys(keywordToApiFieldMapping));
      return null;
    }
    
    const template = idealQuestionTemplates[apiField];
    
    if (!template) {
      console.warn(`⚠️ 템플릿을 찾을 수 없음: ${apiField}`);
      console.log(`🔍 사용 가능한 템플릿들:`, Object.keys(idealQuestionTemplates));
      return null;
    }
    
    console.log(`✅ 템플릿 매칭 성공: ${keywordId} -> ${apiField} (${template.question})`);
    return template;
  };

  return {
    idealQuestionTemplates,
    loading,
    error,
    getIdealQuestionTemplateByKeyword,
    // 순서대로 정렬된 템플릿 키 배열 반환
    sortedTemplateKeys: Object.entries(idealQuestionTemplates)
      .sort(([, a], [, b]) => (a.sortOrder || 0) - (b.sortOrder || 0))
      .map(([key]) => key)
  };
}; 