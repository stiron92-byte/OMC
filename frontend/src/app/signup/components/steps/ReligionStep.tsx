'use client'
import React from 'react';

interface ReligionStepProps {
  formData: {
    religion?: string;
    [key: string]: unknown;
  };
  religionData: Array<{ display: string; value: string }>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
  isIdealMode?: boolean;
}

export const ReligionStep = ({ 
  formData, 
  religionData, 
  isLoading,
  onInputChange, 
  onNextStep,
  isIdealMode = false
}: ReligionStepProps) => {
  // 이상형 모드일 때 사용할 필드명 결정
  const religionField = isIdealMode ? 'ideal_religion_value' : 'religion';
  
  // 현재 선택된 값 가져오기
  const currentReligion = formData[religionField] as string || '';

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">종교 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {religionData.map((religion, index) => (
        <button
          key={`${religion.value}-${index}`}
          onClick={() => {
            onInputChange(religionField, religion.value);
            setTimeout(() => onNextStep(), 300);
          }}
          className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
            currentReligion === religion.value
              ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
          }`}
        >
          {religion.display}
        </button>
      ))}
    </div>
  );
}; 