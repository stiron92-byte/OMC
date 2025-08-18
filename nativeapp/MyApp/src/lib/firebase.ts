// src/lib/firebase.ts - React Native Firebase 명시적 초기화 (웹 방식 모방)
import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import { getApps, initializeApp } from '@react-native-firebase/app';

// 알림 권한 상태 타입
type NotificationPermission = 'granted' | 'denied' | 'default';

// Firebase 앱 인스턴스
let firebaseApp: any = null;

// Firebase 명시적 초기화 함수 (웹 방식 모방) - 실제 연동 모드
export const initializeFirebase = async (): Promise<boolean> => {
  console.log('🔥🔥🔥 === Firebase 초기화 함수 진입 === 🔥🔥🔥');

  try {
    console.log('🔥 Firebase 명시적 초기화 시작 (실제 연동)');

    // 플랫폼별 로그
    if (Platform.OS === 'ios') {
      console.log('📱 iOS Firebase 명시적 초기화');
    } else if (Platform.OS === 'android') {
      console.log('🤖 Android Firebase 명시적 초기화');
    }

    // Firebase 앱이 이미 초기화되어 있는지 확인
    if (firebaseApp) {
      console.log('✅ Firebase 앱이 이미 초기화됨:', firebaseApp.name);
      return true;
    }

    // 기존 앱들 확인
    console.log('📊 Firebase 앱 상태 확인 중...');
    const apps = getApps();
    console.log('📊 현재 Firebase 앱 수:', apps.length);

    if (apps.length > 0) {
      console.log('📱 기존 Firebase 앱들:');
      apps.forEach((app, index) => {
        console.log(`  ${index + 1}. ${app.name} (${app.options.projectId})`);
      });

      // 기존 앱이 있으면 사용
      firebaseApp = apps[0];
      console.log('✅ 기존 Firebase 앱 사용:', firebaseApp.name);

      // Messaging 서비스 확인
      try {
        messaging();
        console.log('📱 Firebase Messaging 인스턴스 확인 완료');
        return true;
      } catch (messagingError) {
        console.warn(
          '⚠️ Firebase Messaging 인스턴스 확인 실패:',
          messagingError,
        );
        return false;
      }
    }

    // 앱이 없으면 바로 수동 초기화 시도
    console.log('📱 Firebase 앱이 없음 - 수동 초기화 시작');

    try {
      console.log('🔧 Firebase 수동 초기화 시도...');

      // Firebase 수동 초기화 설정
      const firebaseConfig = {
        apiKey:
          Platform.OS === 'android'
            ? 'AIzaSyC36F4QlH7IJ2adl8VwDOY6HZdKBM_Aif4' // Android: senior-dating-test-app
            : 'AIzaSyDq4O5zjw9Ro1VCTEBMtMcYrL4suDm4B08', // iOS: k-official (업데이트됨)
        authDomain:
          Platform.OS === 'android'
            ? 'senior-dating-test-app.firebaseapp.com'
            : 'k-official.firebaseapp.com', // iOS: k-official (업데이트됨)
        projectId:
          Platform.OS === 'android'
            ? 'senior-dating-test-app' // Android 프로젝트 ID
            : 'k-official', // iOS 프로젝트 ID (업데이트됨)
        appId:
          Platform.OS === 'android'
            ? '1:698554637191:android:127d47b63f4f3236169122' // Android 앱 ID
            : '1:137940041186:ios:fead7ac2d3b3b9f8638dbb', // iOS 앱 ID (업데이트됨)
        messagingSenderId:
          Platform.OS === 'android'
            ? '698554637191' // Android Sender ID
            : '137940041186', // iOS Sender ID (업데이트됨)
        projectNumber:
          Platform.OS === 'android'
            ? '698554637191' // Android Project Number
            : '137940041186', // iOS Project Number (업데이트됨)
        storageBucket:
          Platform.OS === 'android'
            ? 'senior-dating-test-app.firebasestorage.app'
            : 'k-official.firebasestorage.app', // iOS Storage Bucket (업데이트됨)
      };

      console.log('🔧 Firebase 설정:', firebaseConfig);
      firebaseApp = initializeApp(firebaseConfig);
      console.log('✅ Firebase 수동 초기화 성공:', firebaseApp.name);

      // Messaging 서비스 확인
      console.log('📱 Firebase Messaging 인스턴스 확인 시도...');
      messaging();
      console.log('📱 Firebase Messaging 인스턴스 확인 완료');
      return true;
    } catch (manualError) {
      console.error('❌ Firebase 수동 초기화 실패:', manualError);
      console.error('❌ manualError.message:', (manualError as any)?.message);
      console.error('❌ manualError.code:', (manualError as any)?.code);

      // 마지막 시도: 1초 대기 후 기본 앱 확인
      console.log('⏱️ 1초 대기 후 기본 앱 확인 시도...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      try {
        const retryApps = getApps();
        if (retryApps.length > 0) {
          firebaseApp = retryApps[0];
          console.log('✅ 대기 후 Firebase 앱 발견:', firebaseApp.name);
          messaging();
          console.log('📱 Firebase Messaging 인스턴스 확인 완료');
          return true;
        } else {
          console.error('❌ 대기 후에도 Firebase 앱 없음');
          return false;
        }
      } catch (finalError) {
        console.error('❌ 최종 Firebase 확인도 실패:', finalError);
        return false;
      }
    }
  } catch (error) {
    console.error('❌❌❌ Firebase 초기화 함수 전체 에러 ❌❌❌');
    console.error('❌ error:', error);
    console.error('❌ error.message:', (error as any)?.message);
    console.error('❌ error.code:', (error as any)?.code);
    console.error('❌ error.stack:', (error as any)?.stack);
    return false;
  }
};

// Android 알림 권한 요청 (Android 13+)
const requestAndroidNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }

  try {
    console.log('🤖 Android 알림 권한 요청 시작...');

    // Android 13+ (API level 33+)에서는 POST_NOTIFICATIONS 권한이 필요
    if (Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: '알림 권한 요청',
          message: '중요한 알림을 받기 위해 알림 권한이 필요합니다.',
          buttonNegative: '거부',
          buttonPositive: '허용',
        },
      );

      console.log('📋 Android 알림 권한 결과:', granted);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }

    // Android 12 이하에서는 권한이 자동으로 허용됨
    console.log('📱 Android 12 이하 - 알림 권한 자동 허용');
    return true;
  } catch (error) {
    console.error('❌ Android 알림 권한 요청 실패:', error);
    return false;
  }
};

// FCM 알림 권한 확인 - 수정된 버전
export const checkNotificationPermission =
  async (): Promise<NotificationPermission> => {
    try {
      console.log('🔐 FCM 알림 권한 확인 중...');

      // Android 시스템 권한 먼저 확인
      if (Platform.OS === 'android') {
        const androidPermission = await requestAndroidNotificationPermission();
        if (!androidPermission) {
          console.log('❌ Android 시스템 알림 권한 거부됨');
          return 'denied';
        }
      }

      const authStatus = await messaging().hasPermission();
      console.log('📋 현재 FCM 권한 상태 (raw):', authStatus);
      console.log('📋 authStatus 타입:', typeof authStatus);

      // iOS에서 가능한 모든 값들을 체크
      // -1: NOT_DETERMINED, 0: DENIED, 1: AUTHORIZED, 2: PROVISIONAL
      if (authStatus === 1 || authStatus === 2) {
        // AUTHORIZED(1) || PROVISIONAL(2)
        console.log('✅ FCM 권한 있음 (AUTHORIZED 또는 PROVISIONAL)');
        return 'granted';
      } else if (authStatus === 0) {
        // DENIED(0)
        console.log('❌ FCM 권한 거부됨 (DENIED)');
        return 'denied';
      } else if (authStatus === -1) {
        // NOT_DETERMINED(-1)
        console.log('❓ FCM 권한 미결정 (NOT_DETERMINED)');
        return 'default';
      } else {
        console.log('❓ FCM 권한 알 수 없는 상태:', authStatus);
        // 알 수 없는 상태일 때는 토큰 요청을 시도해서 실제로 권한이 있는지 확인
        try {
          const testToken = await messaging().getToken();
          if (testToken) {
            console.log('✅ 토큰 획득 가능 - 권한 있음으로 판단');
            return 'granted';
          }
        } catch (tokenError) {
          console.log('❌ 토큰 획득 불가 - 권한 없음으로 판단');
        }
        return 'default';
      }
    } catch (error) {
      console.warn('⚠️ FCM 권한 확인 실패 (앱은 계속 작동):', error);
      return 'denied';
    }
  };

// FCM 알림 권한 요청 - 수정된 버전
export const requestNotificationPermission = async (): Promise<boolean> => {
  try {
    console.log('🔐 FCM 알림 권한 요청 시작...');

    // Android 시스템 권한 먼저 요청
    if (Platform.OS === 'android') {
      const androidPermission = await requestAndroidNotificationPermission();
      if (!androidPermission) {
        console.log('❌ Android 시스템 알림 권한 거부됨');
        return false;
      }
      console.log('✅ Android 시스템 알림 권한 허용됨');
    }

    // FCM 권한 요청
    const authStatus = await messaging().requestPermission({
      alert: true,
      announcement: false,
      badge: true,
      carPlay: false,
      provisional: false,
      sound: true,
    });

    console.log('📋 FCM 권한 요청 결과 (raw):', authStatus);

    // 직접 숫자로 비교 (AuthorizationStatus enum 대신)
    const enabled = authStatus === 1 || authStatus === 2; // AUTHORIZED(1) || PROVISIONAL(2)

    if (enabled) {
      console.log('✅ FCM 권한 요청 성공!');

      // iOS에서만 필요한 경우 registerDeviceForRemoteMessages 호출
      if (Platform.OS === 'ios') {
        try {
          await messaging().registerDeviceForRemoteMessages();
          console.log('✅ iOS 원격 메시지 등록 완료');
        } catch (registerError) {
          console.warn(
            '⚠️ iOS 원격 메시지 등록 실패 (무시하고 진행):',
            registerError,
          );
        }
      }
    } else {
      console.log('❌ FCM 권한 요청 실패');
    }

    return enabled;
  } catch (error) {
    console.warn('⚠️ FCM 권한 요청 실패 (앱은 계속 작동):', error);
    return false;
  }
};

// FCM 토큰 가져오기 - 최신 modular API
export const getFCMToken = async (): Promise<string | null> => {
  try {
    console.log('🎯 FCM 토큰 발급 시작...');

    // 1단계: 권한 확인
    const permission = await checkNotificationPermission();
    console.log('📋 현재 권한 상태:', permission);

    // 2단계: 권한이 없으면 요청
    if (permission !== 'granted') {
      console.log('🔐 권한이 없어서 권한 요청 중...');
      const granted = await requestNotificationPermission();
      if (!granted) {
        console.log('❌ 권한 요청 실패 - FCM 토큰 발급 불가');
        return null;
      }
    }

    // 3단계: FCM 토큰 발급
    console.log('🎯 FCM 토큰 발급 시도 중...');
    const token = await messaging().getToken();

    if (token) {
      console.log('✅ FCM 토큰 발급 성공!');
      console.log('🔑 토큰 (처음 50자):', token.substring(0, 50) + '...');
      return token;
    } else {
      console.log('❌ FCM 토큰 발급 실패 - 토큰이 null');
      return null;
    }
  } catch (error) {
    console.error('❌ FCM 토큰 발급 실패 (앱은 계속 작동):', error);
    console.error('❌ error.message:', (error as any)?.message);
    console.error('❌ error.code:', (error as any)?.code);
    return null;
  }
};

// 포그라운드 메시지 리스너 설정
export const setupForegroundMessageListener = (): (() => void) => {
  console.log('📱 포그라운드 메시지 리스너 설정');

  const unsubscribe = messaging().onMessage(async remoteMessage => {
    console.log('📥 포그라운드 메시지 수신:', remoteMessage);

    // 여기서 커스텀 알림 표시 로직 추가 가능
    if (remoteMessage.notification) {
      const { title, body } = remoteMessage.notification;
      console.log('알림 제목:', title);
      console.log('알림 내용:', body);

      // TODO: 인앱 알림 표시 로직 추가
    }
  });

  return unsubscribe;
};

// 백그라운드 메시지 핸들러 설정
export const setupBackgroundMessageHandler = () => {
  console.log('📥 백그라운드 메시지 핸들러 설정');

  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('📥 백그라운드 메시지 수신:', remoteMessage);

    // 백그라운드에서 받은 메시지 처리
    // 데이터를 AsyncStorage에 저장하거나 다른 처리 가능
  });
};

// 알림 탭 이벤트 리스너 설정 (앱이 백그라운드/종료 상태에서 알림 탭)
export const setupNotificationOpenedListener = (
  callback: (remoteMessage: any) => void,
): (() => void) => {
  console.log('📱 알림 탭 이벤트 리스너 설정');

  // 앱이 백그라운드에서 알림을 탭했을 때
  const unsubscribe = messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('📱 백그라운드에서 알림 탭:', remoteMessage);
    callback(remoteMessage);
  });

  // 앱이 종료된 상태에서 알림을 탭했을 때 (앱 시작 시 한 번 확인)
  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage) {
        console.log('📱 종료 상태에서 알림 탭으로 앱 시작:', remoteMessage);
        callback(remoteMessage);
      }
    });

  return unsubscribe;
};

// 토큰 새로고침 리스너 설정
export const setupTokenRefreshListener = (
  callback: (token: string) => void,
): (() => void) => {
  console.log('🔔 토큰 새로고침 리스너 설정');

  const unsubscribe = messaging().onTokenRefresh(token => {
    console.log('🔄 FCM 토큰 새로고침됨:', token);
    callback(token);
  });

  return unsubscribe;
};

// Firebase 메시징 인스턴스 export
export { messaging };
export default messaging;
