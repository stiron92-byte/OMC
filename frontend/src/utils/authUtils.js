"use client";

// 토큰 유효성 검사
export const isTokenValid = (token) => {
  if (!token) return false;
  
  try {
    // JWT 토큰 디코딩 (간단한 검증)
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    
    return payload.exp > currentTime;
  } catch {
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

// 사용자 코드 가져오기
export const getUserCode = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('userCode');
};

// 로그인 응답 데이터 저장 (access_token, refresh_token, user_code, token_type)
export const setAuthData = (authData) => {
  if (typeof window === 'undefined') return;
  
  const { access_token, refresh_token, user_code, token_type } = authData;
  
  if (access_token) {
    localStorage.setItem('accessToken', access_token);
  }
  if (refresh_token) {
    localStorage.setItem('refreshToken', refresh_token);
  }
  if (user_code) {
    localStorage.setItem('userCode', user_code);
  }
  if (token_type) {
    localStorage.setItem('tokenType', token_type);
  }
};

// 개별 토큰 저장 (하위 호환성을 위해 유지)
export const setTokens = (accessToken, refreshToken) => {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem('accessToken', accessToken);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  }
};

// 모든 인증 데이터 제거
export const clearAuthData = () => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userCode');
  localStorage.removeItem('tokenType');
};

// 토큰 제거 (하위 호환성을 위해 유지)
export const clearTokens = () => {
  clearAuthData();
};

// 전체 인증 데이터 가져오기
export const getAuthData = () => {
  if (typeof window === 'undefined') return null;
  
  const accessToken = localStorage.getItem('accessToken');
  const refreshToken = localStorage.getItem('refreshToken');
  const userCode = localStorage.getItem('userCode');
  const tokenType = localStorage.getItem('tokenType');
  
  if (!accessToken) return null;
  
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    user_code: userCode,
    token_type: tokenType || 'bearer',
  };
};

// 토큰 갱신
export const refreshAuthToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error('리프레시 토큰이 없습니다.');
  }
  
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refresh_token: refreshToken,
      }),
    });
    
    if (!response.ok) {
      throw new Error('토큰 갱신에 실패했습니다.');
    }
    
    const authData = await response.json();
    setAuthData(authData);
    
    return authData;
  } catch (error) {
    clearAuthData();
    throw error;
  }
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