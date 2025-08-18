// src/providers/FCMProvider.tsx - React Native FCM Provider
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  initializeFirebase,
  getFCMToken,
  requestNotificationPermission,
  checkNotificationPermission,
  setupForegroundMessageListener,
  setupNotificationOpenedListener,
  setupTokenRefreshListener,
  setupBackgroundMessageHandler,
} from '../lib/firebase';
import { httpAuth } from '../lib/httpClient';

// 디바이스 ID 생성 함수
const generateDeviceId = async (): Promise<string> => {
  try {
    let deviceId = await AsyncStorage.getItem('deviceId');
    if (!deviceId) {
      // 고유한 디바이스 ID 생성 (타임스탬프 + 랜덤)
      deviceId = `${Platform.OS}_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      await AsyncStorage.setItem('deviceId', deviceId);
      console.log('🆔 새로운 디바이스 ID 생성:', deviceId);
    }
    return deviceId;
  } catch (error) {
    console.error('❌ 디바이스 ID 생성/로드 실패:', error);
    return `${Platform.OS}_fallback_${Date.now()}`;
  }
};

// FCM Context 타입 정의
interface FCMContextType {
  fcmToken: string | null;
  isInitialized: boolean;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  refreshToken: () => Promise<void>;
}

// FCM Context 생성
const FCMContext = createContext<FCMContextType | undefined>(undefined);

// FCM Provider Props
interface FCMProviderProps {
  children: ReactNode;
}

// FCM Provider 컴포넌트
export const FCMProvider: React.FC<FCMProviderProps> = ({ children }) => {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  // FCM 토큰을 서버에 등록하는 함수
  const registerTokenToServer = async (token: string) => {
    try {
      console.log('📤 FCM 토큰 서버 등록 시작:', token);

      // 디바이스 정보 수집
      const deviceInfo = {
        device_id: await generateDeviceId(),
        fcm_token: token,
        os_type: Platform.OS, // 현재 플랫폼 (ios/android)
        app_version: '1.0.0', // 앱 버전 (필요시 package.json에서 가져올 수 있음)
      };

      console.log('📋 전송할 디바이스 정보:', deviceInfo);

      await httpAuth.post('/api/v1/user-devices/register', deviceInfo);

      console.log('✅ FCM 토큰 서버 등록 완료');
    } catch (error) {
      console.error('❌ FCM 토큰 서버 등록 실패:', error);
      console.error('❌ 에러 상세:', error?.response?.data || error?.message);
    }
  };

  // FCM 토큰을 서버에서 제거하는 함수
  const unregisterTokenFromServer = async (token: string) => {
    try {
      console.log('🗑️ FCM 토큰 서버 제거 시작:', token);

      await httpAuth.post('/api/v1/fcm/unregister', {
        fcm_token: token,
      });

      console.log('✅ FCM 토큰 서버 제거 완료');
    } catch (error) {
      console.error('❌ FCM 토큰 서버 제거 실패:', error);
    }
  };

  // FCM 토큰 새로고침
  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      console.log('🔄 FCM 토큰 새로고침 시작');

      // 기존 토큰 제거
      if (fcmToken) {
        await unregisterTokenFromServer(fcmToken);
      }

      // 새 토큰 요청
      const newToken = await getFCMToken();
      if (newToken) {
        setFcmToken(newToken);
        await AsyncStorage.setItem('fcmToken', newToken);
        await registerTokenToServer(newToken);
        console.log('✅ FCM 토큰 새로고침 완료:', newToken);
      }
    } catch (error) {
      console.error('❌ FCM 토큰 새로고침 실패:', error);
    }
  }, [fcmToken]);

  // 알림 권한 요청
  const requestPermission = async (): Promise<boolean> => {
    try {
      console.log('🔔 알림 권한 요청 시작');
      const permission = await requestNotificationPermission();
      const granted = permission === 'granted';
      setHasPermission(granted);

      if (granted) {
        console.log('✅ 알림 권한 허용');
        // 권한이 허용되면 토큰 요청
        await refreshToken();
      } else {
        console.log('❌ 알림 권한 거부');
      }

      return granted;
    } catch (error) {
      console.error('❌ 알림 권한 요청 실패:', error);
      return false;
    }
  };

  // 알림 클릭 처리
  const handleNotificationClick = (remoteMessage: any) => {
    console.log('🔔 알림 클릭됨:', remoteMessage);

    // 여기에 알림 클릭 시 처리할 로직 추가
    if (remoteMessage?.data?.screen) {
      // 특정 화면으로 네비게이션
      console.log('📱 화면 이동:', remoteMessage.data.screen);
    }
  };

  // FCM 초기화 - 안전 모드 (에러 발생해도 앱은 계속 작동)
  useEffect(() => {
    let isMounted = true;

    const initializeFCM = async () => {
      console.log('🔥 FCM Provider 안전 모드 초기화 시작');
      console.log('🛡️ Firebase 에러가 발생해도 앱은 계속 작동합니다');

      try {
        // 1단계: Firebase 초기화 시도
        console.log('🚀 Firebase 초기화 단계 시작...');

        let firebaseInitialized = false;
        console.log('🔥 initializeFirebase() 함수 호출 시작...');
        try {
          const result = await initializeFirebase();
          console.log('🔥 initializeFirebase() 함수 호출 완료, 결과:', result);
          if (result) {
            firebaseInitialized = true;
            console.log('✅ Firebase 초기화 성공!');
          } else {
            console.warn('⚠️ Firebase 초기화 실패 - 기본 모드로 진행');
          }
        } catch (firebaseError) {
          console.error(
            '❌ Firebase 초기화 에러 - 기본 모드로 진행:',
            firebaseError,
          );
          console.error('❌ firebaseError.message:', firebaseError?.message);
          console.error('❌ firebaseError.code:', firebaseError?.code);
        }

        // 2단계: 저장된 토큰 로드 (Firebase 없어도 가능)
        try {
          console.log('💾 저장된 FCM 토큰 확인 중...');
          const savedToken = await AsyncStorage.getItem('fcmToken');
          if (savedToken) {
            console.log(
              '✅ 저장된 FCM 토큰 발견:',
              savedToken.substring(0, 20) + '...',
            );
            setFcmToken(savedToken);
          }
        } catch (tokenError) {
          console.warn('⚠️ 저장된 토큰 확인 실패 (무시하고 진행):', tokenError);
        }

        // 3단계: 알림 권한 상태 확인 (Firebase 사용 가능한 경우만)
        if (firebaseInitialized) {
          try {
            console.log('🔐 알림 권한 상태 확인 중...');
            const permissionResult = await checkNotificationPermission();
            console.log('🔐 권한 확인 결과:', permissionResult);
            
            if (permissionResult === 'granted') {
              console.log('✅ 알림 권한 있음 - hasPermission을 true로 설정');
              if (isMounted) setHasPermission(true);
            } else {
              console.log('❌ 알림 권한 없음 - hasPermission을 false로 설정');
              if (isMounted) setHasPermission(false);
            }
          } catch (permissionError) {
            console.warn('⚠️ 권한 확인 실패 (무시하고 진행):', permissionError);
            if (isMounted) setHasPermission(false);
          }
          
          // 4단계: FCM 토큰 새로 요청 (Firebase 사용 가능한 경우만)
          try {
            console.log('🎯 새로운 FCM 토큰 요청 중...');
            const newToken = await getFCMToken();
            if (newToken) {
              console.log(
                '🆕 새로운 FCM 토큰 획득:',
                newToken.substring(0, 20) + '...',
              );
              if (isMounted) setFcmToken(newToken);
              await AsyncStorage.setItem('fcmToken', newToken);

              // 서버에 새 토큰 등록
              try {
                await registerTokenToServer(newToken);
              } catch (serverError) {
                console.warn(
                  '⚠️ 서버 토큰 등록 실패 (무시하고 진행):',
                  serverError,
                );
              }
            }
          } catch (newTokenError) {
            console.warn(
              '⚠️ 새 토큰 요청 실패 (무시하고 진행):',
              newTokenError,
            );
          }
        } else {
          console.log('📱 Firebase 없이 기본 모드로 실행');
        }

        // 4단계: FCM 리스너 설정 (Firebase 사용 가능한 경우만)
        if (firebaseInitialized) {
          try {
            console.log('📱 FCM 리스너 설정 시작...');

            const unsubscribeForeground = setupForegroundMessageListener();
            const unsubscribeNotificationClick =
              setupNotificationOpenedListener(handleNotificationClick);
            const unsubscribeTokenRefresh = setupTokenRefreshListener(
              async newToken => {
                console.log(
                  '🆕 FCM 토큰 자동 새로고침 감지:',
                  newToken.substring(0, 20) + '...',
                );
                try {
                  await refreshToken();
                } catch (refreshError) {
                  console.warn(
                    '⚠️ 토큰 새로고침 실패 (무시하고 진행):',
                    refreshError,
                  );
                }
              });

            setupBackgroundMessageHandler();

            console.log('✅ 모든 FCM 리스너 설정 완료!');

            // 정리 함수 반환
            return () => {
              try {
                console.log('🧹 FCM 리스너 정리 중...');
                unsubscribeForeground();
                unsubscribeNotificationClick();
                unsubscribeTokenRefresh();
              } catch (cleanupError) {
                console.warn('⚠️ FCM 리스너 정리 실패 (무시):', cleanupError);
              }
            };

          } catch (listenerError) {
            console.warn(
              '⚠️ FCM 리스너 설정 실패 - 기본 모드로 진행:',
              listenerError,
            );
          }
        } else {
          console.log('📱 Firebase 리스너 없이 기본 모드로 실행');
        }

      } catch (error) {
        console.warn(
          '⚠️ FCM Provider 초기화 중 예상치 못한 오류 - 기본 모드로 진행:',
          error,
        );
      } finally {
        // 어떤 에러가 발생해도 반드시 초기화 완료로 설정
        setIsInitialized(true);
        console.log('🎉 FCM Provider 초기화 완료 (안전 모드)!');
        console.log('✅ 앱이 정상적으로 작동합니다');
      }
    };

    // FCM 초기화 실행 (에러가 발생해도 앱은 계속 작동)
    initializeFCM().catch(error => {
      console.warn('⚠️ FCM 초기화 최종 에러 - 앱은 계속 작동:', error);
      setIsInitialized(true); // 최후 안전장치
    });
  }, [refreshToken]);

  // Context 값
  const contextValue: FCMContextType = {
    fcmToken,
    isInitialized,
    hasPermission,
    requestPermission,
    refreshToken,
  };

  return (
    <FCMContext.Provider value={contextValue}>{children}</FCMContext.Provider>
  );
};

// FCM Hook
export const useFCM = (): FCMContextType => {
  const context = useContext(FCMContext);
  if (context === undefined) {
    throw new Error('useFCM must be used within a FCMProvider');
  }
  return context;
};

export default FCMProvider;