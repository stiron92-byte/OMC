// src/app/signup/hooks/useSignupFlow.ts
'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export const useSignupFlow = (steps: any[], formData: any) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  // 스타일과 이벤트 설정
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fade-in {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slide-up {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .animate-fade-in { animation: fade-in 0.5s ease-out; }
      .animate-slide-up { animation: slide-up 0.5s ease-out 0.2s both; }
      input[type="number"] { -moz-appearance: textfield; }
      input[type="number"]::-webkit-outer-spin-button,
      input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
    `;
    document.head.appendChild(style);
    
    const handleWheel = (e: WheelEvent) => {
      if ((e.target as HTMLInputElement)?.type === 'number') e.preventDefault();
    };
    document.addEventListener('wheel', handleWheel, { passive: false });
    
    return () => {
      document.head.removeChild(style);
      document.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const isStepComplete = (currentStepData: any) => {
    if (currentStepData.type === 'keywords') {
      return formData.idealKeywords.length > 0;
    }
    if (currentStepData.type === 'location') {
      return formData.location && formData.locationDetail;
    }
    if (currentStepData.type === 'terms') {
      return formData.serviceAgree && formData.privacyAgree;
    }
    if (currentStepData.id === 'confirmPassword') {
      return formData.confirmPassword && formData.confirmPassword === formData.password;
    }
    
    const value = formData[currentStepData.field];
    return value && value.toString().trim() !== '';
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.push('/signup/matchingtest');
      console.log('회원가입 완료!', formData);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return {
    currentStep,
    showPassword,
    showConfirmPassword,
    setShowPassword,
    setShowConfirmPassword,
    nextStep,
    prevStep,
    isStepComplete
  };
};