// src/app/signup/hooks/useSteps.ts - 동적 회원가입 단계 관리
import { useMemo } from 'react';
import { useBaseSteps } from './useBaseSteps';
import { useInterestKeywords, useIdealStepData } from './useInterestKeywords';

export interface StepData {
  id: string;
  question: string;
  type: string;
  placeholder?: string;
  icon: string;
  field?: string | number;
  hasVerification?: boolean;
  options?: Array<{ display: string; value: string }>;
  primaryOptions?: Array<{ display: string; value: string }>;
  provinces?: string[];
  subtitle?: string;
  isIdealMode?: boolean;
  [key: string]: unknown;
}

export const useSteps = (formData: Record<string, unknown>): StepData[] => {
  const baseSteps = useBaseSteps();
  const { keywordOptions } = useInterestKeywords();

  // 선택된 키워드들 가져오기 (메모이제이션)
  const idealKeywords = useMemo(() => 
    Array.isArray(formData.idealKeywords) ? formData.idealKeywords : [], 
    [formData.idealKeywords]
  );
  const idealKeywordsCompleted = formData.idealKeywordsCompleted === true;
  
  console.log('🔍 useSteps 호출:', {
    idealKeywords,
    idealKeywordsCompleted,
    keywordCount: idealKeywords.length
  });

  // 키워드 ID를 priority_code로 매핑하는 맵 생성 (메모이제이션)
  const priorityCodeMap = useMemo(() => {
    const map: Record<string, string> = {};
    idealKeywords.forEach(keywordId => {
      const keywordOption = keywordOptions.find(option => option.id === keywordId);
      if (keywordOption) {
        map[keywordId] = keywordOption.apiField;
      }
    });
    return map;
  }, [idealKeywords, keywordOptions]);

  // 키워드 선택이 완료된 경우에만 실제 API 데이터 가져오기
  const idealStepData = useIdealStepData(idealKeywords, priorityCodeMap, idealKeywordsCompleted);

  // priority_code에 따른 단계 매핑 (API 데이터 사용)
  const getPriorityStepConfig = (priorityCode: string, keywordId: string): StepData | null => {
    const stepData = idealStepData[keywordId];
    
    if (!stepData) {
      return null; // 아직 로딩 중이거나 에러
    }

    const iconMap: Record<string, string> = {
      'height_ranges': '📏',
      'weight_ranges': '⚖️',
      'location_types': '📍',
      'children_status_types': '👶',
      'income_levels': '💰',
      'marital_status_types': '💒',
      'religion_types': '🙏',
      'education_levels': '🎓',
      'smoking_types': '🚭',
      'drinking_types': '🍷',
      'job_categories': '💼'
    };

    const questionMap: Record<string, string> = {
      'height_ranges': '선호하는 상대방의\n키 범위는?',
      'weight_ranges': '선호하는 상대방의\n체형은?',
      'location_types': '선호하는 상대방의\n거주 지역은?',
      'children_status_types': '상대방의 자녀 계획에 대한\n선호도는?',
      'income_levels': '선호하는 상대방의\n연소득 수준은?',
      'marital_status_types': '선호하는 상대방의\n결혼 경험은?',
      'religion_types': '선호하는 상대방의\n종교는?',
      'education_levels': '선호하는 상대방의\n학력은?',
      'smoking_types': '선호하는 상대방의\n흡연 여부는?',
      'drinking_types': '선호하는 상대방의\n음주 여부는?',
      'job_categories': '선호하는 상대방의\n직업 분야는?'
    };

    return {
      id: `ideal-${keywordId}`,
      question: questionMap[priorityCode] || '선호하는 조건을\n선택해주세요',
      type: 'select', // 모든 이상형 세부 선택을 select 타입으로 통일
      icon: iconMap[priorityCode] || '💕',
      field: `ideal_${keywordId}_value`,
      options: stepData.options,
      isIdealMode: true
    };
  };

     // 동적 단계 생성
   const getSteps = () => {
     let idealDetailSteps: StepData[] = [];
     
     // 키워드 선택이 완료된 경우에만 상세 선택 단계들 생성
     if (idealKeywordsCompleted && idealKeywords.length > 0) {
       console.log('🎯 이상형 세부 선택 단계 생성 시작:', idealKeywords);
       console.log('🔍 priorityCodeMap:', priorityCodeMap);
       console.log('🔍 idealStepData:', idealStepData);
       
       idealDetailSteps = idealKeywords
         .map((keywordId: string) => {
           const priorityCode = priorityCodeMap[keywordId];
           
           if (!priorityCode) {
             console.warn(`⚠️ 키워드 ${keywordId}에 대한 priority_code를 찾을 수 없습니다.`);
             return null;
           }

           console.log(`🔍 키워드 ${keywordId} -> priorityCode: ${priorityCode}`);

           // priority_code에 맞는 단계 설정 가져오기 (API 데이터 기반)
           const stepConfig = getPriorityStepConfig(priorityCode, keywordId);
           
           if (!stepConfig) {
             // 아직 로딩 중인 경우 로딩 단계 반환
             console.log(`⏳ ${keywordId} 로딩 중 - 로딩 단계 생성`);
             return {
               id: `ideal-loading-${keywordId}`,
               question: '선호 조건 정보를\n불러오는 중...',
               type: 'loading',
               icon: '⏳',
               field: `ideal_${keywordId}_loading`,
               isIdealMode: true
             };
           }

           console.log(`✅ 이상형 단계 생성: ${stepConfig.id} (${stepConfig.type})`);
           console.log(`   - 질문: ${stepConfig.question}`);
           console.log(`   - 필드: ${stepConfig.field}`);
           console.log(`   - 옵션: ${stepConfig.options?.length || 0}개`);
           return stepConfig;
         })
         .filter(Boolean) as StepData[]; // null 값들을 제거하고 타입 캐스팅
     }

     // 약관동의 단계 추가
     const termsStep: StepData = {
       id: 'terms',
       question: '서비스 이용을 위해\n약관에 동의해주세요',
       type: 'terms',
       icon: '📋',
       field: 'terms'
     };

     const finalSteps = [...baseSteps, ...idealDetailSteps, termsStep];
     console.log('🔍 생성된 이상형 단계들:', idealDetailSteps.map(step => ({ id: step.id, type: step.type, question: step.question })));
     console.log(`🔍 최종 전체 단계 목록 (총 ${finalSteps.length}개):`, finalSteps.map(step => ({ 
       id: step.id, 
       type: step.type, 
       isIdealMode: (step as any).isIdealMode || false 
     })));
     return finalSteps;
   };

   return getSteps();
}; 