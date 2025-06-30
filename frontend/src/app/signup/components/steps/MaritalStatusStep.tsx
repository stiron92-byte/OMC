'use client'
import React from 'react';

interface MaritalStatusStepProps {
  formData: {
    maritalStatus?: string;
    [key: string]: unknown;
  };
  maritalStatusOptions: string[];
  maritalStatusCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const MaritalStatusStep = ({ 
  formData, 
  maritalStatusOptions, 
  maritalStatusCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: MaritalStatusStepProps) => {

  // 결혼경험 선택 핸들러
  const handleMaritalStatusSelect = (maritalStatus: string) => {
    onInputChange('maritalStatus', maritalStatus);
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">결혼경험 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">결혼 경험을 선택해주세요</p>
        {maritalStatusOptions.map((maritalStatus) => (
          <button
            key={maritalStatus}
            onClick={() => handleMaritalStatusSelect(maritalStatus)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.maritalStatus === maritalStatus
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{maritalStatus}</span>
              {maritalStatusCodes[maritalStatus] && (
                <span className="text-xs text-gray-400">
                  {maritalStatusCodes[maritalStatus]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 