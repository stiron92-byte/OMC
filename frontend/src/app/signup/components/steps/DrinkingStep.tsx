'use client'
import React from 'react';

interface DrinkingItem {
  drinking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

interface DrinkingStepProps {
  formData: {
    drinking?: string;
    [key: string]: unknown;
  };
  drinkingData: DrinkingItem[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const DrinkingStep = ({ 
  formData, 
  drinkingData,
  isLoading,
  onInputChange, 
  onNextStep 
}: DrinkingStepProps) => {

  // 음주 선택 핸들러
  const handleDrinkingSelect = (drinkingItem: DrinkingItem) => {
    console.log(`🍺 음주 선택: ${drinkingItem.display_name} -> ${drinkingItem.drinking_code}`);
    onInputChange('drinking', drinkingItem.drinking_code); // 코드로 저장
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
        {drinkingData && drinkingData.length > 0 ? (
          drinkingData.map((drinkingItem, index) => (
            <button
              key={`drinking-${drinkingItem.drinking_code}-${index}`}
              onClick={() => handleDrinkingSelect(drinkingItem)}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.drinking === drinkingItem.drinking_code
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{drinkingItem.display_name}</span>
                <span className="text-xs text-gray-400">
                  {drinkingItem.drinking_code}
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center text-gray-300">
            음주 옵션을 불러올 수 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}; 