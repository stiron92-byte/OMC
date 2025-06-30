// src/app/signup/matchingtest/hooks/useMatchingTest.ts
'use client'
import { useState, useEffect } from 'react';

interface Answer {
  questionId: string;
  optionId: string;
}

interface Option {
  id: string;
  text: string;
  desc?: string;
}

interface Question {
  id: string;
  question: string;
  icon: string;
  purpose?: string;
  options: Option[];
  category?: string;
}

interface CategoryAnalysis {
  [category: string]: {
    question: string;
    answer: string;
  }[];
}

export const useMatchingTest = (questions: Question[]) => {
  const [currentStep, setCurrentStep] = useState<number>(-1); // -1: 시작 화면, 0~: 질문 화면
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [showResult, setShowResult] = useState<boolean>(false);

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

  const startTest = () => {
    setCurrentStep(0);
  };

  const handleAnswer = (questionId: string, optionId: string) => {
    const newAnswers = [...answers];
    newAnswers[currentStep] = { questionId, optionId };
    setAnswers(newAnswers);

    // 자동으로 다음 단계로 진행
    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // 테스트 완료 - 결과 분석 및 출력
        const finalAnswers = [...newAnswers];
        analyzeAndLogResults(finalAnswers, questions);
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
      const selectedOption = question?.options?.find((opt: any) => opt.id === answer.optionId);
      
      return {
        questionNumber: index + 1,
        questionId: answer.questionId,
        questionText: question?.question || 'Unknown Question',
        selectedOptionId: answer.optionId,
        selectedOptionText: selectedOption?.text || 'Unknown Option',
        category: question?.category || 'Uncategorized'
      };
    });

    console.log('📝 상세 답변 분석:');
    detailedResults.forEach((result, index) => {
      console.log(`${index + 1}. ${result.questionText}`);
      console.log(`   ✅ 선택: ${result.selectedOptionText}`);
      console.log(`   🏷️ 카테고리: ${result.category}`);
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
      categoryCount: Object.keys(categoryAnalysis).length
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
  };

  return {
    currentStep,
    answers,
    showResult,
    startTest,
    handleAnswer,
    prevStep,
    restartTest
  };
};