// src/app/signup/matchingtest/page.tsx - 매칭테스트 메인
'use client'
import React, { useEffect, useState } from 'react';
import { TestStartScreen } from './components/TestStartScreen';
import { TestQuestionScreen } from './components/TestQuestionScreen';
import { TestResultScreen } from './components/TestResultScreen';
import { useMatchingTest } from './hooks/useMatchingTest';
import { useTestQuestions } from './hooks/useTestQuestions';
import { useAuth } from '../../login/store/AuthContext';

const MatchingTest = () => {
  const { state } = useAuth();
  const [authChecked, setAuthChecked] = useState(false);
  const { questions, loading, error, refetch } = useTestQuestions();
  const {
    currentStep,
    showResult,
    isSubmitting,
    submitError,
    startTest,
    handleAnswer,
    prevStep,
    restartTest
  } = useMatchingTest(questions);

  // AuthContext 상태 확인
  useEffect(() => {
    console.log('🔍 매칭 테스트 페이지 - AuthContext 상태:', {
      isAuthenticated: state.isAuthenticated,
      hasUser: !!state.user,
      loading: state.loading
    });
    
    // AuthContext 로딩이 완료되면 인증 상태 확인 완료
    if (!state.loading) {
      setAuthChecked(true);
    }
  }, [state.isAuthenticated, state.user, state.loading]);

  // AuthContext 로딩 중이거나 질문 데이터 로딩 중
  if (state.loading || !authChecked || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="mb-4">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
            <p className="text-white text-lg">
              {state.loading ? '로그인 상태 확인 중...' : 
               !authChecked ? '인증 상태 확인 중...' : 
               '질문 데이터를 불러오는 중...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 인증되지 않은 상태 처리
  if (authChecked && !state.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="text-6xl mb-4">🔐</div>
            <h2 className="text-white text-xl font-bold mb-4">로그인이 필요합니다</h2>
            <p className="text-gray-300 mb-6">매칭 테스트를 진행하려면 로그인이 필요합니다.</p>
            <button
              onClick={() => window.location.href = '/login'}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
            >
              로그인하기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 에러 상태 처리
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-white text-xl font-bold mb-4">오류가 발생했습니다</h2>
            <p className="text-gray-300 mb-6">{error}</p>
            <button
              onClick={refetch}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 질문 데이터가 없을 때 처리
  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-white text-xl font-bold mb-4">질문이 없습니다</h2>
            <p className="text-gray-300 mb-6">질문 데이터를 불러올 수 없습니다.</p>
            <button
              onClick={refetch}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-3 rounded-full font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-200"
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 시작 화면
  if (currentStep === -1) {
    return <TestStartScreen onStart={startTest} />;
  }

  // 결과 화면
  if (showResult) {
    return (
      <TestResultScreen 
        onRestart={restartTest}
        isSubmitting={isSubmitting}
        submitError={submitError}
      />
    );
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