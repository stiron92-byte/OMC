'use client'
import React from 'react';

interface EducationStepProps {
  formData: {
    education?: string;
    [key: string]: unknown;
  };
  educationOptions: string[];
  educationCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const EducationStep = ({ 
  formData, 
  educationOptions, 
  educationCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: EducationStepProps) => {

  // 학력 선택 핸들러
  const handleEducationSelect = (education: string) => {
    const educationCode = educationCodes[education];
    onInputChange('education', educationCode);
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">학력 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">최종 학력을 선택해주세요</p>
        {educationOptions.map((education) => (
          <button
            key={education}
            onClick={() => handleEducationSelect(education)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.education === educationCodes[education]
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{education}</span>
              {educationCodes[education] && (
                <span className="text-xs text-gray-400">
                  {educationCodes[education]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 