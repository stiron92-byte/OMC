// src/app/signup/matchingtest/components/TestHeader.tsx
'use client'
import React from 'react';

interface TestHeaderProps {
  currentStep: number;
  totalSteps: number;
  onPrevStep: () => void;
  canGoPrev: boolean;
}

export const TestHeader = ({ currentStep, totalSteps, onPrevStep, canGoPrev }: TestHeaderProps) => {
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
      
      <div className="w-12 h-12"></div> {/* 오른쪽 공간 확보 */}
    </header>
  );
};