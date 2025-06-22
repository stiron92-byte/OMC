// src/app/signup/matchingtest/hooks/useMatchingTest.ts
'use client'
import { useState, useEffect } from 'react';

interface Answer {
  questionId: string;
  optionId: string;
}

export const useMatchingTest = (questions: any[]) => {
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
        // 테스트 완료
        setShowResult(true);
      }
    }, 300);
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