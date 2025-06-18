"use client";

// 토큰 유효성 검사
export const isTokenValid = (token) => {
  if (!token) return false;
  
  try {
    // JWT 토큰 디코딩 (간단한 검증)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    
    return payload.exp > currentTime;
  } catch (error) {
    return false;
  }
};

// 로컬 스토리지에서 토큰 가져오기
export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
};

// 로컬 스토리지에서 리프레시 토큰 가져오기
export const getRefreshToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refreshToken');
};

// 토큰 저장
export const setTokens = (accessToken, refreshToken) => {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem('accessToken', accessToken);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
};

// 토큰 제거
export const clearTokens = () => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

// 권한 확인
export const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false;
  return user.permissions.includes(permission);
};

// 역할 확인
export const hasRole = (user, role) => {
  if (!user || !user.role) return false;
  return user.role === role;
};

// 비밀번호 강도 검사
export const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 8) {
    errors.push('비밀번호는 최소 8자 이상이어야 합니다.');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('대문자를 포함해야 합니다.');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('소문자를 포함해야 합니다.');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('숫자를 포함해야 합니다.');
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('특수문자(!@#$%^&*)를 포함해야 합니다.');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    strength: getPasswordStrength(password)
  };
};

// 비밀번호 강도 계산
const getPasswordStrength = (password) => {
  let score = 0;
  
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[!@#$%^&*]/.test(password)) score++;
  
  if (score <= 2) return 'weak';
  if (score <= 4) return 'medium';
  return 'strong';
};

// 이메일 유효성 검사
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// 아이디 유효성 검사
export const validateId = (id) => {
  const errors = [];
  
  if (id.length < 4) {
    errors.push('아이디는 최소 4자 이상이어야 합니다.');
  }
  
  if (id.length > 20) {
    errors.push('아이디는 최대 20자까지 입력 가능합니다.');
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(id)) {
    errors.push('아이디는 영문, 숫자, 언더스코어(_)만 사용 가능합니다.');
  }
  
  if (/^[0-9]/.test(id)) {
    errors.push('아이디는 숫자로 시작할 수 없습니다.');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};