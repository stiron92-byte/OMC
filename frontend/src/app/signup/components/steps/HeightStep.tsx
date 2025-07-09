'use client'
import React from 'react';

interface HeightOption {
  display: string;
  value: string;
  code?: string;
}

interface HeightStepProps {
  formData: Record<string, unknown>;
  heightOptions: HeightOption[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
  isIdealMode?: boolean;
}

export const HeightStep = ({ 
  formData, 
  heightOptions, 
  isLoading,
  onInputChange, 
  onNextStep,
  isIdealMode = false
}: HeightStepProps) => {
  // 이상형 모드일 때 사용할 필드명 결정
  const heightField = isIdealMode ? 'ideal_height_value' : 'height';
  
  // 현재 선택된 값 가져오기
  const currentHeight = (formData[heightField] as string) || '';

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">키 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {heightOptions.map((height, index) => (
        <button
          key={`${height.value}-${index}`}
          onClick={() => {
            onInputChange(heightField, height.value);
            setTimeout(() => onNextStep(), 300);
          }}
          className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
            currentHeight === height.value
              ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-lg font-medium">{height.display}</span>
            <span className="text-4xl">📏</span>
          </div>
        </button>
      ))}
    </div>
  );
}; 