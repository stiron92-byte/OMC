// store/AuthContext.tsx
"use client";
import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { login as loginAPI, requestPasswordReset as resetPasswordAPI, logout as logoutAPI, socialLogin as socialLoginAPI } from '../api/login';

// Window 객체 타입 확장
declare global {
  interface Window {
    __tokenManager?: typeof TokenManager;
  }
}

// 안전한 토큰 매니저
class TokenManager {
  private static accessToken: string | null = null;
  private static refreshToken: string | null = null;
  private static userCode: string | null = null;
  private static tokenType: string | null = null;
  private static fcmToken: string | null = null;

  static setTokens(accessToken: string, refreshToken?: string, userCode?: string, tokenType?: string) {
    this.accessToken = accessToken;
    if (refreshToken) {
      this.refreshToken = refreshToken;
    }
    if (userCode) {
      this.userCode = userCode;
    }
    if (tokenType) {
      this.tokenType = tokenType;
    }
    
    // sessionStorage 사용 (탭 닫으면 자동 삭제)
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        sessionStorage.setItem('refreshToken', refreshToken);
      }
      if (userCode) {
        sessionStorage.setItem('userCode', userCode);
      }
      if (tokenType) {
        sessionStorage.setItem('tokenType', tokenType);
      }
    }
  }

  static setFCMToken(fcmToken: string) {
    this.fcmToken = fcmToken;
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('fcmToken', fcmToken);
    }
  }

  static setFCMDeviceId(deviceId: number) {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('fcmDeviceId', deviceId.toString());
    }
  }

  static getFCMDeviceId(): number | null {
    if (typeof window !== 'undefined') {
      const deviceId = sessionStorage.getItem('fcmDeviceId');
      return deviceId ? parseInt(deviceId) : null;
    }
    return null;
  }

  static getFCMToken(): string | null {
    if (this.fcmToken) {
      return this.fcmToken;
    }
    
    if (typeof window !== 'undefined') {
      const token = sessionStorage.getItem('fcmToken');
      if (token) {
        this.fcmToken = token;
        return token;
      }
    }
    
    return null;
  }

  static getAccessToken(): string | null {
    // 메모리 우선, 없으면 sessionStorage에서 복원
    if (this.accessToken) {
      return this.accessToken;
    }
    
    if (typeof window !== 'undefined') {
      const token = sessionStorage.getItem('accessToken');
      if (token) {
        this.accessToken = token;
        return token;
      }
    }
    
    return null;
  }

  static getRefreshToken(): string | null {
    if (this.refreshToken) {
      return this.refreshToken;
    }
    
    if (typeof window !== 'undefined') {
      const token = sessionStorage.getItem('refreshToken');
      if (token) {
        this.refreshToken = token;
        return token;
      }
    }
    
    return null;
  }

  static getUserCode(): string | null {
    if (this.userCode) {
      return this.userCode;
    }
    
    if (typeof window !== 'undefined') {
      const code = sessionStorage.getItem('userCode');
      if (code) {
        this.userCode = code;
        return code;
      }
    }
    
    return null;
  }

  static getTokenType(): string | null {
    if (this.tokenType) {
      return this.tokenType;
    }
    
    if (typeof window !== 'undefined') {
      const type = sessionStorage.getItem('tokenType');
      if (type) {
        this.tokenType = type;
        return type;
      }
    }
    
    return null;
  }

  static clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    this.userCode = null;
    this.tokenType = null;
    this.fcmToken = null;
    
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
      sessionStorage.removeItem('userCode');
      sessionStorage.removeItem('tokenType');
      sessionStorage.removeItem('fcmToken');
      sessionStorage.removeItem('fcmDeviceId');
    }
  }

  static hasValidToken(): boolean {
    return this.getAccessToken() !== null;
  }

  static getAuthData() {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    const userCode = this.getUserCode();
    const tokenType = this.getTokenType();
    const fcmToken = this.getFCMToken();
    
    if (!accessToken) return null;
    
    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user_code: userCode,
      token_type: tokenType || 'bearer',
      fcm_token: fcmToken,
    };
  }
}

// 타입 정의
interface User {
  id: string;
  name: string;
  nickname: string;
  userCode?: string; // user_code 추가
  [key: string]: unknown; // userInfo의 모든 속성을 포함할 수 있도록 추가
}

// API 응답 타입 정의 (새로운 형식 지원)
interface LoginResponse {
  user?: User;
  id?: string;
  name?: string;
  nickname?: string;
  // 기존 형식 지원
  accessToken?: string;
  refreshToken?: string;
  // 새로운 형식 지원
  access_token?: string;
  refresh_token?: string;
  user_code?: string;
  token_type?: string;
  message?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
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

// 유저정보 API 응답 타입
interface UserInfoResponse {
  user_id?: string;
  id?: string;
  name?: string;
  user_name?: string;
  nickname?: string;
  display_name?: string;
  email?: string;
  phone?: string;
  profile_image?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown; // 추가 필드 허용
}

// Context 생성
interface AuthContextType {
  state: AuthState;
  login: (credentials: { id: string; password: string; device_info?: string }) => Promise<{
    success: boolean;
    user?: User;
    message?: string;
    error?: string;
    attempts?: number;
    maxAttempts?: number;
    locked?: boolean;
  }>;
  logout: () => Promise<void>;
  socialLogin: (provider: string) => Promise<{
    success: boolean;
    user?: User;
    message?: string;
    error?: string;
  }>;
  checkAuth: () => Promise<boolean>;
  fetchUserInfo: (userCode: string) => Promise<UserInfoResponse>;
  requestPasswordReset: (id: string) => Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }>;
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

  // TokenManager를 전역으로 접근 가능하도록 설정
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__tokenManager = TokenManager;
    }
  }, []);

  // 유저정보 가져오기
  const fetchUserInfo = useCallback(async (userCode: string) => {
    try {
      console.log('🚀 유저정보 조회 시작 - userCode:', userCode);
      
      // httpAuth를 사용하여 인증이 필요한 API 호출
      const { httpAuth } = await import('@/lib/httpClient');
      const response = await httpAuth.get(`/api/v1/users/userinfo/${userCode}`);
      
      console.log('✅ 유저정보 조회 성공:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ 유저정보 조회 실패:', error);
      throw error;
    }
  }, []);

  // 로그인
  const login = useCallback(async (credentials: { id: string; password: string; device_info?: string }) => {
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
      // 실제 API 호출 (device_info가 있으면 전달, 없으면 API에서 자동 생성)
      const response = await loginAPI(credentials) as LoginResponse;
      
      // 토큰 정보 추출
      const accessToken = response.accessToken || response.access_token;
      const refreshToken = response.refreshToken || response.refresh_token;
      const userCode = response.user_code;
      const tokenType = response.token_type;
      
      if (!accessToken) {
        throw new Error('액세스 토큰을 받지 못했습니다.');
      }

      // 토큰 먼저 저장 (유저정보 API 호출을 위해)
      TokenManager.setTokens(accessToken, refreshToken, userCode, tokenType);

      let user: User;
      
      // user_code가 있으면 유저정보 API 호출
      if (userCode) {
        try {
          const userInfo = await fetchUserInfo(userCode);
          user = {
            ...userInfo, // userInfo의 모든 속성을 포함
            id: userInfo.user_id || userInfo.id || credentials.id,
            name: userInfo.name || userInfo.user_name || '사용자',
            nickname: userInfo.nickname || userInfo.display_name || credentials.id,
            userCode: userCode,
          };
        } catch (userInfoError) {
          console.warn('⚠️ 유저정보 조회 실패, 기본 정보 사용:', userInfoError);
          // 유저정보 조회 실패 시 기본 정보 사용
          user = {
            id: response.user?.id || response.id || credentials.id,
            name: response.user?.name || response.name || '사용자',
            nickname: response.user?.nickname || response.nickname || credentials.id,
            userCode: userCode,
          };
        }
      } else {
        // user_code가 없으면 기본 응답 데이터 사용
        user = {
          id: response.user?.id || response.id || credentials.id,
          name: response.user?.name || response.name || '사용자',
          nickname: response.user?.nickname || response.nickname || credentials.id,
          userCode: userCode,
        };
      }
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
      startSessionTimer();

      // 🔔 디바이스 등록 (FCM 토큰 포함) - 백그라운드에서 실행
      setTimeout(async () => {
        try {
          console.log('🔔 로그인 성공 후 디바이스 등록 시작');
          const { registerDevice } = await import('../api/login');
          
          const deviceRegistrationResult = await registerDevice();
          console.log('✅ 디바이스 등록 성공:', deviceRegistrationResult);
          
          // 안전한 타입 체크
          if (deviceRegistrationResult && typeof deviceRegistrationResult === 'object' && 
              'device_id' in deviceRegistrationResult && deviceRegistrationResult.device_id) {
            TokenManager.setFCMDeviceId(Number(deviceRegistrationResult.device_id));
            console.log('✅ FCM 디바이스 등록 성공:', deviceRegistrationResult.device_id);
          } else {
            console.warn('⚠️ FCM 디바이스 등록 실패: 디바이스 ID를 받지 못했습니다.');
          }
        } catch (fcmError) {
          console.warn('⚠️ FCM 토큰 등록 중 오류:', fcmError);
        }
      }, 100); // 100ms 후 실행

      return {
        success: true,
        user,
        message: response.message || `환영합니다, ${user.nickname}님!`,
      };
    } catch (error) {
      // 로그인 실패 시 토큰 정리
      TokenManager.clearTokens();
      
      const newAttempts = state.loginAttempts + 1;
      dispatch({ type: 'LOGIN_FAILURE', payload: { attempts: newAttempts } });

      return {
        success: false,
        error: error instanceof Error ? error.message : '로그인에 실패했습니다.',
        attempts: newAttempts,
        maxAttempts: state.maxLoginAttempts,
      };
    }
  }, [state.loginAttempts, state.lockedUntil, state.maxLoginAttempts, fetchUserInfo]);

  // 로그아웃
  const logout = useCallback(async () => {
    try {
      // FCM 토큰 제거 (백엔드에서)
      const deviceId = TokenManager.getFCMDeviceId();
      if (deviceId) {
        try {
          const { httpAuth } = await import('@/lib/httpClient');
          await httpAuth.delete(`/api/v1/user-devices/${deviceId}`);
          console.log('✅ FCM 토큰 제거 성공');
        } catch (fcmError) {
          console.warn('⚠️ FCM 토큰 제거 실패:', fcmError);
        }
      }

      // refresh_token 가져오기
      const refreshToken = TokenManager.getRefreshToken();
      
      if (refreshToken) {
        // 실제 로그아웃 API 호출 (refresh_token 전달)
        await logoutAPI(refreshToken);
      } else {
        console.warn('⚠️ Refresh token을 찾을 수 없습니다. 로컬 로그아웃만 진행합니다.');
      }
    } catch (error) {
      console.warn('로그아웃 API 호출 실패:', error instanceof Error ? error.message : '알 수 없는 오류');
      // API 실패해도 로컬 로그아웃은 진행
    }
    
    dispatch({ type: 'LOGOUT' });
    
    // 안전한 토큰 삭제
    TokenManager.clearTokens();
  }, []);

  // 소셜 로그인
  const socialLogin = useCallback(async (provider: string) => {
    dispatch({ type: 'SET_SOCIAL_LOADING', payload: { provider, loading: true } });

    try {
      // 실제 소셜 로그인 API 호출 (토큰은 소셜 로그인 SDK에서 받아와야 함)
      // 현재는 기본 구조만 제공하고, 실제 소셜 로그인 토큰 획득은 별도 구현 필요
      const mockToken = 'social-login-token'; // 실제로는 소셜 로그인 SDK에서 받아온 토큰
      const response = await socialLoginAPI(provider, mockToken) as LoginResponse;
      
      const user = {
        id: response.user?.id || response.id || `${provider}_user`,
        name: response.user?.name || response.name || `${provider} 사용자`,
        nickname: response.user?.nickname || response.nickname || `${provider}_user`,
        userCode: response.user_code, // user_code 추가
      };
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
      dispatch({ type: 'SET_SOCIAL_LOADING', payload: { provider, loading: false } });

      // 안전한 토큰 저장
      const accessToken = response.accessToken || response.access_token;
      const refreshToken = response.refreshToken || response.refresh_token;
      const userCode = response.user_code;
      const tokenType = response.token_type;
      
      if (accessToken) {
        TokenManager.setTokens(accessToken, refreshToken, userCode, tokenType);
      }

      startSessionTimer();

      return {
        success: true,
        user,
        message: response.message || `${provider} 로그인 성공!`,
      };
    } catch (error) {
      dispatch({ type: 'SET_SOCIAL_LOADING', payload: { provider, loading: false } });
      return {
        success: false,
        error: error instanceof Error ? error.message : '소셜 로그인에 실패했습니다.',
      };
    }
  }, []);

  // 인증 확인
  const checkAuth = useCallback(async () => {
    if (typeof window === 'undefined') return false;
    
    const token = TokenManager.getAccessToken();
    const userCode = TokenManager.getUserCode();
    
    if (!token) {
      dispatch({ type: 'LOGOUT' });
      return false;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      let user: User;
      
      // user_code가 있으면 유저정보 API 호출
      if (userCode) {
        try {
          const userInfo = await fetchUserInfo(userCode);
          user = {
            ...userInfo, // userInfo의 모든 속성을 포함
            id: userInfo.user_id || userInfo.id || 'unknown',
            name: userInfo.name || userInfo.user_name || '사용자',
            nickname: userInfo.nickname || userInfo.display_name || 'unknown',
            userCode: userCode,
          };
        } catch (userInfoError) {
          console.warn('⚠️ 유저정보 조회 실패, 기본 정보 사용:', userInfoError);
          // 유저정보 조회 실패 시 기본 정보 사용
          user = {
            id: userCode,
            name: '사용자',
            nickname: userCode,
            userCode: userCode,
          };
        }
      } else {
        // user_code가 없으면 기본 정보 사용
        user = {
          id: 'unknown',
          name: '사용자',
          nickname: 'unknown',
          userCode: undefined,
        };
      }
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });
      
      // 세션 타이머 시작
      const timer = setTimeout(() => {
        logout();
      }, state.sessionTimeout);
      dispatch({ type: 'SET_SESSION_TIMER', payload: timer });
      
      return true;
    } catch (error) {
      console.error('❌ 인증 확인 실패:', error);
      dispatch({ type: 'LOGOUT' });
      TokenManager.clearTokens();
      return false;
    }
  }, [fetchUserInfo, logout, state.sessionTimeout]);

  // 비밀번호 재설정
  const requestPasswordReset = useCallback(async (id: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // 실제 API 호출
      const response = await resetPasswordAPI(id);
      dispatch({ type: 'SET_LOADING', payload: false });

      return {
        success: true,
        message: (response as { message?: string }).message || '비밀번호 재설정 링크가 이메일로 전송되었습니다.',
      };
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return {
        success: false,
        error: error instanceof Error ? error.message : '비밀번호 재설정 요청에 실패했습니다.',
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
    fetchUserInfo,
    requestPasswordReset,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
    isAccountLocked,
    getRemainingLockTime,
    getRemainingAttempts,
  };

  // 페이지 로드 시 저장된 토큰 확인 및 인증 상태 복원
  React.useEffect(() => {
    const initializeAuth = async () => {
      if (typeof window === 'undefined') return;
      
      const token = TokenManager.getAccessToken();
      if (token) {
        console.log('🔄 페이지 로드: 저장된 토큰 발견, 인증 상태 복원 시도');
        
        // 초기 복원 시작 시 로딩 상태 설정
        dispatch({ type: 'SET_LOADING', payload: true });
        
        try {
          await checkAuth();
          console.log('✅ 인증 상태 복원 완료');
        } catch (error) {
          console.error('🔄 인증 상태 복원 실패:', error);
          // 토큰이 유효하지 않으면 정리
          TokenManager.clearTokens();
          dispatch({ type: 'LOGOUT' });
        } finally {
          // 복원 과정 완료 후 로딩 상태 해제
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        console.log('🔄 페이지 로드: 저장된 토큰 없음');
        // 토큰이 없으면 즉시 로딩 완료
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeAuth();
  }, [checkAuth]);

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
    fetchUserInfo,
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
    fetchUserInfo,
    requestPasswordReset,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
  };
};

// 토큰 관리 유틸리티 함수들 export
export const getAccessToken = () => TokenManager.getAccessToken();
export const getRefreshToken = () => TokenManager.getRefreshToken();
export const getUserCode = () => TokenManager.getUserCode();
export const getTokenType = () => TokenManager.getTokenType();
export const getAuthData = () => TokenManager.getAuthData();
export const hasValidToken = () => TokenManager.hasValidToken();