// src/app/signup/hooks/useFormData.ts - 수정된 버전
'use client'
import { useState, useCallback } from 'react';

// 유효성 검사 규칙 정의
const validationRules = {
  name: {
    minLength: 2,
    maxLength: 10,
    pattern: /^[가-힣a-zA-Z\s]+$/, // 한글, 영문, 공백만 허용
    required: true
  },
  user_id: {
    minLength: 6,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9]+$/, // 영문, 숫자만 허용
    required: true
  },
  password: {
    minLength: 8,
    maxLength: 20,
    pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/, // 영문, 숫자, 특수문자 포함
    required: true
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    required: true
  },
  phone_number: {
    pattern: /^010\d{4}\d{4}$/,
    required: true
  },
  birthdate: {
    pattern: /^\d{6}$/, // YYMMDD 형식 (주민번호 앞 6자리)
    required: true,
    customValidation: 'birthDate' // 생년월일 커스텀 검증
  },
  height: {
    min: 140,
    max: 220,
    required: true
  },
  weight: {
    min: 30,
    max: 200,
    required: true
  }
} as const;

// 에러 메시지 정의
const errorMessages = {
  name: {
    required: '이름을 입력해주세요.',
    minLength: '이름은 최소 2글자 이상 입력해주세요.',
    maxLength: '이름은 최대 10글자까지 입력 가능합니다.',
    pattern: '이름은 한글 또는 영문만 입력 가능합니다.'
  },
  user_id: {
    required: '아이디를 입력해주세요.',
    minLength: '아이디는 최소 6글자 이상 입력해주세요.',
    maxLength: '아이디는 최대 20글자까지 입력 가능합니다.',
    pattern: '아이디는 영문과 숫자만 사용 가능합니다.'
  },
  password: {
    required: '비밀번호를 입력해주세요.',
    minLength: '비밀번호는 최소 8글자 이상 입력해주세요.',
    pattern: '비밀번호는 영문, 숫자, 특수문자를 포함해야 합니다.'
  },
  confirmPassword: {
    required: '비밀번호 확인을 입력해주세요.',
    mismatch: '비밀번호가 일치하지 않습니다.'
  },
  email: {
    required: '이메일을 입력해주세요.',
    pattern: '올바른 이메일 형식을 입력해주세요.'
  },
  phone_number: {
    required: '휴대폰 번호를 입력해주세요.',
    pattern: '01000000000 형식으로 입력해주세요.'
  },
  birthdate: {
    required: '생년월일을 입력해주세요.',
    pattern: '주민번호 앞 6자리를 입력해주세요. (예: 781015)',
    invalidDate: '올바른 생년월일을 입력해주세요.',
    tooYoung: '만 45세 이상만 가입 가능합니다.',
    futureDate: '미래 날짜는 입력할 수 없습니다.'
  },
  height: {
    required: '키를 입력해주세요.',
    min: '키는 140cm 이상 입력해주세요.',
    max: '키는 220cm 이하로 입력해주세요.'
  },
  weight: {
    required: '몸무게를 입력해주세요.',
    min: '몸무게는 30kg 이상 입력해주세요.',
    max: '몸무게는 200kg 이하로 입력해주세요.'
  }
} as const;

// 생년월일 유효성 검사 함수 (주민번호 앞 6자리)
const validateBirthDate = (birthDateString: string): string | null => {
  // 6자리 숫자 형식 검사
  const datePattern = /^\d{6}$/;
  if (!datePattern.test(birthDateString)) {
    return errorMessages.birthdate.pattern;
  }

  // YYMMDD 파싱
  const yy = parseInt(birthDateString.substring(0, 2));
  const mm = parseInt(birthDateString.substring(2, 4));
  const dd = parseInt(birthDateString.substring(4, 6));

  // 년도 추정 로직 (60세 이상은 무조건 19xx년으로 가정)
  let fullYear: number;
  const currentYear = new Date().getFullYear();
  const estimatedAge = currentYear - (1900 + yy); // 19xx년으로 가정했을 때 나이
  
  // 60세 이상이면 무조건 19xx년, 그 외는 기존 로직 사용
  if (estimatedAge >= 60) {
    fullYear = 1900 + yy;
  } else if (yy >= 50) {
    fullYear = 1900 + yy;
  } else {
    fullYear = 2000 + yy;
  }

  // 월 유효성 검사 (1-12)
  if (mm < 1 || mm > 12) {
    return errorMessages.birthdate.invalidDate;
  }

  // 일 유효성 검사 (해당 월의 마지막 날짜 체크)
  const daysInMonth = new Date(fullYear, mm, 0).getDate();
  if (dd < 1 || dd > daysInMonth) {
    return errorMessages.birthdate.invalidDate;
  }

  // 실제 Date 객체 생성
  const birthDate = new Date(fullYear, mm - 1, dd);
  const today = new Date();

  // 미래 날짜 체크
  if (birthDate > today) {
    return errorMessages.birthdate.futureDate;
  }

  // 만 나이 계산
  const currentYear_full = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  let age = currentYear_full - fullYear;

  // 생일이 지나지 않았으면 나이에서 1을 빼기
  if (currentMonth < mm || (currentMonth === mm && currentDay < dd)) {
    age--;
  }

  // 만 45세 이상 체크
  if (age < 45) {
    return errorMessages.birthdate.tooYoung;
  }

  return null;
};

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

export const useFormData = () => {
  const [formData, setFormData] = useState({
    // 기본 정보
    name: '',
    user_id: '',
    password: '',
    confirmPassword: '',
    email: '',
    phone_number: '',
    verificationCode: '',
    
    // 개인 정보
    birthdate: '',
    height: '',
    weight: '',
    location: '',
    locationDetail: '',
    job: '',
    jobDetail: '',
    education: '',
    income: '',
    maritalStatus: '',
    has_children: '',
    religion: '',
    smoking: '',
    drinking: '',
    hobby: '',
    
    // 이상형 정보
    idealKeywords: [] as string[],
    user_ideal_preferences: {} as Record<string, string>,
    idealAge: '',
    idealHeight: '',
    idealPersonality: '',
    idealJob: '',
    idealHobby: '',
    idealValues: '',
    idealEducation: '',
    idealSmoking: '',
    idealDrinking: '',
    
    // 약관 동의
    privacyAgree: false,
    serviceAgree: false,
    marketingAgree: false
  });

  const [errors, setErrors] = useState<Record<string, string | null>>({});

  // 개별 필드 유효성 검사
  const validateField = useCallback((field: string, value: unknown): string | null => {
    // 안전하게 타입 체크
    if (!field || typeof field !== 'string') {
      return null;
    }

    const rules = validationRules[field as keyof typeof validationRules];
    const messages = errorMessages[field as keyof typeof errorMessages];
    
    if (!rules || !messages) return null;

    // 필수 입력 검사
    if (rules.required && (!value || value.toString().trim() === '')) {
      return messages.required;
    }

    // 값이 없으면 더 이상 검사하지 않음
    if (!value) return null;

    const stringValue = value.toString().trim();

    // 생년월일 커스텀 검증 (birthdate 필드)
    if (field === 'birthdate' && 'customValidation' in rules && rules.customValidation === 'birthDate') {
      return validateBirthDate(stringValue);
    }

    // 최소 길이 검사
    if ('minLength' in rules && rules.minLength && stringValue.length < rules.minLength) {
      return 'minLength' in messages ? messages.minLength : null;
    }

    // 최대 길이 검사
    if ('maxLength' in rules && rules.maxLength && stringValue.length > rules.maxLength) {
      return 'maxLength' in messages ? messages.maxLength : null;
    }

    // 숫자 범위 검사
    if ('min' in rules || 'max' in rules) {
      const numValue = parseInt(stringValue);
      if (isNaN(numValue)) {
        return messages.required;
      }
      if ('min' in rules && rules.min !== undefined && numValue < rules.min) {
        return 'min' in messages ? messages.min : null;
      }
      if ('max' in rules && rules.max !== undefined && numValue > rules.max) {
        return 'max' in messages ? messages.max : null;
      }
    }

    // 패턴 검사
    if ('pattern' in rules && rules.pattern && !rules.pattern.test(stringValue)) {
      return 'pattern' in messages ? messages.pattern : null;
    }

    // 비밀번호 확인 검사
    if (field === 'confirmPassword' && stringValue !== formData.password) {
      return 'mismatch' in messages ? messages.mismatch : null;
    }

    return null;
  }, [formData.password]);

  const handleInputChange = useCallback((field: string, value: unknown) => {
    if (!field || typeof field !== 'string') {
      console.warn('Invalid field name provided to handleInputChange:', field);
      return;
    }

    console.log(`🔄 handleInputChange 호출: ${field} = ${value}`);

    // 폼 데이터 업데이트 (자동변환 제거)
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      console.log(`🔄 formData 업데이트: ${field}`, { 이전값: prev[field as keyof typeof prev], 새값: value, 전체: newData });
      return newData;
    });

    // 실시간 유효성 검사
    const error = validateField(field, value);
    setErrors(prev => ({
      ...prev,
      [field]: error
    }));
  }, [validateField]);

  const handleKeywordToggle = useCallback((keywordId: string) => {
    if (!keywordId || typeof keywordId !== 'string') {
      return;
    }

    setFormData(prev => {
      const selected = prev.idealKeywords || [];
      if (selected.includes(keywordId)) {
        return { ...prev, idealKeywords: selected.filter(k => k !== keywordId) };
      } else if (selected.length < 3) {
        return { ...prev, idealKeywords: [...selected, keywordId] };
      }
      return prev;
    });
  }, []);

  // 특정 필드가 유효한지 확인
  const isFieldValid = useCallback((field: string): boolean => {
    if (!field || typeof field !== 'string') {
      return false;
    }
    
    const error = validateField(field, formData[field as keyof typeof formData]);
    return !error;
  }, [formData, validateField]);

  // 모든 필드가 유효한지 확인
  const isFormValid = useCallback((): boolean => {
    const requiredFields = Object.keys(validationRules);
    return requiredFields.every(field => isFieldValid(field));
  }, [isFieldValid]);

  // 강제로 필드 검증하고 에러 상태 업데이트
  const forceValidateField = useCallback((field: string): boolean => {
    if (!field || typeof field !== 'string') {
      return false;
    }
    
    const value = formData[field as keyof typeof formData];
    const error = validateField(field, value);
    
    // 에러 상태 즉시 업데이트
    setErrors(prev => ({
      ...prev,
      [field]: error
    }));
    
    return !error;
  }, [formData, validateField]);

  return {
    formData,
    errors,
    handleInputChange,
    handleKeywordToggle,
    validateField,
    forceValidateField,
    isFieldValid,
    isFormValid,
    convertBirthDateToISO
  };
};