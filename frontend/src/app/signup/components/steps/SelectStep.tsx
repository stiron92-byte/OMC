// src/app/signup/components/steps/SelectStep.tsx
'use client'
import React from 'react';

type OptionType = string | { display: string; value: string };

interface SelectStepProps {
  stepData: {
    field: string;
    options: OptionType[];
    [key: string]: unknown;
  };
  formData: Record<string, unknown>;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const SelectStep = ({ stepData, formData, onInputChange, onNextStep }: SelectStepProps) => {
  return (
    <div className="space-y-3">
      {stepData.options.map((option: OptionType) => {
        // 객체 형태인 경우 (성별 등)
        if (typeof option === 'object' && option.display && option.value) {
          return (
            <button
              key={option.value}
              onClick={() => {
                onInputChange(stepData.field, option.value);
                setTimeout(() => onNextStep(), 300);
              }}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData[stepData.field] === option.value
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              {option.display}
            </button>
          );
        }
        
        // 기존 문자열 형태인 경우
        return (
          <button
            key={option as string}
            onClick={() => {
              onInputChange(stepData.field, option as string);
              setTimeout(() => onNextStep(), 300);
            }}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData[stepData.field] === option
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            {option as string}
          </button>
        );
      })}
    </div>
  );
};