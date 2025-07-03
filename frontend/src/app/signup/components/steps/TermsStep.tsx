// src/app/signup/components/steps/TermsStep.tsx
'use client'
import React from 'react';
import { Check, Loader2 } from 'lucide-react';

interface TermsStepProps {
  formData: {
    serviceAgree?: boolean;
    privacyAgree?: boolean;
    marketingAgree?: boolean;
    [key: string]: unknown;
  };
  onInputChange: (field: string, value: boolean) => void;
  onNextStep: () => void;
  isSubmitting?: boolean;
}

const termsItems = [
  { id: 'serviceAgree', label: '서비스 이용약관 동의', required: true },
  { id: 'privacyAgree', label: '개인정보 수집 및 이용 동의', required: true },
  { id: 'marketingAgree', label: '마케팅 정보 수신 동의', required: false }
];

export const TermsStep = ({ formData, onInputChange, onNextStep, isSubmitting = false }: TermsStepProps) => {
  console.log('📋 TermsStep formData:', formData);
  console.log('📋 privacyAgree 값:', formData.privacyAgree);
  console.log('📋 serviceAgree 값:', formData.serviceAgree);
  
  const handleTermsClick = (itemId: string) => {
    // 제출 중일 때는 클릭 비활성화
    if (isSubmitting) return;
    
    const currentValue = formData[itemId as keyof typeof formData] as boolean;
    const newValue = !currentValue;
    
    console.log(`📋 ${itemId} 클릭: ${currentValue} → ${newValue}`);
    onInputChange(itemId, newValue);
  };

  // 필수 약관이 모두 동의되었는지 확인
  const isAllRequiredAgreed = formData.serviceAgree && formData.privacyAgree;
  
  return (
    <div className="space-y-4">
      {termsItems.map((item) => (
        <div 
          key={item.id} 
          className={`flex items-center space-x-4 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 transition-all duration-200 ${
            isSubmitting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-white/20'
          }`}
          onClick={() => handleTermsClick(item.id)}
        >
          <div className="relative">
            <input
              type="checkbox"
              checked={!!(formData[item.id as keyof typeof formData] as boolean)}
              onChange={() => {}}
              className="sr-only"
            />
            <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all duration-200 ${
              (formData[item.id as keyof typeof formData] as boolean) ? 'bg-pink-500 border-pink-500' : 'border-gray-500'
            }`}>
              {(formData[item.id as keyof typeof formData] as boolean) && <Check className="w-4 h-4 text-white" />}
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
      
      {/* 모든 필수 약관 동의 시 다음 단계 버튼 표시 */}
      {isAllRequiredAgreed && (
        <div className="mt-8 pt-4">
          <button
            onClick={() => {
              if (!isSubmitting) {
                console.log('📋 수동으로 다음 단계 진행');
                onNextStep();
              }
            }}
            disabled={isSubmitting}
            className={`w-full py-4 text-white rounded-2xl font-medium text-lg transition-all duration-200 flex items-center justify-center gap-2 ${
              isSubmitting 
                ? 'bg-gray-600 cursor-not-allowed' 
                : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 transform hover:scale-[1.02]'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                회원가입 진행 중...
              </>
            ) : (
              '회원가입 완료'
            )}
          </button>
        </div>
      )}
    </div>
  );
};