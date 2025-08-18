// src/app/signup/hooks/useSignupFlow.ts - 회원가입 플로우 관리
import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { signup } from '../services/signupApi';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { useEducationOptions } from './useEducationOptions';
import { useIncomeOptions } from './useIncomeOptions';
import { useLocationOptions } from './useLocationOptions';
import { useMaritalStatusOptions } from './useMaritalStatusOptions';
import { useChildrenStatusOptions } from './useChildrenStatusOptions';
import { useReligionOptions } from './useReligionOptions';
import { useSmokingOptions } from './useSmokingOptions';
import { useDrinkingOptions } from './useDrinkingOptions';
import { useJobOptions } from './useJobOptions';
import { useHeightWeightData } from './useHeightWeightData';
import { getDeviceInfo } from '../../../utils/deviceInfo';

interface StepConfig {
  id: string;
  question: string;
  type: string;
  icon: string;
  field?: string | number;
  placeholder?: string;
  options?: Array<{ display: string; value: string }>;
  primaryOptions?: Array<{ display: string; value: string }>;
  provinces?: string[];
  subtitle?: string;
  hasVerification?: boolean;
  isIdealMode?: boolean;
  [key: string]: unknown;
}

interface FormData {
  [key: string]: any;
  idealKeywords?: string[];
  idealKeywordsCompleted?: boolean;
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
  // 약관동의 관련 필드
  serviceAgree?: boolean;
  privacyAgree?: boolean;
  marketingAgree?: boolean;
}

// 이상형 정보 타입 정의
interface IdealPreference {
  priority_order: number;
  field_code: string;
  desired_code: string;
  desired_value: string;
}

interface IdealPreferences {
  preferences: IdealPreference[];
}

export const useSignupFlow = (steps: StepConfig[], formData: FormData, navigation?: any) => {
  const { login } = useAuth();
  const { educationOptions } = useEducationOptions();
  const { incomeOptions } = useIncomeOptions();
  const { primaryLocations } = useLocationOptions();
  const { maritalStatusData } = useMaritalStatusOptions();
  const { childrenStatusData } = useChildrenStatusOptions();
  const { religionData } = useReligionOptions();
  const { smokingData } = useSmokingOptions();
  const { drinkingData } = useDrinkingOptions();
  const { primaryJobs } = useJobOptions();
  const { heightOptions, weightOptions } = useHeightWeightData();

  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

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

  // 현재 스텝이 완료되었는지 확인
  const isStepComplete = useCallback(() => {
    if (!steps[currentStep]) return false;
    
    const currentStepData = steps[currentStep];
    if (!currentStepData.field) return false;
    
    const fieldName = String(currentStepData.field);
    const value = formData[fieldName];

    // 이상형 단계에서 디버깅
    if (currentStepData.isIdealMode) {
      console.log(`🔍 이상형 단계 완료 체크 [${fieldName}]:`, {
        type: currentStepData.type,
        fieldValue: value,
        isComplete: value !== undefined && value !== null && value !== ''
      });
    }

    // 각 단계별 완료 조건
    switch (currentStepData.type) {
      case 'keywords':
        return Array.isArray(formData.idealKeywords) && formData.idealKeywords.length > 0;
      case 'text':
      case 'tel':
      case 'password':
        return value && value.trim().length > 0;
      case 'select':
        // select 타입은 빈 문자열이 아니거나 undefined/null이 아니면 유효
        return value !== undefined && value !== null && value !== '';
      case 'location':
        // 이상형 모드인지 확인
        if (currentStepData.isIdealMode) {
          // 이상형 지역: ideal_location_value와 ideal_location_detail 둘 다 확인
          return formData.ideal_location_value !== undefined && formData.ideal_location_value !== null && formData.ideal_location_value !== '' &&
                 formData.ideal_location_detail !== undefined && formData.ideal_location_detail !== null && formData.ideal_location_detail !== '';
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
        return formData.job !== undefined && formData.job !== null && formData.job !== '' &&
               formData.jobDetail !== undefined && formData.jobDetail !== null && formData.jobDetail !== '';
      case 'terms':
        // 약관동의: 필수 약관(서비스 이용약관, 개인정보 수집) 모두 동의
        return formData.serviceAgree === true && formData.privacyAgree === true;
      case 'photo':
        // 프로필 사진: 선택사항이므로 항상 완료로 처리
        return true;
      case 'height':
      case 'weight':
        // 임시로 true 반환 (추후 구현)
        return true;
      default:
        return value && value.toString().trim().length > 0;
    }
  }, [currentStep, steps, formData]);

  // 이상형 정보를 서버 형식으로 변환 (실제 API 형식에 맞춤)
  const convertIdealPreferencesToServerFormat = useCallback((formData: FormData): IdealPreferences => {
    const preferences: IdealPreference[] = [];
    let priorityOrder = 1;

    // 선택된 키워드들을 순회하여 preferences 생성
    const idealKeywords = (formData.idealKeywords as string[]) || [];
    
    console.log('🎯 이상형 키워드 변환 시작:', idealKeywords);
    
    idealKeywords.forEach((keywordId) => {
      // 키워드 ID를 실제 API field_code로 매핑 (실제 서버 형식에 맞춤)
      const fieldCodeMapping: Record<string, string> = {
        heightranges: 'height_ranges',
        weightranges: 'weight_ranges', 
        locationtypes: 'location_types',
        childrenstatustypes: 'children_status_types',
        incomelevels: 'income_levels',
        maritalstatustypes: 'marital_status_types',
        religiontypes: 'religion_types',
        educationlevels: 'education_levels',
        jobcategories: 'job_categories',
        smokingtypes: 'smoking_types',
        drinkingtypes: 'drinking_types',
      };

      const fieldCode = fieldCodeMapping[keywordId];
      if (!fieldCode) {
        console.warn(`⚠️ 알 수 없는 키워드 ID: ${keywordId}`);
        return;
      }

      // 해당 키워드의 선택된 값 가져오기
      const idealFieldName = `ideal_${keywordId}_value`;
      const desiredCode = formData[idealFieldName] as string || '';
      
      if (!desiredCode) {
        console.warn(`⚠️ ${keywordId}에 대한 선택값이 없음`);
        return;
      }

      // desired_value는 마스터데이터에서 display_name 찾기
      let desiredValue = '';
      
      // 각 키워드별로 해당하는 마스터 데이터에서 display_name 찾기
      const optionsMapping: Record<string, any[]> = {
        heightranges: heightOptions,
        weightranges: weightOptions,
        childrenstatustypes: childrenStatusData,
        incomelevels: incomeOptions,
        maritalstatustypes: maritalStatusData,
        religiontypes: religionData,
        educationlevels: educationOptions,
        smokingtypes: smokingData,
        drinkingtypes: drinkingData,
      };

      if (keywordId === 'locationtypes') {
        // 지역의 경우 ideal_location_detail 사용
        desiredValue = formData.ideal_location_detail as string || desiredCode;
      } else if (keywordId === 'jobcategories') {
        // 직업의 경우 ideal_job_detail 사용
        desiredValue = formData.ideal_job_detail as string || desiredCode;
      } else {
        // 다른 옵션들은 마스터 데이터에서 찾기
        const options = optionsMapping[keywordId] || [];
        const selectedOption = options.find((opt: any) => {
          const optionCode = opt.code || opt.height_code || opt.weight_code || 
                           opt.status_code || opt.children_code || opt.religion_code || 
                           opt.education_code || opt.income_code || opt.smoking_code || 
                           opt.drinking_code || opt.value;
          return optionCode === desiredCode;
        });
        
        desiredValue = selectedOption ? 
          (selectedOption.display_name || selectedOption.name || selectedOption.display || selectedOption.label) : 
          desiredCode;
      }

      console.log(`🎯 이상형 정보 추가: ${fieldCode} = ${desiredCode} (${desiredValue})`);
      
      preferences.push({
        priority_order: priorityOrder++,
        field_code: fieldCode,
        desired_code: desiredCode,
        desired_value: desiredValue
      });
    });

    console.log('🎯 최종 변환된 이상형 정보:', preferences);
    return { preferences };
  }, [heightOptions, weightOptions, childrenStatusData, incomeOptions, maritalStatusData, religionData, educationOptions, smokingData, drinkingData]);

  // 다음 스텝으로 이동
  const nextStep = useCallback(async () => {
    setError('');

    // 현재 단계 상세 정보 로그
    const currentStepData = steps[currentStep];
    console.log('🔍 ========== 단계 이동 상세 로그 ==========');
    console.log('🔍 현재 단계 정보:', {
      currentStep,
      totalSteps: steps.length,
      stepId: currentStepData?.id,
      stepType: currentStepData?.type,
      stepQuestion: currentStepData?.question,
      isIdealMode: currentStepData?.isIdealMode
    });
    
    // 현재 단계의 필드값 로그
    if (currentStepData?.field) {
      const fieldName = String(currentStepData.field);
      const fieldValue = formData[fieldName];
      console.log(`🔍 현재 필드 [${fieldName}] 값:`, fieldValue);
    }
    
    // 중요 개인정보 필드들 현재 상태 로그
    console.log('🔍 현재 formData 주요 필드들:', {
      user_id: formData.user_id,
      name: formData.name,
      nickname: formData.nickname,
      phone_number: formData.phone_number,
      gender: formData.gender,
      birthdate: formData.birthdate,
      height: formData.height,
      weight: formData.weight,
      location: formData.location,
      locationDetail: formData.locationDetail,
      job: formData.job,
      jobDetail: formData.jobDetail,
      education: formData.education,
      income: formData.income,
      maritalStatus: formData.maritalStatus,
      has_children: formData.has_children,
      religion: formData.religion,
      smoking: formData.smoking,
      drinking: formData.drinking,
      hobby: formData.hobby,
      idealKeywords: formData.idealKeywords,
      idealKeywordsCompleted: formData.idealKeywordsCompleted,
      serviceAgree: formData.serviceAgree,
      privacyAgree: formData.privacyAgree,
      marketingAgree: formData.marketingAgree
    });
    console.log('🔍 ========================================');

    // 현재 단계가 키워드 선택 단계인 경우 무조건 다음 단계로 이동 (회원가입 X)
    if (currentStepData && currentStepData.type === 'keywords') {
      console.log('🎯 키워드 단계 완료 - 이상형 세부선택 단계로 진입');
      
      // 키워드 선택 완료 상태 설정 (임시로 직접 설정)
      if (!formData.idealKeywordsCompleted) {
        // formData를 직접 수정하는 대신 상태를 설정해야 함
        // 여기서는 임시로 직접 설정 (실제로는 onInputChange를 호출해야 함)
        (formData as any).idealKeywordsCompleted = true;
        console.log('🔍 idealKeywordsCompleted 자동 설정됨');
      }
      
      const nextStepIndex = currentStep + 1;
      setCurrentStep(nextStepIndex);
      
      // 다음 단계 정보도 로그
      const nextStepData = steps[nextStep];
      console.log('🔍 다음 단계 정보:', {
        nextStep,
        stepId: nextStepData?.id,
        stepType: nextStepData?.type,
        stepQuestion: nextStepData?.question,
        isIdealMode: nextStepData?.isIdealMode
      });
      return;
    }

    // select 타입의 경우 간단한 값 존재 여부만 체크 (상태 업데이트 지연 방지)
    if (currentStepData && currentStepData.type === 'select') {
      const value = formData[currentStepData.field];
      if (!value || value === '') {
        setError('필수 정보를 입력해주세요');
        return;
      }
    } else {
      // 일반 타입들은 기존 로직 사용
      if (!isStepComplete()) {
        setError('필수 정보를 입력해주세요');
        return;
      }
    }

    setError('');

    // 마지막 스텝인 경우 회원가입 처리
    if (currentStep === steps.length - 1) {
      setIsSubmitting(true);
      
      try {
        console.log('📋 회원가입 처리 시작');
        
        // 회원가입 정보 준비 (실제 서버 API 형식에 맞춤)
        const signupData = {
          users: {
            user_id: formData.user_id,
            password: formData.password,
            name: formData.name,
            nickname: formData.nickname,
            phone_number: formData.phone_number,
            gender: formData.gender,
            birthdate: convertBirthDateToISO(formData.birthdate)
          },
          user_profiles: {
            height: formData.height || '', // 마스터 데이터 코드 (예: "H04")
            weight: formData.weight || '', // 마스터 데이터 코드 (예: "W03")
            financial_status: "안정적", 
            religion: formData.religion || '', // 마스터 데이터 코드 (예: "BUDDHISM")
            drinking: formData.drinking || '', // 마스터 데이터 코드 (예: "REGULAR")
            smoking: formData.smoking || '', // 마스터 데이터 코드 (예: "NON_SMOKER")
            marital_status: formData.maritalStatus || '', // 마스터 데이터 코드 (예: "SINGLE")
            id_photo_url: "https://example.com/id.jpg", // TODO: 실제 사진 업로드 구현 필요
            profile_photo_url: "", // 프로필 사진은 별도 단계에서 업로드
            photo_match_result: "미확인", 
            children: formData.has_children || '', // 마스터 데이터 코드 (예: "NO_CHILDREN")
            education: formData.education || '', // 마스터 데이터 코드 (예: "08")
            income: formData.income || '', // 마스터 데이터 코드 (예: "05")
            location: formData.locationDetail || formData.location || '', // 최종 선택된 지역 코드 (예: "11680")
            job: formData.jobDetail || formData.job || '', // 최종 선택된 직업 코드 (예: "03")
            hobby: formData.hobby || ''
          },
          user_ideal_preferences: convertIdealPreferencesToServerFormat(formData)
        };
        
        console.log('📤 ========== 회원가입 API 호출 상세 로그 ==========');
        console.log('📤 전체 formData:', JSON.stringify(formData, null, 2));
        console.log('📤 users 섹션:', JSON.stringify(signupData.users, null, 2));
        console.log('📤 user_profiles 섹션:', JSON.stringify(signupData.user_profiles, null, 2));
        console.log('📤 user_ideal_preferences 섹션:', JSON.stringify(signupData.user_ideal_preferences, null, 2));
        console.log('📤 최종 signupData:', JSON.stringify(signupData, null, 2));
        console.log('📤 =================================================');
        
        // 실제 회원가입 API 호출
        const response = await signup(signupData);
        
        if (response.success) {
          console.log('✅ 회원가입 성공!', response);
          
          // 회원가입 성공 후 자동 로그인
          console.log('🔐 자동 로그인 시작...');
          
          try {
            // 실제 디바이스 정보 가져오기
            const deviceInfo = await getDeviceInfo();
            console.log('📱 디바이스 정보:', deviceInfo);
            
            const loginResult = await login({
              id: formData.user_id,
              password: formData.password,
              device_info: deviceInfo
            });
            
            if (loginResult.success) {
              console.log('✅ 자동 로그인 성공!', loginResult);
              
              // 사용자가 자동 로그인을 인지하지 못하게 바로 매칭테스트로 이동
              console.log('🎯 매칭테스트 화면으로 자동 이동');
              
              // navigation 객체 안전성 체크 및 지연 네비게이션
              if (navigation && navigation.navigate) {
                setTimeout(() => {
                  if (navigation && navigation.navigate) {
                    navigation.navigate('MatchingTest');
                  } else {
                    console.warn('⚠️ 네비게이션 객체가 유효하지 않습니다');
                  }
                }, 100); // 100ms 지연
              } else {
                console.warn('⚠️ 네비게이션 객체를 사용할 수 없습니다');
              }
            } else {
              console.warn('⚠️ 자동 로그인 실패:', loginResult.error);
              
              Alert.alert(
                '회원가입 완료',
                '회원가입은 성공했지만 자동 로그인에 실패했습니다. 로그인 화면에서 다시 로그인해주세요.',
                [
                  {
                    text: '로그인 화면으로',
                    onPress: () => {
                      if (navigation && navigation.navigate) {
                        navigation.navigate('Login');
                      } else {
                        console.warn('⚠️ 네비게이션 객체를 사용할 수 없습니다');
                      }
                    }
                  }
                ]
              );
            }
          } catch (loginError) {
            console.error('❌ 자동 로그인 오류:', loginError);
            
            Alert.alert(
              '회원가입 완료',
              '회원가입은 성공했지만 자동 로그인 중 오류가 발생했습니다. 로그인 화면에서 다시 로그인해주세요.',
              [
                {
                  text: '로그인 화면으로',
                  onPress: () => {
                    if (navigation && navigation.navigate) {
                      navigation.navigate('Login');
                    } else {
                      console.warn('⚠️ 네비게이션 객체를 사용할 수 없습니다');
                    }
                  }
                }
              ]
            );
          }
        } else {
          setError(response.message || '회원가입에 실패했습니다');
        }
      } catch (err: any) {
        console.error('❌ 회원가입 오류:', err);
        setError(err.message || '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // 다음 스텝으로 이동
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  }, [currentStep, steps, isStepComplete, navigation, formData, educationOptions, incomeOptions, primaryLocations, maritalStatusData, childrenStatusData, religionData, smokingData, drinkingData, primaryJobs, convertIdealPreferencesToServerFormat, login]);

  // 이전 스텝으로 이동
  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setError('');
    }
  }, [currentStep]);

  // SelectStep 전용 nextStep (검증 우회)
  const nextStepForSelect = useCallback(() => {
    setError('');
    
    // 마지막 스텝인 경우 회원가입 처리는 일반 nextStep에서 처리
    if (currentStep === steps.length - 1) {
      // 마지막 스텝이면 일반 nextStep 호출
      nextStep();
      return;
    }
    
    // 다음 스텝으로 바로 이동 (검증 없음)
    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  }, [currentStep, steps.length, nextStep]);

  // 특정 스텝으로 이동
  const goToStep = useCallback((stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < steps.length) {
      setCurrentStep(stepIndex);
      setError('');
    }
  }, [steps.length]);

  // 유효성 검사 (비동기 처리 추가)
  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    const currentStepData = steps[currentStep];
    if (!currentStepData) return false;

    const value = formData[currentStepData.field];

    // 기본 필수 입력 검사
    if (!value || (typeof value === 'string' && value.trim().length === 0)) {
      setError('필수 정보를 입력해주세요');
      return false;
    }

    // 특별한 유효성 검사
    switch (currentStepData.field) {
      case 'user_id':
        if (value.length < 6) {
          setError('아이디는 6자 이상 입력해주세요');
          return false;
        }
        if (!/^[a-zA-Z0-9]+$/.test(value)) {
          setError('아이디는 영문과 숫자만 사용 가능합니다');
          return false;
        }
        break;

      case 'password':
        if (value.length < 8) {
          setError('비밀번호는 8자 이상 입력해주세요');
          return false;
        }
        break;

      case 'confirmPassword':
        if (value !== formData.password) {
          setError('비밀번호가 일치하지 않습니다');
          return false;
        }
        break;

      case 'phone_number':
        const phoneRegex = /^010\d{8}$/;
        if (!phoneRegex.test(value)) {
          setError('올바른 휴대폰 번호 형식이 아닙니다');
          return false;
        }
        break;

      case 'birthdate':
        if (value.length !== 6 || !/^\d{6}$/.test(value)) {
          setError('생년월일 6자리 숫자를 입력해주세요');
          return false;
        }
        break;
    }

    setError('');
    return true;
  }, [currentStep, steps, formData]);

  // 회원가입 데이터 준비 (실제 서버 API 형식에 맞춤)
  const prepareSignupData = useCallback(() => {
    return {
      users: {
        user_id: formData.user_id,
        password: formData.password,
        name: formData.name,
        nickname: formData.nickname,
        phone_number: formData.phone_number,
        gender: formData.gender,
        birthdate: convertBirthDateToISO(formData.birthdate)
      },
      user_profiles: {
        height: formData.height || '', // 마스터 데이터 코드 (예: "H04")
        weight: formData.weight || '', // 마스터 데이터 코드 (예: "W03")
        financial_status: "안정적", 
        religion: formData.religion || '', // 마스터 데이터 코드 (예: "BUDDHISM")
        drinking: formData.drinking || '', // 마스터 데이터 코드 (예: "REGULAR")
        smoking: formData.smoking || '', // 마스터 데이터 코드 (예: "NON_SMOKER")
        marital_status: formData.maritalStatus || '', // 마스터 데이터 코드 (예: "SINGLE")
        id_photo_url: "https://example.com/id.jpg", // TODO: 실제 사진 업로드 구현 필요
        profile_photo_url: "", // 프로필 사진은 별도 단계에서 업로드
        photo_match_result: "미확인", 
        children: formData.has_children || '', // 마스터 데이터 코드 (예: "NO_CHILDREN")
        education: formData.education || '', // 마스터 데이터 코드 (예: "08")
        income: formData.income || '', // 마스터 데이터 코드 (예: "05")
        location: formData.locationDetail || formData.location || '', // 최종 선택된 지역 코드 (예: "11680")
        job: formData.jobDetail || formData.job || '', // 최종 선택된 직업 코드 (예: "03")
        hobby: formData.hobby || ''
      },
      user_ideal_preferences: convertIdealPreferencesToServerFormat(formData)
    };
  }, [formData, convertIdealPreferencesToServerFormat]);

  return {
    currentStep,
    showPassword,
    showConfirmPassword,
    isSubmitting,
    error,
    setShowPassword,
    setShowConfirmPassword,
    nextStep,
    nextStepForSelect,
    prevStep,
    goToStep,
    isStepComplete,
    validateCurrentStep,
    prepareSignupData,
    setError
  };
}; 