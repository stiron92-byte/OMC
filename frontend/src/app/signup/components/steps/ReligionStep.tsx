'use client'
import React from 'react';

interface ReligionStepProps {
  formData: {
    religion?: string;
    [key: string]: unknown;
  };
  religionOptions: string[];
  religionCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const ReligionStep = ({ 
  formData, 
  religionOptions, 
  religionCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: ReligionStepProps) => {

  // 종교 선택 핸들러
  const handleReligionSelect = (religion: string) => {
    onInputChange('religion', religion);
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">종교 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">종교를 선택해주세요</p>
        {religionOptions.map((religion) => (
          <button
            key={religion}
            onClick={() => handleReligionSelect(religion)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.religion === religion
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{religion}</span>
              {religionCodes[religion] && (
                <span className="text-xs text-gray-400">
                  {religionCodes[religion]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 