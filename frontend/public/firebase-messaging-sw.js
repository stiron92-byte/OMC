// public/firebase-messaging-sw.js
/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Firebase 설정 (Firebase Console에서 가져온 실제 값으로 교체하세요)
const firebaseConfig = {
  apiKey: "your-firebase-api-key", // Firebase Console → 프로젝트 설정 → 일반 → 웹 앱에서 확인
  authDomain: "omc-push-1491c.firebaseapp.com",
  projectId: "omc-push-1491c",
  storageBucket: "omc-push-1491c.appspot.com",
  messagingSenderId: "your-messaging-sender-id", // Firebase Console → 프로젝트 설정 → 일반 → 웹 앱에서 확인
  appId: "your-app-id" // Firebase Console → 프로젝트 설정 → 일반 → 웹 앱에서 확인
};

// Firebase 초기화
firebase.initializeApp(firebaseConfig);

// 메시징 객체 가져오기
const messaging = firebase.messaging();

// 백그라운드 메시지 처리
messaging.onBackgroundMessage((payload) => {
  console.log('백그라운드 메시지 수신:', payload);
  
  // 알림 옵션 설정
  const notificationTitle = payload.notification?.title || '새 메시지';
  const notificationOptions = {
    body: payload.notification?.body || '새로운 알림이 도착했습니다.',
    icon: payload.notification?.icon || '/icon-192x192.png',
    badge: '/badge-72x72.png',
    image: payload.notification?.image,
    tag: payload.data?.tag || 'default',
    requireInteraction: true,
    actions: [
      {
        action: 'view',
        title: '보기',
        icon: '/icon-view.png'
      },
      {
        action: 'dismiss',
        title: '닫기',
        icon: '/icon-close.png'
      }
    ],
    data: {
      url: payload.data?.url || '/',
      ...payload.data
    }
  };

  // 알림 표시
  self.registration.showNotification(notificationTitle, notificationOptions);
});

// 알림 클릭 처리
self.addEventListener('notificationclick', (event) => {
  console.log('알림 클릭:', event);
  
  // 알림 닫기
  event.notification.close();
  
  // 액션에 따른 처리
  const action = event.action;
  const url = event.notification.data?.url || '/';
  
  if (action === 'dismiss') {
    // 닫기 액션 - 아무것도 하지 않음
    return;
  }
  
  // 페이지 열기 또는 포커스
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // 이미 열린 창이 있으면 포커스
        for (const client of clientList) {
          if (client.url === url && 'focus' in client) {
            return client.focus();
          }
        }
        // 새 창 열기
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});

// 서비스 워커 설치 이벤트
self.addEventListener('install', (event) => {
  console.log('서비스 워커 설치됨');
  self.skipWaiting();
});

// 서비스 워커 활성화 이벤트
self.addEventListener('activate', (event) => {
  console.log('서비스 워커 활성화됨');
  event.waitUntil(self.clients.claim());
});

// 메시지 수신 처리 (포그라운드에서 온 메시지)
self.addEventListener('message', (event) => {
  console.log('서비스 워커 메시지 수신:', event.data);
  
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    // 동적으로 Firebase 설정 업데이트
    const newConfig = event.data.config;
    if (newConfig) {
      // 기존 앱 삭제 후 새 설정으로 초기화
      firebase.app().delete().then(() => {
        firebase.initializeApp(newConfig);
      });
    }
  }
}); 