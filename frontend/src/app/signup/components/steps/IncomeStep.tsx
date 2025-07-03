'use client'
import React from 'react';

interface IncomeStepProps {
  formData: {
    income?: string;
    [key: string]: unknown;
  };
  incomeOptions: string[];
  incomeCodes: Record<string, string>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
}

export const IncomeStep = ({ 
  formData, 
  incomeOptions, 
  incomeCodes,
  isLoading,
  onInputChange, 
  onNextStep 
}: IncomeStepProps) => {

  // 연소득 선택 핸들러
  const handleIncomeSelect = (income: string) => {
    const incomeCode = incomeCodes[income];
    onInputChange('income', incomeCode);
    setTimeout(() => onNextStep(), 300);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">연소득 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p className="text-center text-gray-300 mb-4">연소득을 선택해주세요</p>
        {incomeOptions.map((income) => (
          <button
            key={income}
            onClick={() => handleIncomeSelect(income)}
            className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
              formData.income === incomeCodes[income]
                ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{income}</span>
              {incomeCodes[income] && (
                <span className="text-xs text-gray-400">
                  {incomeCodes[income]}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}; 