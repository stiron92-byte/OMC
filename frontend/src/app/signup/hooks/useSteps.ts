// src/app/signup/hooks/useSteps.ts
'use client'
import { useBaseSteps } from './useBaseSteps';
import { useIdealQuestionTemplates } from './useIdealQuestionTemplates';

export const useSteps = (formData: any) => {
  const baseSteps = useBaseSteps();
  const idealQuestionTemplates = useIdealQuestionTemplates();

  // 동적 단계 생성
  const getSteps = () => {
    const idealSteps = formData.idealKeywords.map((keywordId: string) => {
      const template = idealQuestionTemplates[keywordId];
      return {
        id: `ideal-${keywordId}`,
        question: template.question,
        type: 'select',
        icon: template.icon,
        field: template.field,
        options: template.options
      };
    });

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