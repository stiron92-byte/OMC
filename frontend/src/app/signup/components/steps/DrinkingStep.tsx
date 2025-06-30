'use client'
import React from 'react';

interface DrinkingStepProps {
  formData: {
    drinking?: string;
    [key: string]: unknown;
  };
  drinkingOptions: string[];
  drinkingCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const DrinkingStep = ({ 
  formData, 
  drinkingOptions, 
  drinkingCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: DrinkingStepProps) => {

  // 음주 선택 핸들러
  const handleDrinkingSelect = (drinking: string) => {
    onInputChange('drinking', drinking);
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">음주 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">음주 여부를 선택해주세요</p>
        {drinkingOptions.map((drinking) => (
          <button
            key={drinking}
            onClick={() => handleDrinkingSelect(drinking)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.drinking === drinking
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{drinking}</span>
              {drinkingCodes[drinking] && (
                <span className="text-xs text-gray-400">
                  {drinkingCodes[drinking]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 