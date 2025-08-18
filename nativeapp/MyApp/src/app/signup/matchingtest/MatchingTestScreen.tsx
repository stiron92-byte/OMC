// src/app/signup/matchingtest/MatchingTestScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useIsAuthenticated } from '../../../shared/contexts/AuthContext';
import { TestStartScreen } from './components/TestStartScreen';
import { TestQuestionScreen } from './components/TestQuestionScreen';
import { TestResultScreen } from './components/TestResultScreen';
import { useMatchingTest } from './hooks/useMatchingTest';
import { useTestQuestions } from './hooks/useTestQuestions';

interface MatchingTestScreenProps {
  onGoHome?: () => void;
}

export const MatchingTestScreen = ({ onGoHome }: MatchingTestScreenProps) => {
  const navigation = useNavigation();
  const isAuthenticated = useIsAuthenticated();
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

  // 홈으로 이동하는 함수
  const goHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      // onGoHome이 없으면 네비게이션 상태에 따라 처리
      if (isAuthenticated) {
        (navigation as any).navigate('MainApp');
      } else {
        (navigation as any).navigate('Login');
      }
    }
  };

  // 질문 데이터 로딩 중
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <ActivityIndicator size="large" color="#EC4899" />
        <Text style={styles.loadingText}>질문 데이터를 불러오는 중...</Text>
      </View>
    );
  }

  // 에러 상태 처리
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>오류가 발생했습니다</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <View style={styles.errorButtonContainer}>
          <Text 
            style={styles.retryButton}
            onPress={refetch}
          >
            다시 시도
          </Text>
        </View>
      </View>
    );
  }

  // 질문 데이터가 없을 때 처리
  if (!questions || questions.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.errorIcon}>📋</Text>
        <Text style={styles.errorTitle}>질문이 없습니다</Text>
        <Text style={styles.errorMessage}>질문 데이터를 불러올 수 없습니다.</Text>
        <View style={styles.errorButtonContainer}>
          <Text 
            style={styles.retryButton}
            onPress={refetch}
          >
            다시 시도
          </Text>
        </View>
      </View>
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
        onGoHome={goHome}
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

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    marginTop: 16,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorIcon: {
    fontSize: 96,
    marginBottom: 16,
  },
  errorTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  errorMessage: {
    color: '#D1D5DB',
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  errorButtonContainer: {
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: '#EC4899',
    color: 'white',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 16,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    overflow: 'hidden',
  },
}); 