// src/app/signup/components/steps/TermsStep.tsx
'use client'
import React from 'react';
import { Check } from 'lucide-react';

interface TermsStepProps {
  formData: any;
  onInputChange: (field: string, value: any) => void;
  onNextStep: () => void;
}

const termsItems = [
  { id: 'serviceAgree', label: '서비스 이용약관 동의', required: true },
  { id: 'privacyAgree', label: '개인정보 수집 및 이용 동의', required: true },
  { id: 'marketingAgree', label: '마케팅 정보 수신 동의', required: false }
];

export const TermsStep = ({ formData, onInputChange, onNextStep }: TermsStepProps) => {
  return (
    <div className="space-y-4">
      {termsItems.map((item) => (
        <div 
          key={item.id} 
          className="flex items-center space-x-4 cursor-pointer p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-200"
          onClick={() => {
            const newValue = !formData[item.id];
            onInputChange(item.id, newValue);
            
            setTimeout(() => {
              const updatedFormData = { ...formData, [item.id]: newValue };
              if (updatedFormData.serviceAgree && updatedFormData.privacyAgree) {
                onNextStep();
              }
            }, 300);
          }}
        >
          <div className="relative">
            <input
              type="checkbox"
              checked={formData[item.id]}
              onChange={() => {}}
              className="sr-only"
            />
            <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all duration-200 ${
              formData[item.id] ? 'bg-pink-500 border-pink-500' : 'border-gray-500'
            }`}>
              {formData[item.id] && <Check className="w-4 h-4 text-white" />}
            </div>
          </div>
          <div className="flex-1">
            <span className={`${item.required ? 'text-white' : 'text-gray-300'}`}>
              {item.label}
              {item.required && <span className="text-pink-400 ml-1">(필수)</span>}
              {!item.required && <span className="text-gray-500 ml-1">(선택)</span>}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};