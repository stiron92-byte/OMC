'use client'
import React from 'react';

interface HasChildrenStepProps {
  formData: {
    has_children?: string;
    [key: string]: unknown;
  };
  childrenStatusOptions: string[];
  childrenStatusCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const HasChildrenStep = ({ 
  formData, 
  childrenStatusOptions, 
  childrenStatusCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: HasChildrenStepProps) => {

  // 자녀여부 선택 핸들러
  const handleChildrenStatusSelect = (childrenStatus: string) => {
    onInputChange('has_children', childrenStatus);
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">자녀여부 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">자녀 여부를 선택해주세요</p>
        {childrenStatusOptions.map((childrenStatus) => (
          <button
            key={childrenStatus}
            onClick={() => handleChildrenStatusSelect(childrenStatus)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.has_children === childrenStatus
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{childrenStatus}</span>
              {childrenStatusCodes[childrenStatus] && (
                <span className="text-xs text-gray-400">
                  {childrenStatusCodes[childrenStatus]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 