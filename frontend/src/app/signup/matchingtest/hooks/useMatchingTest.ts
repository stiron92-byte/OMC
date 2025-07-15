// src/app/signup/matchingtest/hooks/useMatchingTest.ts
'use client'
import { useState, useEffect } from 'react';
import { httpAuth } from '@/lib/httpClient';

interface Answer {
  questionId: string;
  optionId: string;
}

interface Option {
  id: string;
  text: string;
  desc?: string;
  score: number;
}

interface Question {
  id: string;
  question: string;
  icon: string;
  purpose?: string;
  options: Option[];
  category?: string;
  category_id: number;
  question_order: number;
}

interface CategoryAnalysis {
  [category: string]: {
    question: string;
    answer: string;
  }[];
}

// API 전송용 답변 형식
interface ApiAnswer {
  question_id: number;
  option_id: number;
}

interface ApiSubmitRequest {
  user_code: string;
  answers: ApiAnswer[];
}

export const useMatchingTest = (questions: Question[]) => {
  const [currentStep, setCurrentStep] = useState<number>(-1); // -1: 시작 화면, 0~: 질문 화면
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // CSS 애니메이션 설정
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes pulse-glow {
        0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.4); }
        50% { box-shadow: 0 0 30px rgba(34, 197, 94, 0.6); }
      }
      .animate-fade-in {
        animation: fade-in 0.5s ease-out;
      }
      .animate-slide-up {
        animation: slide-up 0.5s ease-out 0.2s both;
      }
      .animate-pulse-glow {
        animation: pulse-glow 2s ease-in-out infinite;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // 사용자 코드 가져오기
  const getUserCode = (): string | null => {
    if (typeof window !== 'undefined') {
      // AuthContext에서 사용자 코드 가져오기
      const tokenManager = window.__tokenManager;
      if (tokenManager) {
        return tokenManager.getUserCode();
      }
      
      // fallback: sessionStorage에서 직접 가져오기
      return sessionStorage.getItem('userCode');
    }
    return null;
  };

  // 답변 데이터를 API 형식으로 변환
  const convertAnswersToApiFormat = (userAnswers: Answer[]): ApiAnswer[] => {
    return userAnswers.map((answer) => {
      // questionId에서 숫자 추출 (question_1 -> 1)
      const questionId = parseInt(answer.questionId.replace('question_', ''));
      // optionId에서 숫자 추출 (option_61 -> 61)
      const optionId = parseInt(answer.optionId.replace('option_', ''));
      
      return {
        question_id: questionId,
        option_id: optionId
      };
    });
  };

  // 답변 서버 전송
  const submitAnswers = async (userAnswers: Answer[]) => {
    try {
      setIsSubmitting(true);
      setSubmitError(null);
      
      // 토큰 및 사용자 코드 확인
      const tokenManager = window.__tokenManager;
      const accessToken = tokenManager?.getAccessToken();
      const userCode = getUserCode();
      
      console.log('🔐 토큰 상태 확인:', {
        hasToken: !!accessToken,
        hasUserCode: !!userCode,
        tokenPreview: accessToken ? `${accessToken.substring(0, 10)}...` : 'None'
      });
      
      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다. 로그인 상태를 확인해주세요.');
      }
      
      if (!accessToken) {
        throw new Error('인증 토큰을 찾을 수 없습니다. 로그인 상태를 확인해주세요.');
      }

      const apiAnswers = convertAnswersToApiFormat(userAnswers);
      
      const requestData: ApiSubmitRequest = {
        user_code: userCode,
        answers: apiAnswers
      };

      console.log('🚀 답변 제출 API 호출 시작');
      console.log('📊 전송 데이터:', requestData);
      
      const response = await httpAuth.post('/api/v1/survey/answers', requestData);
      
      console.log('✅ 답변 제출 API 응답:', response);
      console.log('✅ 응답 데이터:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ 답변 제출 API 오류:', error);
      
      // 에러 타입에 따른 메시지 설정
      let errorMessage = '답변 제출 중 오류가 발생했습니다.';
      if (error instanceof Error) {
        if (error.message.includes('토큰') || error.message.includes('로그인')) {
          errorMessage = '로그인 상태를 확인해주세요. 토큰이 만료되었을 수 있습니다.';
        } else if (error.message.includes('네트워크') || error.message.includes('서버')) {
          errorMessage = '서버 연결에 문제가 있습니다. 잠시 후 다시 시도해주세요.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setSubmitError(errorMessage);
      console.log('⚠️ 에러 발생했지만 결과 화면은 표시함');
      // 에러가 발생해도 throw하지 않음 - 결과 화면은 표시되도록 함
    } finally {
      setIsSubmitting(false);
    }
  };

  const startTest = () => {
    setCurrentStep(0);
  };

  const handleAnswer = async (questionId: string, optionId: string) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = { questionId, optionId };
    setAnswers(newAnswers);

    // 자동으로 다음 단계로 진행
    setTimeout(async () => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // 테스트 완료 - 결과 분석 및 서버 전송
        const finalAnswers = [...newAnswers];
        
        // 로컬 결과 분석
        analyzeAndLogResults(finalAnswers, questions);
        
        // 서버에 답변 전송 (에러 발생해도 결과 화면은 표시)
        try {
          await submitAnswers(finalAnswers);
          console.log('✅ 답변 제출 완료!');
        } catch (error) {
          console.error('❌ 답변 제출 실패:', error);
          console.log('⚠️ 답변 제출은 실패했지만 로컬 결과 분석은 완료, 결과 화면 표시');
        }
        
        setShowResult(true);
      }
    }, 300);
  };

  // 결과 분석 및 출력 함수
  const analyzeAndLogResults = (userAnswers: Answer[], testQuestions: Question[]) => {
    console.log('🎯 === 매칭테스트 결과 분석 ===');
    console.log('📊 전체 답변 데이터:', userAnswers);
    
    // 각 질문별 답변 상세 분석
    const detailedResults = userAnswers.map((answer, index) => {
      const question = testQuestions[index];
      const selectedOption = question?.options?.find((opt: Option) => opt.id === answer.optionId);
      
      return {
        questionNumber: index + 1,
        questionId: answer.questionId,
        questionText: question?.question || 'Unknown Question',
        selectedOptionId: answer.optionId,
        selectedOptionText: selectedOption?.text || 'Unknown Option',
        selectedOptionScore: selectedOption?.score || 0,
        category: question?.category || 'Uncategorized',
        categoryId: question?.category_id || 0
      };
    });

    console.log('📝 상세 답변 분석:');
    detailedResults.forEach((result, index) => {
      console.log(`${index + 1}. ${result.questionText}`);
      console.log(`   ✅ 선택: ${result.selectedOptionText} (점수: ${result.selectedOptionScore})`);
      console.log(`   🏷️ 카테고리: ${result.category} (ID: ${result.categoryId})`);
      console.log('---');
    });

    // 카테고리별 분석
    const categoryAnalysis: CategoryAnalysis = detailedResults.reduce((acc: CategoryAnalysis, result) => {
      const category = result.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push({
        question: result.questionText,
        answer: result.selectedOptionText
      });
      return acc;
    }, {});

    console.log('📊 카테고리별 분석:');
    Object.keys(categoryAnalysis).forEach(category => {
      console.log(`🔸 ${category}:`, categoryAnalysis[category]);
    });

    // 결과 요약
    const summary = {
      totalQuestions: userAnswers.length,
      completedAt: new Date().toISOString(),
      categories: Object.keys(categoryAnalysis),
      categoryCount: Object.keys(categoryAnalysis).length,
      totalScore: detailedResults.reduce((sum, result) => sum + result.selectedOptionScore, 0)
    };

    console.log('📈 테스트 요약:', summary);
    console.log('🎉 매칭테스트 완료!');
    console.log('===========================================');

    return {
      answers: userAnswers,
      detailedResults,
      categoryAnalysis,
      summary
    };
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else if (currentStep === 0) {
      setCurrentStep(-1); // 첫 질문에서 뒤로가면 시작 화면으로
    }
  };

  const restartTest = () => {
    setCurrentStep(-1);
    setAnswers([]);
    setShowResult(false);
    setSubmitError(null);
  };

  return {
    currentStep,
    answers,
    showResult,
    isSubmitting,
    submitError,
    startTest,
    handleAnswer,
    prevStep,
    restartTest
  };
};