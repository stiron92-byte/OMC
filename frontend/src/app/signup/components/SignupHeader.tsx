// src/app/signup/components/SignupHeader.tsx
'use client'
import React from 'react';

interface SignupHeaderProps {
  currentStep: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
  totalSteps: number;
}

export const SignupHeader = ({ 
  currentStep, 
  onPrevStep, 
  onNextStep, 
  canGoPrev, 
  canGoNext, 
  totalSteps 
}: SignupHeaderProps) => {
  return (
    <header className="flex justify-between items-center p-6 relative z-10">
      <button
        onClick={onPrevStep}
        disabled={!canGoPrev}
        className={`p-3 rounded-full transition-all duration-200 ${
          canGoPrev 
            ? 'text-white/80 hover:text-white hover:bg-white/10' 
            : 'text-white/30 cursor-not-allowed'
        }`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      
      <div className="text-white/60 text-sm font-medium">
        {currentStep + 1} / {totalSteps}
      </div>
      
      <button
        onClick={onNextStep}
        disabled={!canGoNext}
        className={`p-3 rounded-full transition-all duration-200 ${
          canGoNext 
            ? 'text-white/80 hover:text-white hover:bg-white/10' 
            : 'text-white/30 cursor-not-allowed'
        }`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </header>
  );
};