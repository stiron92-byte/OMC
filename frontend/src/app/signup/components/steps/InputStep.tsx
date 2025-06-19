// src/app/signup/components/steps/InputStep.tsx
'use client'
import React from 'react';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';

interface InputStepProps {
  stepData: any;
  formData: any;
  showPassword: boolean;
  showConfirmPassword: boolean;
  onInputChange: (field: string, value: any) => void;
  onTogglePassword: () => void;
  onToggleConfirmPassword: () => void;
  onNextStep: () => void;
  isStepComplete: boolean;
  isLastStep: boolean;
}

export const InputStep = ({
  stepData,
  formData,
  showPassword,
  showConfirmPassword,
  onInputChange,
  onTogglePassword,
  onToggleConfirmPassword,
  onNextStep,
  isStepComplete,
  isLastStep
}: InputStepProps) => {
  const renderInput = () => {
    if (stepData.type === 'textarea') {
      return (
        <textarea
          placeholder={stepData.placeholder}
          value={formData[stepData.field]}
          onChange={(e) => onInputChange(stepData.field, e.target.value)}
          rows={6}
          className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 resize-none text-lg text-white placeholder-gray-400"
          autoFocus
        />
      );
    }

    if (stepData.hasVerification) {
      return (
        <div className="space-y-4">
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={stepData.type}
                placeholder={stepData.placeholder}
                value={formData[stepData.field]}
                onChange={(e) => onInputChange(stepData.field, e.target.value)}
                className="w-full pl-12 pr-4 py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg text-white placeholder-gray-400"
                autoFocus
              />
            </div>
            <button className="px-6 py-5 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-2xl font-medium hover:from-pink-700 hover:to-purple-700 transition-colors duration-200 whitespace-nowrap">
              인증
            </button>
          </div>
          <input
            type="text"
            placeholder="인증번호 입력"
            value={formData.verificationCode}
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
              : stepData.type
          }
          placeholder={stepData.placeholder}
          value={formData[stepData.field]}
          onChange={(e) => onInputChange(stepData.field, e.target.value)}
          onWheel={(e) => e.preventDefault()}
          className={`w-full ${hasIcon ? 'pl-12' : 'px-6'} ${
            stepData.type === 'password' ? 'pr-12' : stepData.unit ? 'pr-16' : 'pr-6'
          } py-5 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-2xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all duration-200 text-lg ${
            stepData.type === 'number' ? 'text-center' : ''
          } text-white placeholder-gray-400`}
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
    );
  };

  const showNextButton = (
    (stepData.type === 'text' || 
     stepData.type === 'number' || 
     stepData.type === 'email' || 
     stepData.type === 'password' || 
     stepData.type === 'tel' || 
     stepData.type === 'textarea' || 
     stepData.hasVerification) && 
    formData[stepData.field] && 
    formData[stepData.field].toString().trim() !== ''
  );

  return (
    <>
      {renderInput()}
      
      {showNextButton && (
        <div className="mt-8 animate-slide-up">
          <button
            onClick={onNextStep}
            disabled={!isStepComplete}
            className={`w-full py-4 rounded-2xl font-semibold transition-all duration-200 ${
              isStepComplete
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:shadow-lg transform hover:scale-[1.02]'
                : 'bg-gray-700/60 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isLastStep ? '가입완료' : '다음'}
          </button>
        </div>
      )}
    </>
  );
};