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
import { LoadingStep } from './steps/LoadingStep';
import { HeightStep } from './steps/HeightStep';
import { WeightStep } from './steps/WeightStep';
import { useLocationOptions } from '../hooks/useLocationOptions';
import { useJobOptions } from '../hooks/useJobOptions';
import { useEducationOptions } from '../hooks/useEducationOptions';
import { useIncomeOptions } from '../hooks/useIncomeOptions';
import { useMaritalStatusOptions } from '../hooks/useMaritalStatusOptions';
import { useChildrenStatusOptions } from '../hooks/useChildrenStatusOptions';
import { useReligionOptions } from '../hooks/useReligionOptions';
import { useSmokingOptions } from '../hooks/useSmokingOptions';
import { useDrinkingOptions } from '../hooks/useDrinkingOptions';
import { useHeightWeightData } from '../hooks/useHeightWeightData';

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
    isIdealMode?: boolean;
    field?: string;
    options?: unknown;
    [key: string]: unknown;
  };
  currentStep: number;
  totalSteps: number;
  formData: Record<string, unknown> & {
    idealKeywords?: string[];
  };
  errors: Record<string, string | null>;
  forceValidateField: (field: string) => boolean;
  showPassword: boolean;
  showConfirmPassword: boolean;
  isCheckingId?: boolean;
  isSubmitting?: boolean;
  error?: string | null;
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
  isCheckingId = false,
  errors,
  forceValidateField,
  isSubmitting = false,
  error = null,
  onInputChange,
  onKeywordToggle,
  onNextStep,
  onTogglePassword,
  onToggleConfirmPassword,
  isStepComplete
}: StepContentProps) => {
  const { locationOptions, locationCodes, fetchSubLocations, isLoading: locationLoading } = useLocationOptions();
  const { jobOptions, jobCodes, fetchSubJobs, isLoading: jobLoading } = useJobOptions();
  const { educationOptions, isLoading: educationLoading } = useEducationOptions();
  const { incomeOptions, isLoading: incomeLoading } = useIncomeOptions();
  const { maritalStatusData, isLoading: maritalStatusLoading } = useMaritalStatusOptions();
  const { childrenStatusData, isLoading: childrenStatusLoading } = useChildrenStatusOptions();
  const { religionData, isLoading: religionLoading } = useReligionOptions();
  const { smokingData, isLoading: smokingLoading } = useSmokingOptions();
  const { drinkingData, isLoading: drinkingLoading } = useDrinkingOptions();
  const { heightOptions, weightOptions, isLoading: heightWeightLoading } = useHeightWeightData();
  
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

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
          <p className="text-red-200 text-sm text-center">{error}</p>
        </div>
      )}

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
           currentStepData.type !== 'height' && 
           currentStepData.type !== 'weight' && 
           currentStepData.type !== 'terms' && 
           currentStepData.type !== 'keywords' && 
           currentStepData.type !== 'loading' && (
            <p className="text-gray-300 text-lg">{currentStepData.placeholder}</p>
          )}
        </div>

        <div className="space-y-4 animate-slide-up">
          {currentStepData.type === 'loading' && (
            <LoadingStep stepData={currentStepData} />
          )}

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
              isIdealMode={currentStepData.isIdealMode}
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
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'education' && (
            <EducationStep
              formData={formData}
              educationOptions={educationOptions as any}
              isLoading={educationLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'income' && (
            <IncomeStep
              formData={formData}
              incomeOptions={incomeOptions as any}
              isLoading={incomeLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'maritalStatus' && (
            <MaritalStatusStep
              formData={formData}
              maritalStatusData={maritalStatusData as any}
              isLoading={maritalStatusLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'hasChildren' && (
            <HasChildrenStep
              formData={formData}
              childrenStatusData={childrenStatusData as any}
              isLoading={childrenStatusLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'religion' && (
            <ReligionStep
              formData={formData}
              religionData={religionData as any}
              isLoading={religionLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'smoking' && (
            <SmokingStep
              formData={formData}
              smokingData={smokingData as any}
              isLoading={smokingLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'drinking' && (
            <DrinkingStep
              formData={formData}
              drinkingData={drinkingData as any}
              isLoading={drinkingLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'height' && (
            <HeightStep
              formData={formData}
              heightOptions={heightOptions}
              isLoading={heightWeightLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'weight' && (
            <WeightStep
              formData={formData}
              weightOptions={weightOptions}
              isLoading={heightWeightLoading}
              onInputChange={onInputChange}
              onNextStep={onNextStep}
              isIdealMode={currentStepData.isIdealMode}
            />
          )}

          {currentStepData.type === 'select' && (
            <SelectStep
              stepData={currentStepData as { field: string; options: (string | { display: string; value: string })[]; [key: string]: unknown }}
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
              isSubmitting={isSubmitting}
            />
          )}

          {/* Input types */}
          {!['keywords', 'location', 'job', 'education', 'income', 'maritalStatus', 'hasChildren', 'religion', 'smoking', 'drinking', 'height', 'weight', 'select', 'terms', 'loading'].includes(currentStepData.type) && (
            <InputStep
              stepData={currentStepData}
              formData={formData}
              errors={errors}
              forceValidateField={forceValidateField}
              showPassword={showPassword}
              showConfirmPassword={showConfirmPassword}
              isCheckingId={isCheckingId}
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