// src/app/signup/matchingtest/hooks/useTestQuestions.ts
'use client'

import { useState, useEffect } from 'react';
import { httpAuth } from '@/lib/httpClient';
import { useAuth } from '../../../login/store/AuthContext';

// API 응답 타입 정의
interface ApiOption {
  option_id: number;
  content: string;
  score: number;
  option_order: number;
  is_active: boolean;
  question_id: number;
  created_at: string;
  updated_at: string;
}

interface ApiQuestion {
  question_id: number;
  content: string;
  category_id: number;
  question_type: string;
  question_order: number;
  is_active: boolean;
  options: ApiOption[];
  created_at: string;
  updated_at: string;
}

// 컴포넌트에서 사용할 타입
interface QuestionOption {
  id: string;
  text: string;
  desc: string;
  score: number;
}

interface Question {
  id: string;
  question: string;
  icon: string;
  options: QuestionOption[];
  category_id: number;
  question_order: number;
}

export const useTestQuestions = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { state } = useAuth();

  // 카테고리별 아이콘 매핑
  const getCategoryIcon = (categoryId: number) => {
    const iconMap: { [key: number]: string } = {
      1: '💕', // 기본 성격/생활
      2: '🤝', // 사회성/외향성
      3: '💝', // 감정 안정성
      4: '🌟', // 활동/취미
    };
    return iconMap[categoryId] || '💕';
  };

  // API 응답을 컴포넌트 형태로 변환
  const transformApiData = (apiQuestions: ApiQuestion[]): Question[] => {
    return apiQuestions.map((apiQuestion) => ({
      id: `question_${apiQuestion.question_id}`,
      question: apiQuestion.content,
      icon: getCategoryIcon(apiQuestion.category_id),
      category_id: apiQuestion.category_id,
      question_order: apiQuestion.question_order,
      options: apiQuestion.options
        .sort((a, b) => a.option_order - b.option_order) // 옵션 순서 정렬
        .map((apiOption) => ({
          id: `option_${apiOption.option_id}`,
          text: apiOption.content,
          desc: '', // API에서 별도 설명이 없으므로 빈 문자열
          score: apiOption.score
        }))
    }));
  };

  // API 호출 함수
  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🚀 질문 데이터 API 호출 시작');
      
      // AuthContext 상태 확인
      console.log('🔍 AuthContext 상태:', {
        isAuthenticated: state.isAuthenticated,
        hasUser: !!state.user,
        loading: state.loading
      });
      
      // 토큰 확인
      const tokenManager = window.__tokenManager;
      const accessToken = tokenManager?.getAccessToken();
      const userCode = tokenManager?.getUserCode();
      console.log('🔐 토큰 확인:', {
        hasToken: !!accessToken,
        hasUserCode: !!userCode,
        tokenPreview: accessToken ? `${accessToken.substring(0, 10)}...` : 'None'
      });
      
      // 토큰이 없으면 에러 발생
      if (!accessToken) {
        throw new Error('인증 토큰이 없습니다. 로그인 상태를 확인해주세요.');
      }
      
      const response = await httpAuth.get('/api/v1/survey/questions');
      
      console.log('✅ 질문 데이터 API 응답:', response);
      console.log('✅ 응답 데이터:', response.data);
      
      if (response.data && Array.isArray(response.data)) {
        const transformedQuestions = transformApiData(response.data);
        
        // 질문 순서대로 정렬
        transformedQuestions.sort((a, b) => a.question_order - b.question_order);
        
        setQuestions(transformedQuestions);
        
        console.log('✅ 변환된 질문 데이터:', transformedQuestions);
      } else {
        throw new Error('응답 데이터 형식이 올바르지 않습니다.');
      }
    } catch (error) {
      console.error('❌ 질문 데이터 API 오류:', error);
      setError('질문 데이터를 불러오는 중 오류가 발생했습니다.');
      
      // 에러 발생 시 fallback으로 기본 질문 사용
      setQuestions([
        {
          id: 'dating_style',
          question: '이상적인 데이트 스타일은\n무엇인가요?',
          icon: '💕',
          category_id: 1,
          question_order: 1,
          options: [
            { 
              id: 'a', 
              text: '조용한 카페에서 깊은 대화 나누기', 
              desc: '진솔한 마음을 나누고 싶어요',
              score: 1
            },
            { 
              id: 'b', 
              text: '맛있는 레스토랑에서 식사하기', 
              desc: '좋은 음식을 함께 즐기고 싶어요',
              score: 2
            },
            { 
              id: 'c', 
              text: '영화관에서 영화 보기', 
              desc: '편안한 분위기에서 함께 시간 보내기',
              score: 3
            },
            { 
              id: 'd', 
              text: '산책하며 자연을 만끽하기', 
              desc: '건강하고 활동적인 데이트를 선호해요',
              score: 4
            }
          ]
        },
        {
          id: 'conflict_resolution',
          question: '연인과 의견 차이가 있을 때\n어떻게 해결하시나요?',
          icon: '🤝',
          category_id: 2,
          question_order: 2,
          options: [
            { 
              id: 'a', 
              text: '차분히 앉아서 서로의 의견을 충분히 들어보기', 
              desc: '소통이 가장 중요하다고 생각해요',
              score: 1
            },
            { 
              id: 'b', 
              text: '시간을 두고 각자 생각해본 후 다시 이야기하기', 
              desc: '감정적으로 대응하지 않는 것이 좋아요',
              score: 2
            },
            { 
              id: 'c', 
              text: '서로 양보할 수 있는 부분을 찾아보기', 
              desc: '타협점을 찾는 것이 현명해요',
              score: 3
            },
            { 
              id: 'd', 
              text: '전문가나 주변 사람들에게 조언 구하기', 
              desc: '객관적인 시각이 필요할 때가 있어요',
              score: 4
            }
          ]
        },
        {
          id: 'love_language',
          question: '사랑을 표현하는 가장 좋은 방법은\n무엇이라고 생각하시나요?',
          icon: '💝',
          category_id: 3,
          question_order: 3,
          options: [
            { 
              id: 'a', 
              text: '진심을 담은 말로 마음 전하기', 
              desc: '"사랑해요", "고마워요" 같은 따뜻한 말',
              score: 1
            },
            { 
              id: 'b', 
              text: '함께하는 소중한 시간 만들기', 
              desc: '바쁜 일상에서도 서로를 위한 시간 내기',
              score: 2
            },
            { 
              id: 'c', 
              text: '작은 선물이나 깜짝 이벤트 준비하기', 
              desc: '특별한 날을 기억하고 마음 표현하기',
              score: 3
            },
            { 
              id: 'd', 
              text: '자연스러운 스킨십으로 따뜻함 전하기', 
              desc: '포옹이나 손잡기 같은 애정 표현',
              score: 4
            }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 시 API 호출
  useEffect(() => {
    fetchQuestions();
  }, []);

  return {
    questions,
    loading,
    error,
    refetch: fetchQuestions
  };
};