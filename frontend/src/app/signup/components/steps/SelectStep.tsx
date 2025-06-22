// src/app/signup/components/steps/SelectStep.tsx
'use client'
import React from 'react';

interface SelectStepProps {
  stepData: any;
  formData: any;
  onInputChange: (field: string, value: any) => void;
  onNextStep: () => void;
}

export const SelectStep = ({ stepData, formData, onInputChange, onNextStep }: SelectStepProps) => {
  return (
    <div className="space-y-3">
      {stepData.options.map((option) => (
        <button
          key={option}
          onClick={() => {
            onInputChange(stepData.field, option);
            setTimeout(() => onNextStep(), 300);
          }}
          className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
            formData[stepData.field] === option
              ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
};