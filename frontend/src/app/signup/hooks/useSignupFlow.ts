// src/app/signup/hooks/useSignupFlow.ts
'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signup } from '../api/signup';
import { useAuth } from '../../login/store/AuthContext';
import { useEducationOptions } from './useEducationOptions';
import { useIncomeOptions } from './useIncomeOptions';
import { useLocationOptions } from './useLocationOptions';
import { useMaritalStatusOptions } from './useMaritalStatusOptions';
import { useChildrenStatusOptions } from './useChildrenStatusOptions';
import { useReligionOptions } from './useReligionOptions';
import { useSmokingOptions } from './useSmokingOptions';
import { useDrinkingOptions } from './useDrinkingOptions';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { useJobOptions } from './useJobOptions';

// 타입 정의
interface IdealPreference {
  priority_order: number;
  field_code: string;
  desired_code: string;
  desired_value: string;
}

interface IdealPreferences {
  preferences: IdealPreference[];
}

interface FormData {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
  idealKeywords?: string[];
  ideal_age_value?: string;
  ideal_location_value?: string;
  ideal_location_detail?: string;
  ideal_education_value?: string;
  ideal_income_value?: string;
  ideal_maritalStatus_value?: string;
  ideal_has_children_value?: string;
  ideal_religion_value?: string;
  ideal_smoking_value?: string;
  ideal_drinking_value?: string;
  ideal_job_value?: string;
  ideal_job_detail?: string;
  ideal_height_value?: string;
  ideal_weight_value?: string;
}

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
export const useSignupFlow = (steps: any[], formData: FormData) => {
  const { educationOptions } = useEducationOptions();
  const { incomeOptions } = useIncomeOptions();
  const { locationOptions, locationCodes } = useLocationOptions();
  const { maritalStatusData } = useMaritalStatusOptions();
  const { childrenStatusData } = useChildrenStatusOptions();
  const { religionData } = useReligionOptions();
  const { smokingData } = useSmokingOptions();
  const { drinkingData } = useDrinkingOptions();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { jobOptions, jobCodes } = useJobOptions();
  const { login } = useAuth();

  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  // 현재 단계가 완료되었는지 확인
  const isStepComplete = (): boolean => {
    const currentStepData = steps[currentStep];
    if (!currentStepData) return false;

    const field = currentStepData.field;
    if (!field) return false;

    const value = formData[field];
    
    // 각 단계별 완료 조건
    switch (currentStepData.type) {
      case 'keywords':
        return Array.isArray(formData.idealKeywords) && formData.idealKeywords.length > 0;
      case 'terms':
        return formData.privacyAgree && formData.serviceAgree;
      case 'select':
        return value !== undefined && value !== null && value !== '';
      case 'location':
        // 이상형 모드인지 확인
        if (currentStepData.isIdealMode) {
          return formData.ideal_location_detail !== undefined && formData.ideal_location_detail !== null && formData.ideal_location_detail !== '';
        }
        return formData.locationDetail !== undefined && formData.locationDetail !== null && formData.locationDetail !== '';
      case 'job':
        // 이상형 모드인지 확인
        if (currentStepData.isIdealMode) {
          // 이상형 직업: ideal_job_value와 ideal_job_detail 확인
          return formData.ideal_job_value !== undefined && formData.ideal_job_value !== null && formData.ideal_job_value !== '' &&
                 formData.ideal_job_detail !== undefined && formData.ideal_job_detail !== null && formData.ideal_job_detail !== '';
        }
        // 일반 직업: job과 jobDetail 확인
        // (하위 직업이 없는 경우 JobStep에서 메인 직업명을 jobDetail에 자동 저장)
        return formData.job !== undefined && formData.job !== null && formData.job !== '' &&
               formData.jobDetail !== undefined && formData.jobDetail !== null && formData.jobDetail !== '';
      default:
        return value !== undefined && value !== null && value !== '';
    }
  };

  const nextStep = async () => {
    try {
      setError(null); // 에러 초기화
      setIsSubmitting(true);
      
      const currentStepData = steps[currentStep];
      
      // 약관 동의 단계에서는 즉시 회원가입 완료 후 문제 풀이 화면으로 이동
      if (currentStepData?.type === 'terms') {
        console.log('📋 약관 동의 완료 - 회원가입 처리 시작');
        
        try {
          // 회원가입 정보 준비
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
              height: formData.height || '', 
              weight: formData.weight || '', 
              financial_status: "안정적", 
              religion: formData.religion,
              drinking: formData.drinking,
              smoking: formData.smoking,
              marital_status: formData.maritalStatus,
              id_photo_url: "", 
              profile_photo_url: "", 
              photo_match_result: "미확인", 
              children: formData.has_children,
              education: formData.education,
              income: formData.income,
              location: locationCodes[formData.location] || formData.location, 
              job: formData.job,
              hobby: formData.hobby
            },
            user_ideal_preferences: convertIdealPreferencesToServerFormat(formData)
          };
          
          console.log('📤 회원가입 API 호출:', signupData);
          
          // 실제 회원가입 API 호출
          const result = await signup(signupData);
          
          console.log('✅ 회원가입 성공!', result);
          
          // 회원가입 완료 후 즉시 자동 로그인 처리
          try {
            console.log('🔐 자동 로그인 시도:', { id: formData.user_id, password: '***' });
            const loginResult = await login({
              id: formData.user_id,
              password: formData.password
            });
            
            if (loginResult.success) {
              console.log('✅ 자동 로그인 성공!', loginResult);
              
              // 로그인 후 토큰 상태 확인
              if (typeof window !== 'undefined') {
                const tokenManager = window.__tokenManager;
                if (tokenManager) {
                  const accessToken = tokenManager.getAccessToken();
                  const userCode = tokenManager.getUserCode();
                  const refreshToken = tokenManager.getRefreshToken();
                  
                  console.log('🔍 로그인 후 토큰 상태:', {
                    hasAccessToken: !!accessToken,
                    hasRefreshToken: !!refreshToken,
                    hasUserCode: !!userCode,
                    tokenPreview: accessToken ? `${accessToken.substring(0, 10)}...` : 'None'
                  });
                  
                  if (!accessToken) {
                    throw new Error('로그인은 성공했지만 토큰을 받지 못했습니다.');
                  }
                } else {
                  console.log('⚠️ TokenManager를 찾을 수 없습니다.');
                  throw new Error('토큰 관리자를 찾을 수 없습니다.');
                }
              }
            } else {
              console.log('⚠️ 자동 로그인 실패:', loginResult.error);
              throw new Error(`로그인 실패: ${loginResult.error || '알 수 없는 오류'}`);
            }
          } catch (loginError) {
            console.error('❌ 자동 로그인 오류:', loginError);
            // 자동 로그인 실패 시 에러 표시하고 진행 중단
            throw new Error(loginError instanceof Error ? loginError.message : '자동 로그인에 실패했습니다. 수동으로 로그인해주세요.');
          }
          
          // 매칭 테스트 화면으로 이동
          try {
            console.log('🔄 매칭 테스트 화면으로 이동');
            await router.push('/signup/matchingtest');
            console.log('✅ 페이지 이동 완료');
          } catch (routerError) {
            console.error('❌ 페이지 이동 오류:', routerError);
            throw new Error('페이지 이동 중 오류가 발생했습니다.');
          }
          
        } catch (signupError) {
          console.error('❌ 회원가입 처리 오류:', signupError);
          const errorMessage = signupError instanceof Error ? signupError.message : '회원가입 처리 중 오류가 발생했습니다.';
          setError(errorMessage);
          return;
        }
      } else {
        // 일반 단계들은 기존 로직 유지
        if (currentStep < steps.length - 1) {
          setCurrentStep(currentStep + 1);
        } else {
          // 마지막 단계에서는 회원가입 완료 처리 (이 부분은 더 이상 사용되지 않음)
          console.log('⚠️ 예상되지 않은 회원가입 완료 시도');
        }
      }
    } catch (error) {
      console.error('❌ nextStep 함수 실행 중 전체 오류:', error);
      setError(error instanceof Error ? error.message : '처리 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const prevStep = () => {
    try {
      setError(null); // 에러 초기화
      if (currentStep > 0) {
        setCurrentStep(currentStep - 1);
      }
    } catch (error) {
      console.error('❌ prevStep 함수 실행 중 오류:', error);
      setError('이전 단계로 이동 중 오류가 발생했습니다.');
    }
  };

  // 이상형 정보를 서버 형태로 변환하는 함수
  const convertIdealPreferencesToServerFormat = (formData: FormData): IdealPreferences => {
    const preferences: IdealPreference[] = [];
    
    // 선택된 이상형 키워드들을 기반으로 preferences 배열 생성
    const selectedKeywords = formData.idealKeywords || [];
    console.log('🔍 선택된 이상형 키워드:', selectedKeywords);
    console.log('🔍 전체 formData:', formData);
    
    // 각 옵션 데이터에서 매핑 테이블 생성
    const createMappingFromOptions = (options: Array<{ display: string; value: string }>) => {
      const nameToCode: Record<string, string> = {};
      const codeToName: Record<string, string> = {};
      options.forEach(option => {
        nameToCode[option.display] = option.value;
        codeToName[option.value] = option.display;
      });
      return { nameToCode, codeToName };
    };
    
    selectedKeywords.forEach((keyword: string, index: number) => {
      const priorityOrder = index + 1;
      let fieldCode = '';
      let desiredCode = '';
      let desiredValue = '';
      
      console.log(`🔍 처리 중인 키워드 ${index + 1}: ${keyword}`);
      
      // 키워드에 따른 field_code 매핑
      switch (keyword) {
        case 'age':
          fieldCode = 'AGE';
          desiredCode = formData.ideal_age_value || '';
          desiredValue = formData.ideal_age_value || '';
          console.log(`🔍 나이 - formData.ideal_age_value: ${formData.ideal_age_value}`);
          break;
        case 'location':
          fieldCode = 'location_types';
          const locationValue = formData.ideal_location_value || '';
          
          // locationOptions에서 동적으로 매핑 테이블 생성
          const locationOptionsArray = Object.keys(locationOptions).map(key => ({
            display: key,
            value: locationCodes[key] || key
          }));
          const locationMapping = createMappingFromOptions(locationOptionsArray);
          
          // 저장된 값이 코드인지 이름인지 판단
          if (locationMapping.codeToName[locationValue]) {
            desiredCode = locationValue;
            desiredValue = locationMapping.codeToName[locationValue];
          } else if (locationMapping.nameToCode[locationValue]) {
            desiredCode = locationMapping.nameToCode[locationValue];
            desiredValue = locationValue;
          } else {
            desiredCode = locationValue;
            desiredValue = locationValue;
          }
          console.log(`🔍 지역 - 원본값: ${locationValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'education':
          fieldCode = 'education_levels';
          const educationValue = formData.ideal_education_value || '';
          const educationMapping = createMappingFromOptions(educationOptions);
          
          if (educationMapping.codeToName[educationValue]) {
            desiredCode = educationValue;
            desiredValue = educationMapping.codeToName[educationValue];
          } else if (educationMapping.nameToCode[educationValue]) {
            desiredCode = educationMapping.nameToCode[educationValue];
            desiredValue = educationValue;
          } else {
            desiredCode = educationValue;
            desiredValue = educationValue;
          }
          console.log(`🔍 학력 - 원본값: ${educationValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'income':
          fieldCode = 'income_levels';
          const incomeValue = formData.ideal_income_value || '';
          const incomeMapping = createMappingFromOptions(incomeOptions);
          
          if (incomeMapping.codeToName[incomeValue]) {
            desiredCode = incomeValue;
            desiredValue = incomeMapping.codeToName[incomeValue];
          } else if (incomeMapping.nameToCode[incomeValue]) {
            desiredCode = incomeMapping.nameToCode[incomeValue];
            desiredValue = incomeValue;
          } else {
            desiredCode = incomeValue;
            desiredValue = incomeValue;
          }
          console.log(`🔍 소득 - 원본값: ${incomeValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'maritalStatus':
          fieldCode = 'marital_status_types';
          const maritalValue = formData.ideal_maritalStatus_value || '';
          const maritalMapping = createMappingFromOptions(maritalStatusData);
          
          if (maritalMapping.codeToName[maritalValue]) {
            desiredCode = maritalValue;
            desiredValue = maritalMapping.codeToName[maritalValue];
          } else if (maritalMapping.nameToCode[maritalValue]) {
            desiredCode = maritalMapping.nameToCode[maritalValue];
            desiredValue = maritalValue;
          } else {
            desiredCode = maritalValue;
            desiredValue = maritalValue;
          }
          console.log(`🔍 결혼 - 원본값: ${maritalValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'has_children':
          fieldCode = 'children_status_types';
          const childrenValue = formData.ideal_has_children_value || '';
          const childrenMapping = createMappingFromOptions(childrenStatusData);
          
          if (childrenMapping.codeToName[childrenValue]) {
            desiredCode = childrenValue;
            desiredValue = childrenMapping.codeToName[childrenValue];
          } else if (childrenMapping.nameToCode[childrenValue]) {
            desiredCode = childrenMapping.nameToCode[childrenValue];
            desiredValue = childrenValue;
          } else {
            desiredCode = childrenValue;
            desiredValue = childrenValue;
          }
          console.log(`🔍 자녀 - 원본값: ${childrenValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'religion':
          fieldCode = 'religion_types';
          const religionValue = formData.ideal_religion_value || '';
          const religionMapping = createMappingFromOptions(religionData);
          
          if (religionMapping.codeToName[religionValue]) {
            desiredCode = religionValue;
            desiredValue = religionMapping.codeToName[religionValue];
          } else if (religionMapping.nameToCode[religionValue]) {
            desiredCode = religionMapping.nameToCode[religionValue];
            desiredValue = religionValue;
          } else {
            desiredCode = religionValue;
            desiredValue = religionValue;
          }
          console.log(`🔍 종교 - 원본값: ${religionValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'smoking':
          fieldCode = 'smoking_types';
          const smokingValue = formData.ideal_smoking_value || '';
          const smokingMapping = createMappingFromOptions(smokingData);
          
          if (smokingMapping.codeToName[smokingValue]) {
            desiredCode = smokingValue;
            desiredValue = smokingMapping.codeToName[smokingValue];
          } else if (smokingMapping.nameToCode[smokingValue]) {
            desiredCode = smokingMapping.nameToCode[smokingValue];
            desiredValue = smokingValue;
          } else {
            desiredCode = smokingValue;
            desiredValue = smokingValue;
          }
          console.log(`🔍 흡연 - 원본값: ${smokingValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'drinking':
          fieldCode = 'drinking_types';
          const drinkingValue = formData.ideal_drinking_value || '';
          const drinkingMapping = createMappingFromOptions(drinkingData);
          
          if (drinkingMapping.codeToName[drinkingValue]) {
            desiredCode = drinkingValue;
            desiredValue = drinkingMapping.codeToName[drinkingValue];
          } else if (drinkingMapping.nameToCode[drinkingValue]) {
            desiredCode = drinkingMapping.nameToCode[drinkingValue];
            desiredValue = drinkingValue;
          } else {
            desiredCode = drinkingValue;
            desiredValue = drinkingValue;
          }
          console.log(`🔍 음주 - 원본값: ${drinkingValue}, 코드: ${desiredCode}, 이름: ${desiredValue}`);
          break;
        case 'job':
          fieldCode = 'job_categories';
          const jobValue = formData.ideal_job_value || '';
          
          // jobCodes에서 동적으로 매핑 테이블 생성
          const jobOptionsArray = Object.keys(jobCodes).map(key => ({
            display: key,
            value: jobCodes[key]
          }));
          const jobMapping = createMappingFromOptions(jobOptionsArray);
          
          // 저장된 값이 코드인지 이름인지 판단
          if (jobMapping.codeToName[jobValue]) {
            desiredCode = jobValue;
            desiredValue = jobMapping.codeToName[jobValue];
          } else if (jobMapping.nameToCode[jobValue]) {
            desiredCode = jobMapping.nameToCode[jobValue];
            desiredValue = jobValue;
          } else {
            desiredCode = jobValue;
            desiredValue = jobValue;
          }
          
          // job_detail이 있는 경우 desired_value로 사용
          if (formData.ideal_job_detail && formData.ideal_job_detail.trim()) {
            desiredValue = formData.ideal_job_detail;
          }
          
          console.log(`🔍 직업 - 원본값: ${jobValue}, 코드: ${desiredCode}, 이름: ${desiredValue}, 세부직업: ${formData.ideal_job_detail}`);
          break;
        case 'height':
          fieldCode = 'height_ranges';
          desiredCode = formData.ideal_height_value || '';
          desiredValue = formData.ideal_height_value || '';
          console.log(`🔍 키 - formData.ideal_height_value: ${formData.ideal_height_value}`);
          break;
        case 'weight':
          fieldCode = 'weight_ranges';
          desiredCode = formData.ideal_weight_value || '';
          desiredValue = formData.ideal_weight_value || '';
          console.log(`🔍 몸무게 - formData.ideal_weight_value: ${formData.ideal_weight_value}`);
          break;
        default:
          console.warn(`⚠️ 알 수 없는 이상형 키워드: ${keyword}`);
          return;
      }
      
      console.log(`🔍 매핑 결과 - fieldCode: ${fieldCode}, desiredCode: ${desiredCode}, desiredValue: ${desiredValue}`);
      
      // 값이 있는 경우에만 preferences에 추가
      // 키워드가 선택되었다면 값이 없어도 기본값으로 추가 (빈 문자열이라도)
      if (fieldCode) {
        preferences.push({
          priority_order: priorityOrder,
          field_code: fieldCode,
          desired_code: desiredCode,
          desired_value: desiredValue
        });
        console.log(`✅ preferences에 추가됨 - priority_order: ${priorityOrder}`);
      }
    });
    
    console.log('🔍 최종 변환된 이상형 preferences:', preferences);
    
    return {
      preferences: preferences
    };
  };

  return {
    currentStep,
    showPassword,
    showConfirmPassword,
    isSubmitting,
    error,
    setShowPassword,
    setShowConfirmPassword,
    nextStep,
    prevStep,
    isStepComplete
  };
};