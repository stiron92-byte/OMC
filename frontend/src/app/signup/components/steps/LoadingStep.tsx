'use client'
import React from 'react';

interface LoadingStepProps {
  stepData: {
    question: string;
    [key: string]: unknown;
  };
}

export const LoadingStep = ({ stepData }: LoadingStepProps) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-center py-12 space-y-6">
        <div className="animate-spin w-12 h-12 border-4 border-pink-500/20 border-t-pink-500 rounded-full"></div>
        <div className="text-center">
          <p className="text-white text-lg font-medium mb-2">
            {stepData.question}
          </p>
          <p className="text-gray-400 text-sm">
            잠시만 기다려주세요...
          </p>
        </div>
      </div>
    </div>
  );
}; 