// src/app/profile/preferenceeidt/components/IdealPreferencesForm.tsx
'use client'
import React from 'react';
import { LocationStep } from '@/app/signup/components/steps/LocationStep';
import { JobStep } from '@/app/signup/components/steps/JobStep';
import { EducationStep } from '@/app/signup/components/steps/EducationStep';
import { IncomeStep } from '@/app/signup/components/steps/IncomeStep';
import { MaritalStatusStep } from '@/app/signup/components/steps/MaritalStatusStep';
import { HasChildrenStep } from '@/app/signup/components/steps/HasChildrenStep';
import { ReligionStep } from '@/app/signup/components/steps/ReligionStep';
import { SmokingStep } from '@/app/signup/components/steps/SmokingStep';
import { DrinkingStep } from '@/app/signup/components/steps/DrinkingStep';
import { HeightStep } from '@/app/signup/components/steps/HeightStep';
import { WeightStep } from '@/app/signup/components/steps/WeightStep';
import { CategorySelectionStep } from './CategorySelectionStep';

// 훅들
import { useLocationOptions } from '@/app/signup/hooks/useLocationOptions';
import { useJobOptions } from '@/app/signup/hooks/useJobOptions';
import { useEducationOptions } from '@/app/signup/hooks/useEducationOptions';
import { useIncomeOptions } from '@/app/signup/hooks/useIncomeOptions';
import { useMaritalStatusOptions } from '@/app/signup/hooks/useMaritalStatusOptions';
import { useChildrenStatusOptions } from '@/app/signup/hooks/useChildrenStatusOptions';
import { useReligionOptions } from '@/app/signup/hooks/useReligionOptions';
import { useSmokingOptions } from '@/app/signup/hooks/useSmokingOptions';
import { useDrinkingOptions } from '@/app/signup/hooks/useDrinkingOptions';
import { useHeightWeightData } from '@/app/signup/hooks/useHeightWeightData';

interface IdealPreferencesFormProps {
  formData: Record<string, string>;
  onInputChange: (field: string, value: string) => void;
  updating: boolean;
  currentStep: number;
  selectedCategories: string[];
  onCategoryToggle: (categoryKey: string) => void;
}

export const IdealPreferencesForm = ({ 
  formData, 
  onInputChange, 
  updating, 
  currentStep, 
  selectedCategories, 
  onCategoryToggle 
}: IdealPreferencesFormProps) => {
  // 각종 옵션 데이터 로드
  const { 
    locationOptions, 
    locationCodes, 
    fetchSubLocations, 
    isLoading: locationLoading 
  } = useLocationOptions();
  
  const { 
    jobOptions, 
    jobCodes, 
    fetchSubJobs, 
    isLoading: jobLoading 
  } = useJobOptions();
  
  const { educationOptions, isLoading: educationLoading } = useEducationOptions();
  const { incomeOptions, isLoading: incomeLoading } = useIncomeOptions();
  const { maritalStatusData, isLoading: maritalStatusLoading } = useMaritalStatusOptions();
  const { childrenStatusData, isLoading: childrenStatusLoading } = useChildrenStatusOptions();
  const { religionData, isLoading: religionLoading } = useReligionOptions();
  const { smokingData, isLoading: smokingLoading } = useSmokingOptions();
  const { drinkingData, isLoading: drinkingLoading } = useDrinkingOptions();
  const { heightOptions, weightOptions, isLoading: heightWeightLoading } = useHeightWeightData();

  // 더미 next step 함수 (실제로는 사용하지 않음)
  const dummyNextStep = () => {};

  // 카테고리별 컴포넌트 매핑
  const renderCategoryComponent = (categoryKey: string) => {
    switch (categoryKey) {
      case 'height':
        return (
          <div key="height" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">📏</span>
              선호하는 키
            </h3>
            <HeightStep
              formData={formData}
              heightOptions={heightOptions}
              isLoading={heightWeightLoading || updating}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'weight':
        return (
          <div key="weight" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">⚖️</span>
              선호하는 몸무게
            </h3>
            <WeightStep
              formData={formData}
              weightOptions={weightOptions}
              isLoading={heightWeightLoading || updating}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'location':
        return (
          <div key="location" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">📍</span>
              선호하는 지역
            </h3>
            <LocationStep
              formData={formData}
              locationOptions={locationOptions}
              locationCodes={locationCodes}
              fetchSubLocations={fetchSubLocations}
              isLoading={locationLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'children':
        return (
          <div key="children" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">👶</span>
              자녀 계획
            </h3>
            <HasChildrenStep
              formData={formData}
              childrenStatusData={childrenStatusData}
              isLoading={childrenStatusLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'income':
        return (
          <div key="income" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">💰</span>
              선호하는 소득
            </h3>
            <IncomeStep
              formData={formData}
              incomeOptions={incomeOptions}
              isLoading={incomeLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'job':
        return (
          <div key="job" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">💼</span>
              선호하는 직업
            </h3>
            <JobStep
              formData={formData}
              jobOptions={jobOptions}
              jobCodes={jobCodes}
              fetchSubJobs={fetchSubJobs}
              isLoading={jobLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'education':
        return (
          <div key="education" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">🎓</span>
              선호하는 학력
            </h3>
            <EducationStep
              formData={formData}
              educationOptions={educationOptions}
              isLoading={educationLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'marital':
        return (
          <div key="marital" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">💒</span>
              결혼 경험
            </h3>
            <MaritalStatusStep
              formData={formData}
              maritalStatusData={maritalStatusData}
              isLoading={maritalStatusLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'religion':
        return (
          <div key="religion" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">🙏</span>
              종교
            </h3>
            <ReligionStep
              formData={formData}
              religionData={religionData}
              isLoading={religionLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'smoking':
        return (
          <div key="smoking" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">🚭</span>
              흡연 여부
            </h3>
            <SmokingStep
              formData={formData}
              smokingData={smokingData}
              isLoading={smokingLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      case 'drinking':
        return (
          <div key="drinking" className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
              <span className="text-2xl mr-3">🍷</span>
              음주 여부
            </h3>
            <DrinkingStep
              formData={formData}
              drinkingData={drinkingData}
              isLoading={drinkingLoading}
              onInputChange={onInputChange}
              onNextStep={dummyNextStep}
              isIdealMode={true}
            />
          </div>
        );
      
      default:
        return null;
    }
  };

  // 1단계: 카테고리 선택
  if (currentStep === 1) {
    return (
      <CategorySelectionStep
        selectedCategories={selectedCategories}
        onCategoryToggle={onCategoryToggle}
        maxSelections={3}
      />
    );
  }

  // 2단계: 선택된 카테고리들의 세부 옵션
  if (currentStep === 2) {
    return (
      <div className="px-6 space-y-8">
        {selectedCategories.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center">
            <h3 className="text-white font-semibold mb-2">선택된 조건이 없습니다</h3>
            <p className="text-white/70 text-sm">
              이전 단계에서 관심있는 조건을 선택해주세요.
            </p>
          </div>
        ) : (
          selectedCategories.map(categoryKey => renderCategoryComponent(categoryKey))
        )}
      </div>
    );
  }

  return null;
}; 