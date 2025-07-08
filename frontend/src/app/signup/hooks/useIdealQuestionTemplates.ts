// src/app/signup/hooks/useIdealQuestionTemplates.ts
'use client'

import { useState, useEffect } from 'react';
import { getIdealPriorityTypes } from '@/app/signup/api/masterData';

// API 응답 타입 정의
interface PriorityType {
  priority_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

// 템플릿 타입 정의
interface QuestionTemplate {
  question: string;
  icon: string;
  field: string;
  options: string[];
  displayName?: string;
  sortOrder?: number;
}

export const useIdealQuestionTemplates = () => {
  const [idealQuestionTemplates, setIdealQuestionTemplates] = useState<Record<string, QuestionTemplate>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // 기본 템플릿 정의 (API 데이터와 매핑용)
  const baseTemplates: Record<string, QuestionTemplate> = {
    AGE: { 
      question: '선호하는 상대방의\n나이 범위는?', 
      icon: '👤', 
      field: 'idealAge', 
      options: ['40대 초반 (40-44세)', '40대 후반 (45-49세)', '50대 초반 (50-54세)', '50대 후반 (55-59세)', '60대 이상', '나이 상관없음'] 
    },
    
    height_ranges: { 
      question: '선호하는 상대방의\n키는?', 
      icon: '📏', 
      field: 'idealHeight', 
      options: ['150cm 이하', '160cm 이상', '170cm 이상', '175cm 이상', '180cm 이상', '키 상관없음'] 
    },
    
    weight_ranges: { 
      question: '선호하는 상대방의\n체형은?', 
      icon: '⚖️', 
      field: 'idealWeight', 
      options: ['마른 체형', '보통 체형', '통통한 체형', '근육질 체형', '체형 상관없음'] 
    },
    
    location_types: { 
      question: '선호하는 상대방의\n거주 지역은?', 
      icon: '📍', 
      field: 'idealLocation', 
      options: ['서울', '경기도', '부산', '대구', '인천', '광주', '대전', '울산', '기타 지역', '지역 상관없음'] 
    },
    
    children_status_types: { 
      question: '상대방의 자녀 계획에 대한\n선호도는?', 
      icon: '👶', 
      field: 'idealChildren', 
      options: ['자녀를 원하는 분', '자녀를 원하지 않는 분', '기존 자녀가 있어도 괜찮은 분', '자녀 계획 상관없음'] 
    },
    
    income_levels: { 
      question: '선호하는 상대방의\n연소득 수준은?', 
      icon: '💰', 
      field: 'idealIncome', 
      options: ['3천만원 이하', '3천-5천만원', '5천-7천만원', '7천만원-1억원', '1억원 이상', '소득 상관없음'] 
    },
    
    marital_status_types: { 
      question: '선호하는 상대방의\n결혼 경험은?', 
      icon: '💒', 
      field: 'idealMaritalStatus', 
      options: ['미혼', '이혼 경험자', '사별 경험자', '결혼 경험 상관없음'] 
    },
    
    religion_types: { 
      question: '선호하는 상대방의\n종교는?', 
      icon: '🙏', 
      field: 'idealReligion', 
      options: ['기독교', '천주교', '불교', '이슬람교', '기타 종교', '무종교', '종교 상관없음'] 
    },
    
    education_levels: { 
      question: '선호하는 상대방의\n학력은?', 
      icon: '🎓', 
      field: 'idealEducation', 
      options: ['고등학교 졸업', '전문대학 졸업', '대학교 졸업', '대학원 졸업', '박사 학위', '학력 상관없음'] 
    },
    
    smoking_types: { 
      question: '선호하는 상대방의\n흡연 여부는?', 
      icon: '🚭', 
      field: 'idealSmoking', 
      options: ['비흡연자', '가끔 흡연', '흡연자', '흡연 상관없음'] 
    },
    
    drinking_types: { 
      question: '선호하는 상대방의\n음주 여부는?', 
      icon: '🍷', 
      field: 'idealDrinking', 
      options: ['금주', '가끔 음주', '자주 음주', '음주 상관없음'] 
    },
    
    job_categories: { 
      question: '선호하는 상대방의\n직업 분야는?', 
      icon: '💼', 
      field: 'idealJob', 
      options: ['사무직', '전문직 (의사/변호사 등)', '교육직', '공무원', '자영업', 'IT/개발자', '예술/창작직', '서비스업', '학생', '직업 상관없음'] 
    },
  };

  useEffect(() => {
    const fetchIdealPriorityTypes = async () => {
      try {
        setLoading(true);
        const priorityData = await getIdealPriorityTypes() as PriorityType[];
        
        // API 데이터를 기반으로 템플릿 생성
        const dynamicTemplates: Record<string, QuestionTemplate> = {};
        
        // 활성화된 우선순위 타입들만 필터링하고 sort_order로 정렬
        const activePriorities = priorityData
          .filter((item: PriorityType) => item.is_active)
          .sort((a: PriorityType, b: PriorityType) => a.sort_order - b.sort_order);
        
        activePriorities.forEach((priority: PriorityType) => {
          const { priority_code } = priority;
          
          // 기본 템플릿에서 해당하는 템플릿 찾기
          if (baseTemplates[priority_code]) {
            dynamicTemplates[priority_code] = {
              ...baseTemplates[priority_code],
              displayName: priority.display_name,
              sortOrder: priority.sort_order
            };
          }
        });
        
        setIdealQuestionTemplates(dynamicTemplates);
        setError(null);
      } catch (err) {
        console.error('이상형 우선순위 타입 로딩 실패:', err);
        setError(err as Error);
        // 에러 발생 시 기본 템플릿 사용
        setIdealQuestionTemplates(baseTemplates);
      } finally {
        setLoading(false);
      }
    };

    fetchIdealPriorityTypes();
  }, []);

  return {
    idealQuestionTemplates,
    loading,
    error,
    // 순서대로 정렬된 템플릿 키 배열 반환
    sortedTemplateKeys: Object.entries(idealQuestionTemplates)
      .sort(([, a], [, b]) => (a.sortOrder || 0) - (b.sortOrder || 0))
      .map(([key]) => key)
  };
};