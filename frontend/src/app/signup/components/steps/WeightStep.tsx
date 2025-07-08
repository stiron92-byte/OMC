'use client'
import React from 'react';

interface WeightOption {
  display: string;
  value: string;
  code?: string;
}

interface WeightStepProps {
  formData: Record<string, unknown>;
  weightOptions: WeightOption[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
  isIdealMode?: boolean;
}

export const WeightStep = ({ 
  formData, 
  weightOptions, 
  isLoading,
  onInputChange, 
  onNextStep,
  isIdealMode = false
}: WeightStepProps) => {
  // 이상형 모드일 때 사용할 필드명 결정
  const weightField = isIdealMode ? 'ideal_weight_value' : 'weight';
  
  // 현재 선택된 값 가져오기
  const currentWeight = (formData[weightField] as string) || '';

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">몸무게 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {weightOptions.map((weight, index) => (
        <button
          key={`${weight.value}-${index}`}
          onClick={() => {
            onInputChange(weightField, weight.value);
            setTimeout(() => onNextStep(), 300);
          }}
          className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
            currentWeight === weight.value
              ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-lg font-medium">{weight.display}</span>
            <span className="text-4xl">⚖️</span>
          </div>
        </button>
      ))}
    </div>
  );
}; 