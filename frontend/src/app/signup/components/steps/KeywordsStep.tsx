// src/app/signup/components/steps/KeywordsStep.tsx
'use client'
import React from 'react';
import { Check } from 'lucide-react';
import { useInterestKeywords } from '../../hooks/useInterestKeywords';

interface KeywordsStepProps {
  stepData: {
    keywords?: Array<{
      id: string;
      label: string;
      icon: string;
      color: string;
      apiField: string;
    }>;
    subtitle?: string;
    [key: string]: unknown;
  };
  formData: {
    idealKeywords?: string[];
    [key: string]: unknown;
  };
  onKeywordToggle: (keywordId: string) => void;
  onInputChange: (field: string, value: unknown) => void;
  onNextStep: () => void;
}

export const KeywordsStep = ({ stepData, formData, onKeywordToggle, onInputChange, onNextStep }: KeywordsStepProps) => {
  const { convertToUserIdealPreferences } = useInterestKeywords();

  // 선택 완료 핸들러
  const handleComplete = () => {
    const idealKeywords = formData.idealKeywords || [];
    
    // 선택된 키워드들을 user_ideal_preferences 형태로 변환
    const userIdealPreferences = convertToUserIdealPreferences(idealKeywords, formData);
    
    console.log('🎯 선택된 키워드들:', idealKeywords);
    console.log('🎯 변환된 user_ideal_preferences:', userIdealPreferences);
    
    // formData에 user_ideal_preferences 저장
    onInputChange('user_ideal_preferences', userIdealPreferences);
    
    setTimeout(() => onNextStep(), 300);
  };

  const keywords = stepData.keywords || [];
  const idealKeywords = formData.idealKeywords || [];

  return (
    <div className="space-y-6">
      <p className="text-center text-gray-300 mb-6">{stepData.subtitle}</p>
      <div className="grid grid-cols-2 gap-4">
        {keywords.map((keyword) => (
          <button
            key={keyword.id}
            onClick={() => onKeywordToggle(keyword.id)}
            disabled={!idealKeywords.includes(keyword.id) && idealKeywords.length >= 3}
            className={`p-6 rounded-2xl text-center transition-all duration-200 backdrop-blur-md border relative overflow-hidden ${
              idealKeywords.includes(keyword.id)
                ? `bg-gradient-to-br ${keyword.color} text-white transform scale-[1.02] shadow-lg border-white/30`
                : idealKeywords.length >= 3
                  ? 'bg-gray-700/60 text-gray-500 cursor-not-allowed border-gray-600/50'
                  : 'bg-white/10 text-white hover:bg-white/20 hover:scale-[1.02] border-white/20'
            }`}
          >
            <div className="text-3xl mb-3">{keyword.icon}</div>
            <div className="font-medium text-sm">{keyword.label}</div>
            {idealKeywords.includes(keyword.id) && (
              <div className="absolute top-2 right-2 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>
      {idealKeywords.length > 0 && (
        <div className="mt-6 text-center">
          <button
            onClick={handleComplete}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            선택 완료 ({idealKeywords.length}/3)
          </button>
        </div>
      )}
    </div>
  );
};