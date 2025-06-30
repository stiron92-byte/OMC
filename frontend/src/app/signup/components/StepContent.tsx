// src/app/signup/components/StepContent.tsx
'use client'
import React from 'react';
import { KeywordsStep } from './steps/KeywordsStep';
import { LocationStep } from './steps/LocationStep';
import { JobStep } from './steps/JobStep';
import { EducationStep } from './steps/EducationStep';
import { IncomeStep } from './steps/IncomeStep';
import { MaritalStatusStep } from './steps/MaritalStatusStep';
import { HasChildrenStep } from './steps/HasChildrenStep';
import { ReligionStep } from './steps/ReligionStep';
import { SmokingStep } from './steps/SmokingStep';
import { DrinkingStep } from './steps/DrinkingStep';
import { SelectStep } from './steps/SelectStep';
import { TermsStep } from './steps/TermsStep';
import { InputStep } from './steps/InputStep';
import { useLocationOptions } from '../hooks/useLocationOptions';
import { useJobOptions } from '../hooks/useJobOptions';
import { useEducationOptions } from '../hooks/useEducationOptions';
import { useIncomeOptions } from '../hooks/useIncomeOptions';
import { useMaritalStatusOptions } from '../hooks/useMaritalStatusOptions';
import { useChildrenStatusOptions } from '../hooks/useChildrenStatusOptions';
import { useReligionOptions } from '../hooks/useReligionOptions';
import { useSmokingOptions } from '../hooks/useSmokingOptions';
import { useDrinkingOptions } from '../hooks/useDrinkingOptions';

interface StepContentProps {
  currentStepData: {
    type: string;
    question: string;
    icon: string;
    placeholder?: string;
    keywords?: Array<{
      id: string;
      label: string;
      icon: string;
      color: string;
      apiField: string;
    }>;
    subtitle?: string;
    [key: string]: unknown;
  };
  currentStep: number;
  totalSteps: number;
  formData: Record<string, unknown> & {
    idealKeywords?: string[];
  };
  errors: Record<string, string>;
  forceValidateField: (field: string) => boolean;
  showPassword: boolean;
  showConfirmPassword: boolean;
  onInputChange: (field: string, value: unknown) => void;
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
  errors,
  forceValidateField,
  onInputChange,
  onKeywordToggle,
  onNextStep,
  onTogglePassword,
  onToggleConfirmPassword,
  isStepComplete
}: StepContentProps) => {
  const { locationOptions, locationCodes, fetchSubLocations, isLoading: locationLoading } = useLocationOptions();
  const { jobOptions, jobCodes, fetchSubJobs, isLoading: jobLoading } = useJobOptions();
  const { educationOptions, educationCodes, isLoading: educationLoading } = useEducationOptions();
  const { incomeOptions, incomeCodes, isLoading: incomeLoading } = useIncomeOptions();
  const { maritalStatusOptions, maritalStatusCodes, isLoading: maritalStatusLoading } = useMaritalStatusOptions();
  const { childrenStatusOptions, childrenStatusCodes, isLoading: childrenStatusLoading } = useChildrenStatusOptions();
  const { religionOptions, religionCodes, isLoading: religionLoading } = useReligionOptions();
  const { smokingOptions, smokingCodes, isLoading: smokingLoading } = useSmokingOptions();
  const { drinkingOptions, drinkingCodes, isLoading: drinkingLoading } = useDrinkingOptions();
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
           currentStepData.type !== 'job' && 
           currentStepData.type !== 'education' && 
           currentStepData.type !== 'income' && 
           currentStepData.type !== 'maritalStatus' && 
           currentStepData.type !== 'hasChildren' && 
           currentStepData.type !== 'religion' && 
           currentStepData.type !== 'smoking' && 
           currentStepData.type !== 'drinking' && 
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
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'location' && (
            <LocationStep
              formData={formData}
              locationOptions={locationOptions}
              locationCodes={locationCodes}
              fetchSubLocations={fetchSubLocations}
              isLoading={locationLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'job' && (
            <JobStep
              formData={formData}
              jobOptions={jobOptions}
              jobCodes={jobCodes}
              fetchSubJobs={fetchSubJobs}
              isLoading={jobLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'education' && (
            <EducationStep
              formData={formData}
              educationOptions={educationOptions}
              educationCodes={educationCodes}
              isLoading={educationLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'income' && (
            <IncomeStep
              formData={formData}
              incomeOptions={incomeOptions}
              incomeCodes={incomeCodes}
              isLoading={incomeLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'maritalStatus' && (
            <MaritalStatusStep
              formData={formData}
              maritalStatusOptions={maritalStatusOptions}
              maritalStatusCodes={maritalStatusCodes}
              isLoading={maritalStatusLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'hasChildren' && (
            <HasChildrenStep
              formData={formData}
              childrenStatusOptions={childrenStatusOptions}
              childrenStatusCodes={childrenStatusCodes}
              isLoading={childrenStatusLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'religion' && (
            <ReligionStep
              formData={formData}
              religionOptions={religionOptions}
              religionCodes={religionCodes}
              isLoading={religionLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'smoking' && (
            <SmokingStep
              formData={formData}
              smokingOptions={smokingOptions}
              smokingCodes={smokingCodes}
              isLoading={smokingLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
            />
          )}

          {currentStepData.type === 'drinking' && (
            <DrinkingStep
              formData={formData}
              drinkingOptions={drinkingOptions}
              drinkingCodes={drinkingCodes}
              isLoading={drinkingLoading}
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
          {!['keywords', 'location', 'job', 'education', 'income', 'maritalStatus', 'hasChildren', 'religion', 'smoking', 'drinking', 'select', 'terms'].includes(currentStepData.type) && (
            <InputStep
              stepData={currentStepData}
              formData={formData}
              errors={errors}
              forceValidateField={forceValidateField}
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