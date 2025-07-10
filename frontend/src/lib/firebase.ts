// lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported, MessagePayload } from 'firebase/messaging';

// Firebase 설정 (환경변수로 관리)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Firebase 앱 초기화
const app = initializeApp(firebaseConfig);

// FCM 초기화 함수
export const initializeFirebaseMessaging = async () => {
  try {
    // FCM 지원 여부 확인
    const supported = await isSupported();
    if (!supported) {
      console.warn('FCM이 지원되지 않는 브라우저입니다.');
      return null;
    }

    // 서비스 워커 등록 확인
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      console.log('Service Worker 등록 성공:', registration);
    }

    // 메시징 객체 가져오기
    const messaging = getMessaging(app);
    return messaging;
  } catch (error) {
    console.error('Firebase 초기화 오류:', error);
    return null;
  }
};

// FCM 토큰 가져오기
export const getFCMToken = async () => {
  try {
    const messaging = await initializeFirebaseMessaging();
    if (!messaging) {
      console.warn('FCM 초기화 실패');
      return null;
    }

    // VAPID 키 (Firebase 콘솔에서 생성)
    const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
    if (!vapidKey) {
      console.error('VAPID 키가 설정되지 않았습니다.');
      return null;
    }

    // 알림 권한 요청
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.warn('알림 권한이 허용되지 않았습니다.');
      return null;
    }

    // FCM 토큰 가져오기
    const token = await getToken(messaging, {
      vapidKey: vapidKey,
    });

    if (token) {
      console.log('FCM 토큰 생성 성공:', token);
      return token;
    } else {
      console.warn('FCM 토큰 생성 실패');
      return null;
    }
  } catch (error) {
    console.error('FCM 토큰 가져오기 오류:', error);
    return null;
  }
};

// 포그라운드 메시지 리스너
export const setupForegroundMessageListener = (callback: (payload: MessagePayload) => void) => {
  initializeFirebaseMessaging().then((messaging) => {
    if (messaging) {
      onMessage(messaging, (payload) => {
        console.log('포그라운드 메시지 수신:', payload);
        callback(payload);
      });
    }
  });
};

// 알림 권한 상태 확인
export const checkNotificationPermission = () => {
  if (typeof window === 'undefined') return 'unavailable';
  
  if (!('Notification' in window)) {
    return 'unavailable';
  }

  return Notification.permission;
};

// 알림 권한 요청
export const requestNotificationPermission = async () => {
  if (typeof window === 'undefined') return false;
  
  if (!('Notification' in window)) {
    console.warn('이 브라우저는 알림을 지원하지 않습니다.');
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === 'granted';
};

export default app; 