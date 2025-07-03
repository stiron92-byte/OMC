// src/app/signup/hooks/useSteps.ts
'use client'
import { useBaseSteps } from './useBaseSteps';
import { useIdealQuestionTemplates } from './useIdealQuestionTemplates';

interface FormData {
  idealKeywords?: string[];
  [key: string]: unknown;
}

export const useSteps = (formData: FormData) => {
  const baseSteps = useBaseSteps();
  const idealQuestionTemplates = useIdealQuestionTemplates();

  // 동적 단계 생성
  const getSteps = () => {
    // formData.idealKeywords가 없거나 배열이 아닌 경우 빈 배열로 처리
    const idealKeywords = Array.isArray(formData.idealKeywords) ? formData.idealKeywords : [];
    
    const idealSteps = idealKeywords
      .map((keywordId: string) => {
        const template = idealQuestionTemplates[keywordId as keyof typeof idealQuestionTemplates];
        
        // template이 존재하지 않는 경우 null 반환 (나중에 필터링됨)
        if (!template) {
          console.warn(`⚠️ 키워드 ${keywordId}에 대한 템플릿을 찾을 수 없습니다.`);
          return null;
        }
        
        return {
          id: `ideal-${keywordId}`,
          question: template.question,
          type: 'select',
          icon: template.icon,
          field: template.field,
          options: template.options
        };
      })
      .filter(Boolean); // null 값들을 제거

    const termsStep = {
      id: 'terms',
      question: '서비스 이용을 위해\n약관에 동의해주세요',
      type: 'terms',
      icon: '📋',
      field: 'terms'
    };

    return [...baseSteps, ...idealSteps, termsStep];
  };

  return getSteps();
};