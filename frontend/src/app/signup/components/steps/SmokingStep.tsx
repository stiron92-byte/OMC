'use client'
import React from 'react';

interface SmokingItem {
  smoking_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

interface SmokingStepProps {
  formData: {
    smoking?: string;
    [key: string]: unknown;
  };
  smokingData: SmokingItem[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const SmokingStep = ({ 
  formData, 
  smokingData,
  isLoading,
  onInputChange, 
  onNextStep 
}: SmokingStepProps) => {

  // 흡연 선택 핸들러
  const handleSmokingSelect = (smokingItem: SmokingItem) => {
    console.log(`🚬 흡연 선택: ${smokingItem.display_name} -> ${smokingItem.smoking_code}`);
    onInputChange('smoking', smokingItem.smoking_code); // 코드로 저장
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">흡연 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">흡연 여부를 선택해주세요</p>
        {smokingData && smokingData.length > 0 ? (
          smokingData.map((smokingItem, index) => (
            <button
              key={`smoking-${smokingItem.smoking_code}-${index}`}
              onClick={() => handleSmokingSelect(smokingItem)}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.smoking === smokingItem.smoking_code
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{smokingItem.display_name}</span>
                <span className="text-xs text-gray-400">
                  {smokingItem.smoking_code}
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center text-gray-300">
            흡연 옵션을 불러올 수 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}; 