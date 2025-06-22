// src/app/signup/components/steps/LocationStep.tsx
'use client'
import React from 'react';

interface LocationStepProps {
  stepData: any;
  formData: any;
  locationOptions: any;
  onInputChange: (field: string, value: any) => void;
  onNextStep: () => void;
}

export const LocationStep = ({ stepData, formData, locationOptions, onInputChange, onNextStep }: LocationStepProps) => {
  return (
    <div className="space-y-4">
      {!formData.location && (
        <div className="space-y-3">
          <p className="text-center text-gray-300 mb-4">시/도를 선택해주세요</p>
          {stepData.provinces.map((province) => (
            <button
              key={province}
              onClick={() => onInputChange('location', province)}
              className="w-full p-4 text-left rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-md border border-white/20"
            >
              {province}
            </button>
          ))}
        </div>
      )}
      
      {formData.location && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-300">{formData.location}의 어느 지역인가요?</p>
            <button
              onClick={() => {
                onInputChange('location', '');
                onInputChange('locationDetail', '');
              }}
              className="text-sm text-pink-400 hover:text-pink-300"
            >
              시/도 변경
            </button>
          </div>
          {locationOptions[formData.location]?.map((district) => (
            <button
              key={district}
              onClick={() => {
                onInputChange('locationDetail', district);
                setTimeout(() => onNextStep(), 300);
              }}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.locationDetail === district
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              {district}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};