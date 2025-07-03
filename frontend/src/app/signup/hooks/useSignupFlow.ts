// src/app/signup/hooks/useSignupFlow.ts
'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signup } from '../api/signup';

// 생년월일을 YYMMDD에서 YYYY-MM-DD로 변환하는 함수
const convertBirthDateToISO = (birthDateString: string): string => {
  if (!birthDateString || birthDateString.length !== 6) {
    return birthDateString;
  }

  const yy = parseInt(birthDateString.substring(0, 2));
  const mm = birthDateString.substring(2, 4);
  const dd = birthDateString.substring(4, 6);
  
  // 년도 추정 로직
  const currentYear = new Date().getFullYear();
  const estimatedAge = currentYear - (1900 + yy);
  
  let fullYear: number;
  if (estimatedAge >= 60) {
    fullYear = 1900 + yy;
  } else if (yy >= 50) {
    fullYear = 1900 + yy;
  } else {
    fullYear = 2000 + yy;
  }
  
  return `${fullYear}-${mm}-${dd}`;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useSignupFlow = (steps: any[], formData: any) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

  const nextStep = async () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // 회원가입 완료 시 API 구조에 맞게 데이터 변환
      const signupData = {
        users: {
          user_id: formData.user_id,
          password: formData.password,
          name: formData.name,
          phone_number: formData.phone_number,
          gender: formData.gender,
          birthdate: convertBirthDateToISO(formData.birthdate)
        },
        user_profiles: {
          height: parseInt(formData.height) || 0,
          weight: parseInt(formData.weight) || 0,
          financial_status: "안정적", // 기본값 설정
          religion: formData.religion,
          drinking: formData.drinking,
          smoking: formData.smoking,
          marital_status: formData.maritalStatus,
          id_photo_url: "", // 추후 업로드 기능에서 설정
          profile_photo_url: "", // 추후 업로드 기능에서 설정
          photo_match_result: "미확인", // 기본값
          children: formData.has_children,
          education: formData.education,
          income: formData.income,
          location: formData.locationDetail || formData.location, // locationDetail 우선, 없으면 location
          job: formData.job,
          hobby: formData.hobby
        },
        user_ideal_preferences: formData.user_ideal_preferences || {}
      };
      
      // 디버깅: 변환된 데이터 확인
      console.log('🔍 API 구조로 변환된 회원가입 데이터:');
      console.log('🔍 users:', signupData.users);
      console.log('🔍 user_profiles:', signupData.user_profiles);
      console.log('🔍 user_ideal_preferences:', signupData.user_ideal_preferences);
      console.log('🔍 전체 signupData:', signupData);
      
      try {
        setIsSubmitting(true);
        
        // 실제 API 호출
        const result = await signup(signupData);
        
        console.log('✅ 회원가입 성공!', result);
        
        // 성공 시 매칭테스트로 이동
        router.push('/signup/matchingtest');
        
      } catch (error) {
        console.error('❌ 회원가입 실패:', error);
        
        // 에러 처리 - 사용자에게 알림 표시
        const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
        alert(`회원가입 중 오류가 발생했습니다.\n${errorMessage}`);
        
      } finally {
        setIsSubmitting(false);
      }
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
    isSubmitting,
    setShowPassword,
    setShowConfirmPassword,
    nextStep,
    prevStep,
    isStepComplete
  };
};