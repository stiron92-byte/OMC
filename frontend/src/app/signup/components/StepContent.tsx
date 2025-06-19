// src/app/signup/components/StepContent.tsx
'use client'
import React from 'react';
import { KeywordsStep } from './steps/KeywordsStep';
import { LocationStep } from './steps/LocationStep';
import { SelectStep } from './steps/SelectStep';
import { TermsStep } from './steps/TermsStep';
import { InputStep } from './steps/InputStep';
import { useLocationOptions } from '../hooks/useLocationOptions';

interface StepContentProps {
  currentStepData: any;
  currentStep: number;
  totalSteps: number;
  formData: any;
  showPassword: boolean;
  showConfirmPassword: boolean;
  onInputChange: (field: string, value: any) => void;
  onKeywordToggle: (keywordId: string) => void;
  onNextStep: () => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  isStepComplete: boolean;
}

export const StepContent = ({
  currentStepData,
  currentStep,
  totalSteps,
  formData,
  showPassword,
  showConfirmPassword,
  onInputChange,
  onKeywordToggle,
  onNextStep,
  onTogglePassword,
  onToggleConfirmPassword,
  isStepComplete
}: StepContentProps) => {
  const locationOptions = useLocationOptions();
  const progress = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div className="h-full flex flex-col">
      {/* Progress */}
      <div className="mb-8">
        <div className="w-full bg-white/20 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="text-center mb-8 animate-fade-in">
          <div className="text-5xl mb-6">{currentStepData.icon}</div>
          <h2 className="text-3xl font-bold text-white mb-4 leading-tight whitespace-pre-line">
            {currentStepData.question}
          </h2>
          {currentStepData.placeholder && 
           currentStepData.type !== 'select' && 
           currentStepData.type !== 'location' && 
           currentStepData.type !== 'terms' && 
           currentStepData.type !== 'keywords' && (
            <p className="text-gray-300 text-lg">{currentStepData.placeholder}</p>
          )}
        </div>

        <div className="space-y-4 animate-slide-up">
          {currentStepData.type === 'keywords' && (
            <KeywordsStep
              stepData={currentStepData}
              formData={formData}
              onKeywordToggle={onKeywordToggle}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'location' && (
            <LocationStep
              stepData={currentStepData}
              formData={formData}
              locationOptions={locationOptions}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'select' && (
            <SelectStep
              stepData={currentStepData}
              formData={formData}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'terms' && (
            <TermsStep
              formData={formData}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {/* Input types */}
          {!['keywords', 'location', 'select', 'terms'].includes(currentStepData.type) && (
            <InputStep
              stepData={currentStepData}
              formData={formData}
              showPassword={showPassword}
              showConfirmPassword={showConfirmPassword}
              onInputChange={onInputChange}
              onTogglePassword={onTogglePassword}
              onToggleConfirmPassword={onToggleConfirmPassword}
              onNextStep={onNextStep}
              isStepComplete={isStepComplete}
              isLastStep={currentStep === totalSteps - 1}
            />
          )}
        </div>
      </div>
    </div>
  );
};