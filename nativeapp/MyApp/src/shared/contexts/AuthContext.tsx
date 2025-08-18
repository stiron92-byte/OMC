// contexts/AuthContext.tsx
import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import httpClient, {
  httpAuth,
  setAuthContextLogout,
} from '../../lib/httpClient';
import { getDeviceInfo } from '../../utils/deviceInfo';

// 토큰 매니저 (AsyncStorage 기반)
class TokenManager {
  private static accessToken: string | null = null;
  private static refreshToken: string | null = null;
  private static userCode: string | null = null;
  private static tokenType: string | null = null;
  private static fcmToken: string | null = null;

  static async setTokens(
    accessToken: string,
    refreshToken?: string,
    userCode?: string,
    tokenType?: string,
  ) {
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

    try {
      await AsyncStorage.setItem('accessToken', accessToken);
      if (refreshToken) {
        await AsyncStorage.setItem('refreshToken', refreshToken);
      }
      if (userCode) {
        await AsyncStorage.setItem('userCode', userCode);
      }
      if (tokenType) {
        await AsyncStorage.setItem('tokenType', tokenType);
      }
    } catch (error) {
      console.error('토큰 저장 실패:', error);
    }
  }

  static async setFCMToken(fcmToken: string) {
    this.fcmToken = fcmToken;
    try {
      await AsyncStorage.setItem('fcmToken', fcmToken);
    } catch (error) {
      console.error('FCM 토큰 저장 실패:', error);
    }
  }

  static async setFCMDeviceId(deviceId: number) {
    try {
      await AsyncStorage.setItem('fcmDeviceId', deviceId.toString());
    } catch (error) {
      console.error('FCM 디바이스 ID 저장 실패:', error);
    }
  }

  static async getFCMDeviceId(): Promise<number | null> {
    try {
      const deviceId = await AsyncStorage.getItem('fcmDeviceId');
      return deviceId ? parseInt(deviceId) : null;
    } catch (error) {
      console.error('FCM 디바이스 ID 조회 실패:', error);
      return null;
    }
  }

  static async getFCMToken(): Promise<string | null> {
    if (this.fcmToken) {
      return this.fcmToken;
    }

    try {
      const token = await AsyncStorage.getItem('fcmToken');
      if (token) {
        this.fcmToken = token;
        return token;
      }
    } catch (error) {
      console.error('FCM 토큰 조회 실패:', error);
    }

    return null;
  }

  static async getAccessToken(): Promise<string | null> {
    if (this.accessToken) {
      return this.accessToken;
    }

    try {
      const token = await AsyncStorage.getItem('accessToken');
      if (token) {
        this.accessToken = token;
        return token;
      }
    } catch (error) {
      console.error('액세스 토큰 조회 실패:', error);
    }

    return null;
  }

  static async getRefreshToken(): Promise<string | null> {
    if (this.refreshToken) {
      return this.refreshToken;
    }

    try {
      const token = await AsyncStorage.getItem('refreshToken');
      if (token) {
        this.refreshToken = token;
        return token;
      }
    } catch (error) {
      console.error('리프레시 토큰 조회 실패:', error);
    }

    return null;
  }

  static async getUserCode(): Promise<string | null> {
    if (this.userCode) {
      return this.userCode;
    }

    try {
      const code = await AsyncStorage.getItem('userCode');
      if (code) {
        this.userCode = code;
        return code;
      }
    } catch (error) {
      console.error('사용자 코드 조회 실패:', error);
    }

    return null;
  }

  static async getTokenType(): Promise<string | null> {
    if (this.tokenType) {
      return this.tokenType;
    }

    try {
      const type = await AsyncStorage.getItem('tokenType');
      if (type) {
        this.tokenType = type;
        return type;
      }
    } catch (error) {
      console.error('토큰 타입 조회 실패:', error);
    }

    return null;
  }

  static async clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    this.userCode = null;
    this.tokenType = null;
    this.fcmToken = null;

    try {
      await AsyncStorage.multiRemove([
        'accessToken',
        'refreshToken',
        'userCode',
        'tokenType',
        'fcmToken',
        'fcmDeviceId',
      ]);
    } catch (error) {
      console.error('토큰 삭제 실패:', error);
    }
  }

  static async hasValidToken(): Promise<boolean> {
    const token = await this.getAccessToken();
    return token !== null;
  }

  static async getAuthData() {
    const accessToken = await this.getAccessToken();
    const refreshToken = await this.getRefreshToken();
    const userCode = await this.getUserCode();
    const tokenType = await this.getTokenType();
    const fcmToken = await this.getFCMToken();

    if (!accessToken) {
      return null;
    }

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
  userCode?: string;
  [key: string]: unknown;
}

interface LoginResponse {
  user?: User;
  id?: string;
  name?: string;
  nickname?: string;
  accessToken?: string;
  refreshToken?: string;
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
}

// 액션 타입
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User } }
  | { type: 'LOGIN_FAILURE'; payload: { attempts: number; locked?: boolean } }
  | { type: 'LOGOUT' }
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
        lockedUntil:
          newAttempts >= state.maxLoginAttempts
            ? Date.now() + 15 * 60 * 1000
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
  [key: string]: unknown;
}

// Context 생성
interface AuthContextType {
  state: AuthState;
  login: (credentials: {
    id: string;
    password: string;
    device_info?: string;
  }) => Promise<{
    success: boolean;
    user?: User;
    message?: string;
    error?: string;
    attempts?: number;
    maxAttempts?: number;
    locked?: boolean;
  }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  fetchUserInfo: (userCode: string) => Promise<UserInfoResponse>;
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

  // 유틸리티 함수들
  const isAccountLocked = useCallback(() => {
    return state.lockedUntil !== null && Date.now() < state.lockedUntil;
  }, [state.lockedUntil]);

  const getRemainingLockTime = useCallback(() => {
    return state.lockedUntil !== null && Date.now() < state.lockedUntil
      ? Math.ceil((state.lockedUntil - Date.now()) / 1000 / 60)
      : 0;
  }, [state.lockedUntil]);

  const getRemainingAttempts = useCallback(() => {
    return Math.max(0, state.maxLoginAttempts - state.loginAttempts);
  }, [state.maxLoginAttempts, state.loginAttempts]);

  // 로그아웃
  const logout = useCallback(async () => {
    try {
      // 1. 서버에 로그아웃 API 호출
      const refreshToken = await TokenManager.getRefreshToken();
      if (refreshToken) {
        try {
          console.log('🚪 로그아웃 API 호출 시작');
          await httpAuth.post('/api/v1/auth/logout', {
            refresh_token: refreshToken,
          });
          console.log('✅ 로그아웃 API 호출 성공');
        } catch (logoutError) {
          console.warn('⚠️ 로그아웃 API 호출 실패:', logoutError);
          // 서버 로그아웃 실패해도 로컬 로그아웃은 진행
        }
      } else {
        console.log('⚠️ 리프레시 토큰이 없습니다. 로컬 로그아웃만 진행');
      }

      // 2. FCM 토큰 제거 (기존 로직 유지)
      const deviceId = await TokenManager.getFCMDeviceId();
      if (deviceId) {
        try {
          await httpAuth.delete(`/api/v1/user-devices/${deviceId}`);
          console.log('✅ FCM 토큰 제거 성공');
        } catch (fcmError) {
          console.warn('⚠️ FCM 토큰 제거 실패:', fcmError);
        }
      }
    } catch (error) {
      console.warn(
        '로그아웃 처리 중 오류:',
        error instanceof Error ? error.message : '알 수 없는 오류',
      );
    }

    // 3. 로컬 상태 초기화 및 토큰 제거
    dispatch({ type: 'LOGOUT' });
    await TokenManager.clearTokens();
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

  // 유저정보 가져오기
  const fetchUserInfo = useCallback(async (userCode: string) => {
    try {
      console.log('🚀 유저정보 조회 시작 - userCode:', userCode);

      const response = await httpAuth.get(`/api/v1/users/userinfo/${userCode}`);

      console.log('✅ 유저정보 조회 성공:', response.data);

      // 상태 업데이트 제거 - 단순히 데이터만 반환
      return response.data;
    } catch (error) {
      console.error('❌ 유저정보 조회 실패:', error);
      throw error;
    }
  }, []);

  // 로그인
  const login = useCallback(
    async (credentials: {
      id: string;
      password: string;
      device_info?: string;
    }) => {
      // 계정 잠금 확인
      if (isAccountLocked()) {
        const remainingTime = getRemainingLockTime();
        return {
          success: false,
          error: `계정이 잠겨있습니다. ${remainingTime}분 후 다시 시도해주세요.`,
          locked: true,
        };
      }

      dispatch({ type: 'SET_LOADING', payload: true });

      try {
        // device_info가 없으면 실제 디바이스 정보 가져오기
        let deviceInfo = credentials.device_info;
        if (!deviceInfo) {
          console.log('📱 디바이스 정보가 없어서 자동으로 가져오는 중...');
          deviceInfo = await getDeviceInfo();
        }

        console.log('🚀 로그인 API 호출 시작');
        console.log('📤 로그인 요청 데이터:', {
          user_id: credentials.id,
          device_info: deviceInfo,
        });

        // 실제 로그인 API 호출
        const response = await httpClient.post('/api/v1/auth/login', {
          user_id: credentials.id,
          password: credentials.password,
          device_info: deviceInfo,
        });

        console.log('✅ 로그인 API 응답:', response);
        console.log('✅ 응답 데이터:', response.data);

        const loginData: LoginResponse = response.data;

        // 토큰 정보 추출
        const accessToken = loginData.accessToken || loginData.access_token;
        const refreshToken = loginData.refreshToken || loginData.refresh_token;
        const userCode = loginData.user_code;
        const tokenType = loginData.token_type;

        if (!accessToken) {
          throw new Error('액세스 토큰을 받지 못했습니다.');
        }

        // 토큰 먼저 저장 (유저정보 API 호출을 위해)
        await TokenManager.setTokens(
          accessToken,
          refreshToken,
          userCode,
          tokenType,
        );

        const user: User = {
          id: loginData.user?.id || loginData.id || credentials.id,
          name: loginData.user?.name || loginData.name || '사용자',
          nickname:
            loginData.user?.nickname || loginData.nickname || credentials.id,
          userCode: userCode,
        };

        // 기본 정보로 먼저 로그인 상태 설정
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });

        // 상세 사용자 정보 가져오기 (백그라운드에서)
        try {
          console.log('🔄 로그인 후 상세 사용자 정보 가져오기 시작...');
          const userDetailResponse = await fetchUserInfo(userCode || '');

          // 상세 정보로 사용자 상태 업데이트
          const updatedUser: User = {
            id: userDetailResponse.user_id || user.id,
            name:
              userDetailResponse.name ||
              userDetailResponse.user_name ||
              user.name,
            nickname:
              userDetailResponse.nickname ||
              userDetailResponse.user_nickname ||
              user.nickname,
            userCode: userCode,
            // 추가 정보들도 포함
            stage_info: userDetailResponse.stage_info,
            profile_photo_url: userDetailResponse.profile_photo_url,
            age: userDetailResponse.age,
            location: userDetailResponse.location,
            job: userDetailResponse.job,
          };

          console.log('✅ 상세 사용자 정보 업데이트:', updatedUser);
          dispatch({ type: 'LOGIN_SUCCESS', payload: { user: updatedUser } });
        } catch (userInfoError) {
          console.warn(
            '⚠️ 상세 사용자 정보 가져오기 실패 (기본 정보 유지):',
            userInfoError,
          );
          // 실패해도 로그인은 성공 상태 유지
        }

        startSessionTimer();

        return {
          success: true,
          user,
          message: loginData.message || `환영합니다, ${user.nickname}님!`,
        };
      } catch (error: any) {
        console.error('❌ 로그인 에러:', error);

        // 로그인 실패 시 토큰 정리
        await TokenManager.clearTokens();

        const newAttempts = state.loginAttempts + 1;
        dispatch({ type: 'LOGIN_FAILURE', payload: { attempts: newAttempts } });

        // 401 에러에 대한 사용자 친화적 메시지 처리
        let errorMessage = '로그인에 실패했습니다.';

        if (error.response?.status === 401) {
          errorMessage = '아이디나 패스워드가 일치하지 않습니다. 확인해주세요.';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.message) {
          errorMessage = error.message;
        }

        return {
          success: false,
          error: errorMessage,
          attempts: newAttempts,
          maxAttempts: state.maxLoginAttempts,
        };
      }
    },
    [
      state.loginAttempts,
      state.maxLoginAttempts,
      isAccountLocked,
      getRemainingLockTime,
      startSessionTimer,
      fetchUserInfo,
    ],
  );

  // 인증 확인
  const checkAuth = useCallback(async () => {
    const token = await TokenManager.getAccessToken();
    const userCode = await TokenManager.getUserCode();

    if (!token) {
      dispatch({ type: 'LOGOUT' });
      return false;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      let user: User;

      if (userCode) {
        try {
          const userInfo = await fetchUserInfo(userCode);
          user = {
            ...userInfo,
            id: userInfo.user_id || userInfo.id || 'unknown',
            name: userInfo.name || userInfo.user_name || '사용자',
            nickname: userInfo.nickname || userInfo.display_name || 'unknown',
            userCode: userCode,
          };
        } catch (userInfoError) {
          console.warn('⚠️ 유저정보 조회 실패, 기본 정보 사용:', userInfoError);
          user = {
            id: userCode,
            name: '사용자',
            nickname: userCode,
            userCode: userCode,
          };
        }
      } else {
        user = {
          id: 'unknown',
          name: '사용자',
          nickname: 'unknown',
          userCode: undefined,
        };
      }

      dispatch({ type: 'LOGIN_SUCCESS', payload: { user } });

      const timer = setTimeout(() => {
        logout();
      }, state.sessionTimeout);
      dispatch({ type: 'SET_SESSION_TIMER', payload: timer });

      return true;
    } catch (error) {
      console.error('❌ 인증 확인 실패:', error);
      dispatch({ type: 'LOGOUT' });
      await TokenManager.clearTokens();
      return false;
    }
  }, [fetchUserInfo, logout, state.sessionTimeout]);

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
    checkAuth,
    fetchUserInfo,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
    isAccountLocked,
    getRemainingLockTime,
    getRemainingAttempts,
  };

  // 페이지 로드 시 저장된 토큰 확인 및 인증 상태 복원
  useEffect(() => {
    // httpClient에 logout 함수 등록
    setAuthContextLogout(logout);

    const initializeAuth = async () => {
      const token = await TokenManager.getAccessToken();
      if (token) {
        console.log('🔄 앱 시작: 저장된 토큰 발견, 인증 상태 복원 시도');

        dispatch({ type: 'SET_LOADING', payload: true });

        try {
          await checkAuth();
          console.log('✅ 인증 상태 복원 완료');
        } catch (error) {
          console.error('🔄 인증 상태 복원 실패:', error);
          await TokenManager.clearTokens();
          dispatch({ type: 'LOGOUT' });
        } finally {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        console.log('🔄 앱 시작: 저장된 토큰 없음');
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initializeAuth();
  }, [checkAuth, logout]);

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

export const useLoginAttempts = () => {
  const { state, isAccountLocked, getRemainingLockTime, getRemainingAttempts } =
    useAuth();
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
    checkAuth,
    fetchUserInfo,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
  } = useAuth();

  return {
    login,
    logout,
    checkAuth,
    fetchUserInfo,
    startSessionTimer,
    extendSession,
    resetLoginAttempts,
    updateUser,
  };
};
