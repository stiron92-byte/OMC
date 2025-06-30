'use client'
import React from 'react';

interface SmokingStepProps {
  formData: {
    smoking?: string;
    [key: string]: unknown;
  };
  smokingOptions: string[];
  smokingCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const SmokingStep = ({ 
  formData, 
  smokingOptions, 
  smokingCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: SmokingStepProps) => {

  // 흡연 선택 핸들러
  const handleSmokingSelect = (smoking: string) => {
    onInputChange('smoking', smoking);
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
        {smokingOptions.map((smoking) => (
          <button
            key={smoking}
            onClick={() => handleSmokingSelect(smoking)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.smoking === smoking
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{smoking}</span>
              {smokingCodes[smoking] && (
                <span className="text-xs text-gray-400">
                  {smokingCodes[smoking]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 