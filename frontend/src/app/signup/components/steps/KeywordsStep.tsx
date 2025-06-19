// src/app/signup/components/steps/KeywordsStep.tsx
'use client'
import React from 'react';
import { Check } from 'lucide-react';

interface KeywordsStepProps {
  stepData: any;
  formData: any;
  onKeywordToggle: (keywordId: string) => void;
  onNextStep: () => void;
}

export const KeywordsStep = ({ stepData, formData, onKeywordToggle, onNextStep }: KeywordsStepProps) => {
  return (
    <div className="space-y-6">
      <p className="text-center text-gray-300 mb-6">{stepData.subtitle}</p>
      <div className="grid grid-cols-2 gap-4">
        {stepData.keywords.map((keyword) => (
          <button
            key={keyword.id}
            onClick={() => onKeywordToggle(keyword.id)}
            disabled={!formData.idealKeywords.includes(keyword.id) && formData.idealKeywords.length >= 3}
            className={`p-6 rounded-2xl text-center transition-all duration-200 backdrop-blur-md border relative overflow-hidden ${
              formData.idealKeywords.includes(keyword.id)
                ? `bg-gradient-to-br ${keyword.color} text-white transform scale-[1.02] shadow-lg border-white/30`
                : formData.idealKeywords.length >= 3
                  ? 'bg-gray-700/60 text-gray-500 cursor-not-allowed border-gray-600/50'
                  : 'bg-white/10 text-white hover:bg-white/20 hover:scale-[1.02] border-white/20'
            }`}
          >
            <div className="text-3xl mb-3">{keyword.icon}</div>
            <div className="font-medium text-sm">{keyword.label}</div>
            {formData.idealKeywords.includes(keyword.id) && (
              <div className="absolute top-2 right-2 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
            )}
          </button>
        ))}
      </div>
      {formData.idealKeywords.length > 0 && (
        <div className="mt-6 text-center">
          <button
            onClick={() => setTimeout(() => onNextStep(), 300)}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            선택 완료 ({formData.idealKeywords.length}/3)
          </button>
        </div>
      )}
    </div>
  );
};