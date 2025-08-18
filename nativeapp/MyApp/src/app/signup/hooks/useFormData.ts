// src/app/signup/hooks/useFormData.ts - 폼 데이터 관리
import { useState, useCallback } from 'react';
import { checkUserIdDuplicate, checkNicknameDuplicate as checkNicknameDuplicateAPI } from '../services/signupApi';

export interface FormData {
  [key: string]: any;
}

interface FormErrors {
  [key: string]: string;
}

// 생년월일 유효성 검사 함수 (주민번호 앞 6자리)
const validateBirthDate = (birthDateString: string): string => {
  // 6자리 숫자 형식 검사
  const datePattern = /^\d{6}$/;
  if (!datePattern.test(birthDateString)) {
    return '생년월일을 6자리 숫자로 입력해주세요 (예: 650130)';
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
    return '올바른 월을 입력해주세요 (01-12)';
  }

  // 일 유효성 검사 (해당 월의 마지막 날짜 체크)
  const daysInMonth = new Date(fullYear, mm, 0).getDate();
  if (dd < 1 || dd > daysInMonth) {
    return '올바른 일을 입력해주세요';
  }

  // 실제 Date 객체 생성
  const birthDate = new Date(fullYear, mm - 1, dd);
  const today = new Date();

  // 미래 날짜 체크
  if (birthDate > today) {
    return '미래 날짜는 입력할 수 없습니다';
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
    return '만 45세 이상만 가입 가능합니다';
  }

  return '';
};

export const useFormData = () => {
  const [formData, setFormData] = useState<FormData>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [isCheckingId, setIsCheckingId] = useState(false);
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);

  // 유효성 검사 함수들
  const validateField = useCallback((field: string, value: any): string => {
    switch (field) {
      case 'name':
        if (!value || value.trim().length < 2) {
          return '이름을 2자 이상 입력해주세요';
        }
        break;

      case 'user_id':
        if (!value || value.length < 6) {
          return '아이디는 6자 이상 입력해주세요';
        }
        if (!/^[a-zA-Z0-9]+$/.test(value)) {
          return '아이디는 영문과 숫자만 사용 가능합니다';
        }
        break;

      case 'password':
        if (!value || value.length < 8) {
          return '비밀번호는 8자 이상 입력해주세요';
        }
        if (!/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(value)) {
          return '영문, 숫자, 특수문자를 포함해주세요';
        }
        break;

      case 'confirmPassword':
        if (!value || value !== formData.password) {
          return '비밀번호가 일치하지 않습니다';
        }
        break;

      case 'nickname':
        if (!value || value.trim().length < 2) {
          return '닉네임을 2자 이상 입력해주세요';
        }
        break;

      case 'phone_number':
        if (!value) {
          return '휴대폰 번호를 입력해주세요';
        }
        const phoneRegex = /^010\d{8}$/;
        if (!phoneRegex.test(value)) {
          return '올바른 휴대폰 번호 형식이 아닙니다 (01012345678)';
        }
        break;

      case 'birthdate':
        if (!value || value.length !== 6) {
          return '생년월일 6자리를 입력해주세요';
        }
        if (!/^\d{6}$/.test(value)) {
          return '숫자만 입력해주세요';
        }
        // 커스텀 생년월일 검증 (나이 제한 포함)
        return validateBirthDate(value);

      case 'gender':
      case 'education':
      case 'income':
      case 'maritalStatus':
      case 'has_children':
      case 'religion':
      case 'smoking':
      case 'drinking':
      case 'height':
      case 'weight':
        if (!value) {
          return '선택해주세요';
        }
        break;

      case 'job':
        if (!value || value.trim().length < 2) {
          return '직업을 입력해주세요';
        }
        break;

      case 'hobby':
        if (!value || value.trim().length < 2) {
          return '취미를 입력해주세요';
        }
        break;

      case 'location':
        if (!value) {
          return '거주 지역을 선택해주세요';
        }
        break;

      default:
        if (!value) {
          return '필수 입력 항목입니다';
        }
        break;
    }
    return '';
  }, [formData]);

  // ID 중복 체크 함수
  const checkIdDuplicate = useCallback(async (userId: string): Promise<boolean> => {
    if (!userId || userId.trim() === '') {
      return true; // 빈 값이면 중복 체크하지 않음
    }

    try {
      setIsCheckingId(true);
      const response = await checkUserIdDuplicate(userId.trim());
      
      if (response.available === false) {
        // 중복된 ID
        setErrors(prev => ({
          ...prev,
          user_id: '이미 사용 중인 아이디입니다'
        }));
        return false;
      } else {
        // 사용 가능한 ID
        setErrors(prev => ({
          ...prev,
          user_id: ''
        }));
        return true;
      }
    } catch (error) {
      console.error('ID 중복 체크 오류:', error);
      setErrors(prev => ({
        ...prev,
        user_id: 'ID 중복 체크 중 오류가 발생했습니다'
      }));
      return false;
    } finally {
      setIsCheckingId(false);
    }
  }, []);

  // 닉네임 중복 체크 함수
  const checkNicknameDuplicate = useCallback(async (nickname: string): Promise<boolean> => {
    if (!nickname || nickname.trim() === '') {
      return true; // 빈 값이면 중복 체크하지 않음
    }

    try {
      setIsCheckingNickname(true);
      const response = await checkNicknameDuplicateAPI(nickname.trim());
      
      if (response.available === false) {
        // 중복된 닉네임
        setErrors(prev => ({
          ...prev,
          nickname: '이미 사용 중인 닉네임입니다'
        }));
        return false;
      } else {
        // 사용 가능한 닉네임
        setErrors(prev => ({
          ...prev,
          nickname: ''
        }));
        return true;
      }
    } catch (error) {
      console.error('닉네임 중복 체크 오류:', error);
      setErrors(prev => ({
        ...prev,
        nickname: '닉네임 중복 체크 중 오류가 발생했습니다'
      }));
      return false;
    } finally {
      setIsCheckingNickname(false);
    }
  }, []);

  // 입력값 변경 처리
  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // 실시간 유효성 검사 (에러가 있던 필드만)
    if (errors[field]) {
      const error = validateField(field, value);
      setErrors(prev => ({
        ...prev,
        [field]: error
      }));
    }
  }, [errors, validateField]);

  // 키워드 토글 (향후 확장용)
  const handleKeywordToggle = useCallback((keywordId: string) => {
    setFormData(prev => {
      const currentKeywords = prev.idealKeywords || [];
      const isSelected = currentKeywords.includes(keywordId);
      
      if (isSelected) {
        return {
          ...prev,
          idealKeywords: currentKeywords.filter((id: string) => id !== keywordId)
        };
      } else {
        if (currentKeywords.length >= 3) {
          return prev; // 최대 3개까지만
        }
        return {
          ...prev,
          idealKeywords: [...currentKeywords, keywordId]
        };
      }
    });
  }, []);

  // 강제 유효성 검사 (아이디 중복 체크 포함)
  const forceValidateField = useCallback(async (field: string): Promise<boolean> => {
    const value = formData[field];
    
    // 기본 유효성 검사
    const error = validateField(field, value);
    if (error) {
      setErrors(prev => ({
        ...prev,
        [field]: error
      }));
      return false;
    }
    
    // user_id 필드인 경우 중복 체크도 수행
    if (field === 'user_id' && value) {
      const isDuplicateCheckPassed = await checkIdDuplicate(value.toString());
      if (!isDuplicateCheckPassed) {
        // 프론트엔드와 동일하게 입력창 초기화
        setFormData(prev => ({
          ...prev,
          user_id: ''
        }));
        return false;
      }
    }
    
    // nickname 필드인 경우 중복 체크도 수행
    if (field === 'nickname' && value) {
      const isNicknameDuplicateCheckPassed = await checkNicknameDuplicate(value.toString());
      if (!isNicknameDuplicateCheckPassed) {
        // 중복된 닉네임인 경우 입력창 초기화
        setFormData(prev => ({
          ...prev,
          nickname: ''
        }));
        return false;
      }
    }
    
    // 에러 상태 업데이트
    setErrors(prev => ({
      ...prev,
      [field]: ''
    }));
    
    return true;
  }, [formData, validateField, checkIdDuplicate, checkNicknameDuplicate]);

  // 모든 필드 유효성 검사
  const validateAllFields = useCallback((fields: string[]) => {
    const newErrors: FormErrors = {};
    let isValid = true;

    fields.forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(prev => ({ ...prev, ...newErrors }));
    return isValid;
  }, [formData, validateField]);

  return {
    formData,
    errors,
    isCheckingId,
    isCheckingNickname,
    handleInputChange,
    handleKeywordToggle,
    forceValidateField,
    validateAllFields,
    checkIdDuplicate,
    checkNicknameDuplicate,
    setFormData,
    setErrors,
    setIsCheckingId,
    setIsCheckingNickname
  };
}; 