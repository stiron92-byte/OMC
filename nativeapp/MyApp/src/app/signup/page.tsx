// src/app/signup/page.tsx - 회원가입 메인 (완전 업데이트 버전)
import React from 'react';
import { StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFormData } from './hooks/useFormData';
import { useSteps } from './hooks/useSteps';
import { useSignupFlow } from './hooks/useSignupFlow';
import { SignupHeader } from './components/SignupHeader';
import { StepContent } from './components/StepContent';
import { BackgroundElements } from './components/BackgroundElements';

const SignupFlow = () => {
  const navigation = useNavigation();
  const {
    formData,
    handleInputChange,
    handleKeywordToggle,
    forceValidateField,
    errors,
    isCheckingId,
    isCheckingNickname,
  } = useFormData();
  const steps = useSteps(formData);
  const {
    currentStep,
    showPassword,
    showConfirmPassword,
    isSubmitting,
    error,
    setShowPassword,
    setShowConfirmPassword,
    nextStep,
    nextStepForSelect,
    prevStep,
    isStepComplete,
  } = useSignupFlow(steps, formData, navigation);

  const currentStepData = steps[currentStep];

  // 디버깅 로그 추가
  console.log('📱 SignupFlow 렌더링:', {
    currentStep,
    totalSteps: steps.length,
    currentStepData: currentStepData
      ? {
          id: currentStepData.id,
          type: currentStepData.type,
          question: currentStepData.question,
          isIdealMode: currentStepData.isIdealMode,
          field: currentStepData.field,
        }
      : null,
    formData: {
      idealKeywords: formData.idealKeywords,
      idealKeywordsCompleted: formData.idealKeywordsCompleted,
    },
  });

  // 전체 단계 목록 출력
  console.log(
    '🔍 전체 단계 목록:',
    steps.map((step, index) => ({
      index,
      id: step.id,
      type: step.type,
      question: step.question,
      isIdealMode: step.isIdealMode,
      field: step.field,
      isCurrent: index === currentStep,
    })),
  );

  // currentStepData가 undefined인 경우 추가 로그
  if (!currentStepData) {
    console.error('❌ currentStepData가 undefined:', {
      currentStep,
      stepsLength: steps.length,
      stepIds: steps.map(step => step.id),
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      {/* Background Elements */}
      <BackgroundElements />

      {/* Header */}
      <SignupHeader
        currentStep={currentStep}
        onPrevStep={prevStep}
        onNextStep={nextStep}
        canGoPrev={currentStep > 0}
        canGoNext={isStepComplete()}
        totalSteps={steps.length}
      />

      {/* Main Content */}
      <StepContent
        currentStepData={currentStepData}
        currentStep={currentStep}
        totalSteps={steps.length}
        formData={formData}
        errors={errors}
        forceValidateField={forceValidateField}
        showPassword={showPassword}
        showConfirmPassword={showConfirmPassword}
        isCheckingId={isCheckingId}
        isCheckingNickname={isCheckingNickname}
        isSubmitting={isSubmitting}
        error={error}
        onInputChange={handleInputChange}
        onKeywordToggle={handleKeywordToggle}
        onNextStep={nextStep}
        onNextStepForSelect={nextStepForSelect}
        onTogglePassword={() => setShowPassword(!showPassword)}
        onToggleConfirmPassword={() =>
          setShowConfirmPassword(!showConfirmPassword)
        }
        isStepComplete={isStepComplete()}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b', // Indigo-900 background
    paddingTop: 0, // SafeAreaView가 자동으로 처리하도록
  },
});

export default SignupFlow;
