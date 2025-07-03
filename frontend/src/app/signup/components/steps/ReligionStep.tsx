'use client'
import React from 'react';

interface ReligionItem {
  religion_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

interface ReligionStepProps {
  formData: {
    religion?: string;
    [key: string]: unknown;
  };
  religionData: ReligionItem[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const ReligionStep = ({ 
  formData, 
  religionData,
  isLoading,
  onInputChange, 
  onNextStep 
}: ReligionStepProps) => {

  // 종교 선택 핸들러
  const handleReligionSelect = (religionItem: ReligionItem) => {
    console.log(`🙏 종교 선택: ${religionItem.display_name} -> ${religionItem.religion_code}`);
    onInputChange('religion', religionItem.religion_code); // 코드로 저장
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
        {religionData && religionData.length > 0 ? (
          religionData.map((religionItem, index) => (
            <button
              key={`religion-${religionItem.religion_code}-${index}`}
              onClick={() => handleReligionSelect(religionItem)}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.religion === religionItem.religion_code
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{religionItem.display_name}</span>
                <span className="text-xs text-gray-400">
                  {religionItem.religion_code}
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center text-gray-300">
            종교 옵션을 불러올 수 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}; 