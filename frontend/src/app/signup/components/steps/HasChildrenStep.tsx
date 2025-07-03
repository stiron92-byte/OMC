'use client'
import React from 'react';

interface ChildrenStatusItem {
  children_status_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

interface HasChildrenStepProps {
  formData: {
    has_children?: string;
    [key: string]: unknown;
  };
  childrenStatusData: ChildrenStatusItem[];
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const HasChildrenStep = ({ 
  formData, 
  childrenStatusData,
  isLoading,
  onInputChange, 
  onNextStep 
}: HasChildrenStepProps) => {

  // 자녀여부 선택 핸들러
  const handleChildrenStatusSelect = (childrenStatusItem: ChildrenStatusItem) => {
    console.log(`👶 자녀여부 선택: ${childrenStatusItem.display_name} -> ${childrenStatusItem.children_status_code}`);
    onInputChange('has_children', childrenStatusItem.children_status_code); // 코드로 저장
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
        {childrenStatusData && childrenStatusData.length > 0 ? (
          childrenStatusData.map((childrenStatusItem, index) => (
            <button
              key={`children-${childrenStatusItem.children_status_code}-${index}`}
              onClick={() => handleChildrenStatusSelect(childrenStatusItem)}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.has_children === childrenStatusItem.children_status_code
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{childrenStatusItem.display_name}</span>
                <span className="text-xs text-gray-400">
                  {childrenStatusItem.children_status_code}
                </span>
              </div>
            </button>
          ))
        ) : (
          <div className="text-center text-gray-300">
            자녀여부 옵션을 불러올 수 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}; 