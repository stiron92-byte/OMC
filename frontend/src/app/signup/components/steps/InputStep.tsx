// src/app/signup/components/steps/InputStep.tsx - 수정된 버전
'use client'
import React from 'react';
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle } from 'lucide-react';

interface InputStepProps {
  stepData: any;
  formData: any;
  errors: any;
  showPassword: boolean;
  showConfirmPassword: boolean;
  isCheckingId?: boolean;
  onInputChange: (field: string, value: any) => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  onNextStep: () => void;
  forceValidateField: (field: string) => Promise<boolean>; // async로 수정
  isStepComplete: boolean;
  isLastStep: boolean;
}

export const InputStep = ({
  stepData,
  formData,
  errors,
  showPassword,
  showConfirmPassword,
  isCheckingId = false,
  onInputChange,
  onTogglePassword,
  onToggleConfirmPassword,
  onNextStep,
  forceValidateField,
  isLastStep
}: InputStepProps) => {
  // stepData가 없으면 로딩 상태 표시
  if (!stepData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-white/60">로딩 중...</div>
      </div>
    );
  }

  // stepData.field가 없으면 에러 상태 표시
  if (!stepData.field) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-red-400">단계 데이터가 올바르지 않습니다.</div>
      </div>
    );
  }

  const currentError = errors?.[stepData.field];

  const renderInput = () => {
    if (stepData.type === 'textarea') {
      return (
        <div>
          <textarea
            placeholder={stepData.placeholder || ''}
            value={formData?.[stepData.field] || ''}
            onChange={(e) => onInputChange(stepData.field, e.target.value)}
            rows={6}
            className={`w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 resize-none text-lg text-white placeholder-gray-400 ${
              currentError 
                ? 'border-red-400 focus:ring-red-400 focus:border-red-400' 
                : 'border-white/20 focus:ring-pink-500 focus:border-pink-500'
            }`}
            autoFocus
          />
          {currentError && (
            <div className="flex items-center mt-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              <span>{currentError}</span>
            </div>
          )}
        </div>
      );
    }

    if (stepData.hasVerification) {
      return (
        <div className="space-y-4">
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={stepData.type || 'text'}
                placeholder={stepData.placeholder || ''}
                value={formData?.[stepData.field] || ''}
                onChange={(e) => onInputChange(stepData.field, e.target.value)}
                className={`w-full pl-12 pr-4 py-5 bg-white/10 backdrop-blur-md border-2 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 text-lg text-white placeholder-gray-400 ${
                  currentError 
                    ? 'border-red-400 focus:ring-red-400 focus:border-red-400' 
                    : 'border-white/20 focus:ring-pink-500 focus:border-pink-500'
                }`}
                autoFocus
              />
            </div>
            <button 
              type="button"
              className="px-6 py-5 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-2xl font-medium hover:from-pink-700 hover:to-purple-700 transition-colors duration-200 whitespace-nowrap"
            >
              인증
            </button>
          </div>
          {currentError && (
            <div className="flex items-center text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              <span>{currentError}</span>
            </div>
          )}
          <input
            type="text"
            placeholder="인증번호 입력"
            value={formData?.verificationCode || ''}
            onChange={(e) => onInputChange('verificationCode', e.target.value)}
            className="w-full px-6 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-center text-white placeholder-gray-400"
          />
        </div>
      );
    }

    const getIcon = () => {
      if (stepData.type === 'password') return Lock;
      if (stepData.type === 'email') return Mail;
      if (stepData.field === 'name' || stepData.field === 'id') return User;
      return null;
    };

    const Icon = getIcon();
    const hasIcon = Icon !== null;

    return (
      <div>
        <div className="relative">
          {hasIcon && (
            <Icon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          )}
          
          <input
            type={
              stepData.type === 'password'
                ? stepData.field === 'password'
                  ? showPassword ? 'text' : 'password'
                  : showConfirmPassword ? 'text' : 'password'
                : stepData.type || 'text'
            }
            placeholder={stepData.placeholder || ''}
            value={formData?.[stepData.field] || ''}
            onChange={(e) => onInputChange(stepData.field, e.target.value)}
            onWheel={(e) => e.preventDefault()}
            className={`w-full ${hasIcon ? 'pl-12' : 'px-6'} ${
              stepData.type === 'password' ? 'pr-12' : stepData.unit ? 'pr-16' : 'pr-6'
            } py-5 bg-white/10 backdrop-blur-md border-2 rounded-2xl focus:outline-none focus:ring-2 transition-all duration-200 text-lg ${
              stepData.type === 'number' ? 'text-center' : ''
            } text-white placeholder-gray-400 ${
              currentError 
                ? 'border-red-400 focus:ring-red-400 focus:border-red-400' 
                : 'border-white/20 focus:ring-pink-500 focus:border-pink-500'
            }`}
            autoFocus
          />

          {stepData.type === 'password' && (
            <button
              type="button"
              onClick={stepData.field === 'password' ? onTogglePassword : onToggleConfirmPassword}
              className="absolute right-4 top-1/2 transform -translate-y-1/2"
            >
              {(stepData.field === 'password' ? showPassword : showConfirmPassword) ? 
                <EyeOff className="w-5 h-5 text-gray-400" /> : 
                <Eye className="w-5 h-5 text-gray-400" />
              }
            </button>
          )}

          {stepData.unit && (
            <span className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
              {stepData.unit}
            </span>
          )}
        </div>

        {/* 에러 메시지 표시 */}
        {currentError && (
          <div className="flex items-center mt-2 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 mr-1" />
            <span>{currentError}</span>
          </div>
        )}
      </div>
    );
  };

  const handleNextStep = async () => {
    // 현재 에러가 있으면 바로 리턴
    if (currentError) {
      return;
    }
    
    // 값이 없으면 바로 리턴
    const fieldValue = formData?.[stepData.field];
    if (!fieldValue || fieldValue.toString().trim() === '') {
      return;
    }
    
    // 다음 버튼 클릭 시 해당 필드 유효성 재검사 (async)
    const isValid = await forceValidateField(stepData.field);
    
    if (!isValid) {
      // 유효성 검사 실패하면 진행하지 않음 (에러는 이미 상태에 저장됨)
      return;
    }
    
    // 유효성 검사 통과하면 다음 단계로
    onNextStep();
  };

  const fieldValue = formData?.[stepData.field];
  const hasValue = fieldValue && fieldValue.toString().trim() !== '';
  const hasError = currentError !== null && currentError !== undefined;
  
  const showNextButton = (
    (stepData.type === 'text' || 
     stepData.type === 'number' || 
     stepData.type === 'email' || 
     stepData.type === 'password' || 
     stepData.type === 'tel' || 
     stepData.type === 'textarea' || 
     stepData.hasVerification) && 
    hasValue
  );

  return (
    <>
      {renderInput()}
      
      {showNextButton && (
        <div className="mt-8 animate-slide-up">
          <button
            onClick={handleNextStep}
            disabled={!hasValue || hasError || (stepData.field === 'user_id' && isCheckingId)}
            className={`w-full py-4 rounded-2xl font-semibold transition-all duration-200 ${
              hasValue && !hasError && !(stepData.field === 'user_id' && isCheckingId)
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:shadow-lg transform hover:scale-[1.02] cursor-pointer'
                : 'bg-white/20 backdrop-blur-sm border border-white/30 text-white/70 cursor-not-allowed'
            }`}
          >
            {stepData.field === 'user_id' && isCheckingId 
              ? '중복 확인 중...' 
              : isLastStep ? '가입완료' : '다음'
            }
          </button>
        </div>
      )}
    </>
  );
};