// src/app/signup/matchingtest/page.tsx - 매칭테스트 메인
'use client'
import React from 'react';
import { TestStartScreen } from './components/TestStartScreen';
import { TestQuestionScreen } from './components/TestQuestionScreen';
import { TestResultScreen } from './components/TestResultScreen';
import { useMatchingTest } from './hooks/useMatchingTest';
import { useTestQuestions } from './hooks/useTestQuestions';

const MatchingTest = () => {
  const questions = useTestQuestions();
  const {
    currentStep,
    answers,
    showResult,
    startTest,
    handleAnswer,
    prevStep,
    restartTest
  } = useMatchingTest(questions);

  // 시작 화면
  if (currentStep === -1) {
    return <TestStartScreen onStart={startTest} />;
  }

  // 결과 화면
  if (showResult) {
    return <TestResultScreen onRestart={restartTest} />;
  }

  // 질문 화면
  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  return (
    <TestQuestionScreen
      question={currentQuestion}
      progress={progress}
      currentStep={currentStep}
      totalSteps={questions.length}
      onAnswer={handleAnswer}
      onPrevStep={prevStep}
      canGoPrev={currentStep >= 0}
    />
  );
};

export default MatchingTest;