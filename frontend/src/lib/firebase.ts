// lib/firebase.ts - 최신 Firebase v11+ 방식 (JSON 설정 지원)
import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  getMessaging, 
  getToken, 
  onMessage, 
  MessagePayload,
  isSupported,
  Messaging
} from 'firebase/messaging';
import { getAnalytics, Analytics } from 'firebase/analytics';

// Firebase 설정 타입
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

// 알림 클릭 데이터 타입
interface NotificationClickData {
  url?: string;
  data?: Record<string, unknown>;
  action?: string;
}

// Firebase 설정 로딩 함수
async function loadFirebaseConfig(): Promise<FirebaseConfig> {
  // 1. Firebase App Hosting 자동 설정 확인 (최신 방식)
  if (typeof window !== 'undefined' && process.env.FIREBASE_WEBAPP_CONFIG) {
    try {
      return JSON.parse(process.env.FIREBASE_WEBAPP_CONFIG);
    } catch (error) {
      console.warn('FIREBASE_WEBAPP_CONFIG 파싱 실패:', error);
    }
  }

  // 2. JSON 설정 파일 로딩 (권장 방식)
  try {
    const response = await fetch('/firebase-config.json');
    if (response.ok) {
      const config = await response.json();
      console.log('📝 JSON 파일에서 Firebase 설정 로드');
      return config;
    }
  } catch (error) {
    console.warn('JSON 설정 파일 로딩 실패:', error);
  }

  // 3. 환경변수 폴백 (기존 방식)
  const envConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
  };

  // 필수 필드 확인
  if (!envConfig.projectId) {
    throw new Error('Firebase 설정이 완료되지 않았습니다. firebase-config.json 파일을 확인하거나 환경변수를 설정하세요.');
  }

  console.log('📝 환경변수에서 Firebase 설정 로드');
  return envConfig;
}

// Firebase 앱 초기화 (지연 로딩)
let app: FirebaseApp | null = null;
let messaging: Messaging | null = null;
let analytics: Analytics | null = null;

// Firebase 앱 초기화 함수
export const initializeFirebaseApp = async (): Promise<FirebaseApp> => {
  if (app) return app;

  try {
    const config = await loadFirebaseConfig();
    app = initializeApp(config);
    
    // Analytics 초기화 (브라우저 환경에서만)
    if (typeof window !== 'undefined') {
      try {
        analytics = getAnalytics(app);
        console.log('📊 Firebase Analytics 초기화 완료');
      } catch (error) {
        console.warn('⚠️ Analytics 초기화 실패 (개발 환경일 수 있음):', error);
      }
    }
    
    console.log('🔥 Firebase 앱 초기화 완료:', config.projectId);
    return app;
  } catch (error) {
    console.error('❌ Firebase 앱 초기화 실패:', error);
    throw error;
  }
};

// 메시징 초기화 (비동기)
export const initializeMessaging = async (): Promise<Messaging | null> => {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const supported = await isSupported();
      if (supported) {
        const firebaseApp = await initializeFirebaseApp();
        messaging = getMessaging(firebaseApp);
        return messaging;
      }
    } catch (error) {
      console.error('Firebase 메시징 초기화 실패:', error);
    }
  }
  return null;
};

// 알림 권한 확인
export const checkNotificationPermission = (): NotificationPermission => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'default';
  }
  return Notification.permission;
};

// 알림 권한 요청
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  
  try {
    const permission = await Notification.requestPermission();
    console.log('알림 권한 상태:', permission);
    return permission;
  } catch (error) {
    console.error('알림 권한 요청 실패:', error);
    return 'denied';
  }
};

// 서비스 워커 등록 (개선된 버전)
export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    // 기존 등록 확인
    let registration = await navigator.serviceWorker.getRegistration('/');
    
    if (!registration) {
      // 새로 등록
      registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
        scope: '/',
        updateViaCache: 'none' // 캐시 무시
      });
      
      console.log('✅ 서비스 워커 등록 완료:', registration);
    }

    // 서비스 워커 준비 대기
    await navigator.serviceWorker.ready;
    
    // 서비스 워커와 통신 채널 설정
    setupServiceWorkerCommunication();
    
    return registration;
  } catch (error) {
    console.error('❌ 서비스 워커 등록 실패:', error);
    return null;
  }
};

// 서비스 워커 통신 설정
const setupServiceWorkerCommunication = () => {
  if (typeof window === 'undefined') return;

  // BroadcastChannel 설정
  try {
    const channel = new BroadcastChannel('fcm-notification-channel');
    
    channel.addEventListener('message', (event) => {
      console.log('📨 서비스 워커로부터 메시지 수신:', event.data);
      
      if (event.data.type === 'NOTIFICATION_CLICKED') {
        // 알림 클릭 이벤트 처리
        const customEvent = new CustomEvent('fcm-notification-clicked', {
          detail: event.data
        });
        window.dispatchEvent(customEvent);
      }
    });
  } catch (error) {
    console.warn('BroadcastChannel 설정 실패:', error);
  }
};

// FCM 토큰 가져오기 (개선된 버전)
export const getFCMToken = async (): Promise<string | null> => {
  try {
    // 메시징 초기화
    const messagingInstance = await initializeMessaging();
    if (!messagingInstance) {
      console.warn('메시징 초기화 실패');
      return null;
    }

    // 권한 확인
    const permission = checkNotificationPermission();
    if (permission !== 'granted') {
      console.warn('알림 권한이 허용되지 않음:', permission);
      return null;
    }

    // 서비스 워커 등록
    const registration = await registerServiceWorker();
    if (!registration) {
      console.warn('서비스 워커 등록 실패');
      return null;
    }

    // VAPID 키 확인
    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
    if (!vapidKey) {
      console.error('VAPID 키가 설정되지 않음');
      return null;
    }

    // 토큰 가져오기
    const token = await getToken(messagingInstance, {
      vapidKey,
      serviceWorkerRegistration: registration
    });

    if (token) {
      console.log('✅ FCM 토큰 생성 성공:', token);
      return token;
    } else {
      console.warn('⚠️ FCM 토큰 생성 실패');
      return null;
    }
  } catch (error) {
    console.error('❌ FCM 토큰 가져오기 실패:', error);
    return null;
  }
};

// 포그라운드 메시지 리스너 설정
export const setupForegroundMessageListener = async (
  onMessageCallback: (payload: MessagePayload) => void
): Promise<(() => void) | null> => {
  try {
    const messagingInstance = await initializeMessaging();
    if (!messagingInstance) {
      return null;
    }

    console.log('📱 포그라운드 메시지 리스너 설정');
    
    // 메시지 리스너 설정
    const unsubscribe = onMessage(messagingInstance, (payload) => {
      console.log('📥 포그라운드 메시지 수신:', payload);
      
      // Analytics 이벤트 기록
      logFCMEvent('message_received', {
        message_id: payload.messageId,
        notification_title: payload.notification?.title,
        data: payload.data
      });
      
      // 커스텀 알림 표시 (브라우저 알림 대신)
      if (payload.notification) {
        const { title, body } = payload.notification;
        
        // 브라우저 알림 표시
        if (Notification.permission === 'granted') {
          new Notification(title || '새 알림', {
            body: body || '새로운 메시지가 도착했습니다.',
            icon: '/icon-192x192.png',
            badge: '/badge-72x72.png',
            tag: 'fcm-foreground',
            requireInteraction: false,
            silent: false
          });
        }
      }
      
      onMessageCallback(payload);
    });

    return unsubscribe;
  } catch (error) {
    console.error('포그라운드 메시지 리스너 설정 실패:', error);
    return null;
  }
};

// Analytics 함수들
export const getAnalyticsInstance = (): Analytics | null => {
  return analytics;
};

export const logEvent = (eventName: string, eventParameters?: Record<string, any>) => {
  if (analytics && typeof window !== 'undefined') {
    try {
      import('firebase/analytics').then(({ logEvent: firebaseLogEvent }) => {
        firebaseLogEvent(analytics!, eventName, eventParameters);
        console.log('📊 Analytics 이벤트 기록:', eventName, eventParameters);
      });
    } catch (error) {
      console.warn('⚠️ Analytics 이벤트 기록 실패:', error);
    }
  }
};

// FCM 관련 Analytics 이벤트
export const logFCMEvent = (eventType: 'message_received' | 'notification_opened', data?: any) => {
  logEvent('fcm_' + eventType, {
    timestamp: new Date().toISOString(),
    ...data
  });
};

// 토큰 새로고침
export const refreshFCMToken = async (): Promise<string | null> => {
  console.log('🔄 FCM 토큰 새로고침 시도');
  return getFCMToken();
};

// 알림 클릭 이벤트 리스너 설정
export const setupNotificationClickListener = (
  callback: (data: NotificationClickData) => void
): (() => void) => {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleNotificationClick = (event: CustomEvent<NotificationClickData>) => {
    callback(event.detail);
  };

  window.addEventListener('fcm-notification-clicked', handleNotificationClick as EventListener);
  
  return () => {
    window.removeEventListener('fcm-notification-clicked', handleNotificationClick as EventListener);
  };
};

// Firebase 앱과 메시징 인스턴스 export
export { messaging };
export const getFirebaseApp = () => app; 