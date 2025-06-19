// store/AuthContext.tsx
"use client";
import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';

// 타입 정의
interface User {
  id: string;
  name: string;
  nickname: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: false;
  loginAttempts: number;
  maxLoginAttempts: number;
  lockedUntil: number | null;
  lastLoginTime: string | null;
  sessionTimeout: number;
  sessionTimer: NodeJS.Timeout | null;
  socialLoading: {
    google: boolean;
    kakao: boolean;
    apple: boolean;
    naver: boolean;
  };
}

// 액션 타입
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User } }
  | { type: 'LOGIN_FAILURE'; payload: { attempts: number; locked?: boolean } }
  | { type: 'LOGOUT' }
  | { type: 'SET_SOCIAL_LOADING'; payload: { provider: string; loading: boolean } }
  | { type: 'SET_SESSION_TIMER'; payload: NodeJS.Timeout | null }
  | { type: 'RESET_ATTEMPTS' }
  | { type: 'UPDATE_USER'; payload: Partial<User> };

// 초기 상태
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  loginAttempts: 0,
  maxLoginAttempts: 5,
  lockedUntil: null,
  lastLoginTime: null,
  sessionTimeout: 30 * 60 * 1000, // 30분
  sessionTimer: null,
  socialLoading: {
    google: false,
    kakao: false,
    apple: false,
    naver: false,
  },
};

// 리듀서
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginTime: new Date().toISOString(),
      };
    
    case 'LOGIN_FAILURE':
      const newAttempts = action.payload.attempts;
      return {
        ...state,
        loading: false,
        loginAttempts: newAttempts,
        lockedUntil: newAttempts >= state.maxLoginAttempts 
          ? Date.now() + (15 * 60 * 1000) 
          : null,
      };
    
    case 'LOGOUT':
      if (state.sessionTimer) {
        clearTimeout(state.sessionTimer);
      }
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        lastLoginTime: null,
        sessionTimer: null,
      };
    
    case 'SET_SOCIAL_LOADING':
      return {
        ...state,
        socialLoading: {
          ...state.socialLoading,
          [action.payload.provider]: action.payload.loading,
        },
      };
    
    case 'SET_SESSION_TIMER':
      return { ...state, sessionTimer: action.payload };
    
    case 'RESET_ATTEMPTS':
      return { ...state, loginAttempts: 0, lockedUntil: null };
    
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    
    default:
      return state;
  }
}

// Context 생성
interface AuthContextType {
  state: AuthState;
  login: (credentials: { id: string; password: string }) => Promise<any>;
  logout: () => Promise<void>;
  socialLogin: (provider: string) => Promise<any>;
  checkAuth: () => Promise<boolean>;
  requestPasswordReset: (id: string) => Promise<any>;
  startSessionTimer: () => void;
  extendSession: () => void;
  resetLoginAttempts: () => void;
  updateUser: (userData: Partial<User>) => void;
  isAccountLocked: () => boolean;
  getRemainingLockTime: () => number;
  getRemainingAttempts: () => number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider 컴포넌트
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // 로그인
  const login = useCallback(async (credentials: { id: string; password: string }) => {
    // 계정 잠금 확인
    if (isAccountLocked()) {
      const remainingTime = Math.ceil((state.lockedUntil! - Date.now()) / 1000 / 60);
      return {
        success: false,
        error: `계정이 잠겨있습니다. ${remainingTime}분 후 다시 시도해주세요.`,
        locked: true,
      };
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // 모의 로그인
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (credentials.id === 'test' && credentials.password === 'test') {
        const user = { id: 'test', name: '김재현테스터', nickname: 'tester' };
        
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });

        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', 'mock-token');
        }

        startSessionTimer();

        return {
          success: true,
          user,
          message: `환영합니다, ${user.nickname}님!`,
        };
      } else {
        const newAttempts = state.loginAttempts + 1;
        dispatch({ type: 'LOGIN_FAILURE', payload: { attempts: newAttempts } });

        return {
          success: false,
          error: '아이디 또는 비밀번호가 올바르지 않습니다.',
          attempts: newAttempts,
          maxAttempts: state.maxLoginAttempts,
        };
      }
    } catch (error) {
      dispatch({ type: 'LOGIN_FAILURE', payload: { attempts: state.loginAttempts + 1 } });
      return {
        success: false,
        error: '네트워크 오류가 발생했습니다.',
      };
    }
  }, [state.loginAttempts, state.lockedUntil, state.maxLoginAttempts]);

  // 로그아웃
  const logout = useCallback(async () => {
    dispatch({ type: 'LOGOUT' });
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }, []);

  // 소셜 로그인
  const socialLogin = useCallback(async (provider: string) => {
    dispatch({ type: 'SET_SOCIAL_LOADING', payload: { provider, loading: true } });

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const user = { id: `${provider}_user`, name: `${provider} 사용자`, nickname: `${provider}_user` };
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
      dispatch({ type: 'SET_SOCIAL_LOADING', payload: { provider, loading: false } });

      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', `${provider}-token`);
      }

      startSessionTimer();

      return {
        success: true,
        user,
        message: `${provider} 로그인 성공!`,
      };
    } catch (error) {
      dispatch({ type: 'SET_SOCIAL_LOADING', payload: { provider, loading: false } });
      return {
        success: false,
        error: '소셜 로그인에 실패했습니다.',
      };
    }
  }, []);

  // 인증 확인
  const checkAuth = useCallback(async () => {
    if (typeof window === 'undefined') return false;
    
    const token = localStorage.getItem('accessToken');
    
    if (!token) {
      dispatch({ type: 'LOGOUT' });
      return false;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const user = { id: 'test', name: '테스트 사용자', nickname: 'tester' };
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
      startSessionTimer();
      return true;
    } catch (error) {
      dispatch({ type: 'LOGOUT' });
      return false;
    }
  }, []);

  // 비밀번호 재설정
  const requestPasswordReset = useCallback(async (id: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      dispatch({ type: 'SET_LOADING', payload: false });

      return {
        success: true,
        message: '비밀번호 재설정 링크가 이메일로 전송되었습니다.',
      };
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return {
        success: false,
        error: '비밀번호 재설정 요청에 실패했습니다.',
      };
    }
  }, []);

  // 세션 관리
  const startSessionTimer = useCallback(() => {
    if (state.sessionTimer) {
      clearTimeout(state.sessionTimer);
    }

    const timer = setTimeout(() => {
      logout();
    }, state.sessionTimeout);

    dispatch({ type: 'SET_SESSION_TIMER', payload: timer });
  }, [state.sessionTimer, state.sessionTimeout, logout]);

  const extendSession = useCallback(() => {
    if (state.isAuthenticated) {
      startSessionTimer();
    }
  }, [state.isAuthenticated, startSessionTimer]);

  // 유틸리티 함수들
  const isAccountLocked = useCallback(() => {
    return state.lockedUntil !== null && Date.now() < state.lockedUntil;
  }, [state.lockedUntil]);

  const getRemainingLockTime = useCallback(() => {
    if (!isAccountLocked()) return 0;
    return Math.ceil((state.lockedUntil! - Date.now()) / 1000 / 60);
  }, [state.lockedUntil, isAccountLocked]);

  const getRemainingAttempts = useCallback(() => {
    return Math.max(0, state.maxLoginAttempts - state.loginAttempts);
  }, [state.maxLoginAttempts, state.loginAttempts]);

  const resetLoginAttempts = useCallback(() => {
    dispatch({ type: 'RESET_ATTEMPTS' });
  }, []);

  const updateUser = useCallback((userData: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  }, []);

  const value: AuthContextType = {
    state,
    login,
    logout,
    socialLogin,
    checkAuth,
    requestPasswordReset,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
    isAccountLocked,
    getRemainingLockTime,
    getRemainingAttempts,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 커스텀 훅
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// 편의 훅들
export const useIsAuthenticated = () => useAuth().state.isAuthenticated;
export const useUser = () => useAuth().state.user;
export const useAuthLoading = () => useAuth().state.loading;
export const useSocialLoading = () => useAuth().state.socialLoading;

export const useLoginAttempts = () => {
  const { state, isAccountLocked, getRemainingLockTime, getRemainingAttempts } = useAuth();
  return {
    attempts: state.loginAttempts,
    maxAttempts: state.maxLoginAttempts,
    remainingAttempts: getRemainingAttempts(),
    isLocked: isAccountLocked(),
    remainingLockTime: getRemainingLockTime(),
  };
};

export const useAuthActions = () => {
  const {
    login,
    logout,
    socialLogin,
    checkAuth,
    requestPasswordReset,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
  } = useAuth();
  
  return {
    login,
    logout,
    socialLogin,
    checkAuth,
    requestPasswordReset,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
  };
};