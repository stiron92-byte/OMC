// src/app/signup/page.tsx - 회원가입 메인
'use client'
import React from 'react';
import { SignupHeader } from './components/SignupHeader';
import { StepContent } from './components/StepContent';
import { BackgroundElements } from './components/BackgroundElements';
import { useSignupFlow } from './hooks/useSignupFlow';
import { useFormData } from './hooks/useFormData';
import { useSteps } from './hooks/useSteps';

const SignupFlow = () => {
  const { formData, handleInputChange, handleKeywordToggle, forceValidateField, errors, isCheckingId } = useFormData();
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
    prevStep,
    isStepComplete
  } = useSignupFlow(steps, formData);

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <SignupHeader 
        currentStep={currentStep}
        onPrevStep={prevStep}
        onNextStep={nextStep}
        canGoPrev={currentStep > 0}
        canGoNext={isStepComplete()}
        totalSteps={steps.length}
      />

      <main className="flex-1 px-6 py-6 relative z-10">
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
          isSubmitting={isSubmitting}
          error={error}
          onInputChange={handleInputChange}
          onKeywordToggle={handleKeywordToggle}
          onNextStep={nextStep}
          onTogglePassword={() => setShowPassword(!showPassword)}
          onToggleConfirmPassword={() => setShowConfirmPassword(!showConfirmPassword)}
          isStepComplete={isStepComplete()}
        />
      </main>
    </div>
  );
};

export default SignupFlow;