'use client'
import React from 'react';

interface EducationStepProps {
  formData: {
    education?: string;
    [key: string]: unknown;
  };
  educationOptions: Array<{ display: string; value: string }>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
  isIdealMode?: boolean;
}

export const EducationStep = ({ 
  formData, 
  educationOptions, 
  isLoading,
  onInputChange, 
  onNextStep,
  isIdealMode = false
}: EducationStepProps) => {
  // 이상형 모드일 때 사용할 필드명 결정
  const educationField = isIdealMode ? 'ideal_education_value' : 'education';
  
  // 현재 선택된 값 가져오기
  const currentEducation = formData[educationField] as string || '';

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">학력 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {educationOptions.map((education, index) => (
        <button
          key={`${education.value}-${index}`}
          onClick={() => {
            onInputChange(educationField, education.value);
            setTimeout(() => onNextStep(), 300);
          }}
          className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
            currentEducation === education.value
              ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
          }`}
        >
          {education.display}
        </button>
      ))}
    </div>
  );
}; 