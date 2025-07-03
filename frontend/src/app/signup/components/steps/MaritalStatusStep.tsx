'use client'
import React from 'react';

interface MaritalStatusItem {
  marital_status_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

interface MaritalStatusStepProps {
  formData: {
    maritalStatus?: string;
    [key: string]: unknown;
  };
  maritalStatusData: MaritalStatusItem[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const MaritalStatusStep = ({ 
  formData, 
  maritalStatusData,
  isLoading,
  onInputChange, 
  onNextStep 
}: MaritalStatusStepProps) => {

  // 결혼경험 선택 핸들러
  const handleMaritalStatusSelect = (maritalStatusItem: MaritalStatusItem) => {
    console.log(`💒 결혼경험 선택: ${maritalStatusItem.display_name} -> ${maritalStatusItem.marital_status_code}`);
    onInputChange('maritalStatus', maritalStatusItem.marital_status_code); // 코드로 저장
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
        {maritalStatusData && maritalStatusData.length > 0 ? (
          maritalStatusData.map((maritalStatusItem, index) => (
            <button
              key={`marital-${maritalStatusItem.marital_status_code}-${index}`}
              onClick={() => handleMaritalStatusSelect(maritalStatusItem)}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.maritalStatus === maritalStatusItem.marital_status_code
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{maritalStatusItem.display_name}</span>
                <span className="text-xs text-gray-400">
                  {maritalStatusItem.marital_status_code}
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center text-gray-300">
            결혼경험 옵션을 불러올 수 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}; 