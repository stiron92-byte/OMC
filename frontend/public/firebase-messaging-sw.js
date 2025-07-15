// public/firebase-messaging-sw.js - 최신 Firebase v11+ 방식 (JSON 설정 지원)
/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */

// Firebase v11+ 최신 SDK 사용
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');

// 동적 Firebase 설정 로딩
let firebaseConfig = null;

// 설정을 가져오는 함수
async function getFirebaseConfig() {
  if (firebaseConfig) return firebaseConfig;
  
  try {
    // 1. Firebase App Hosting 자동 설정 확인 (최신 방식)
    if (self.FIREBASE_WEBAPP_CONFIG) {
      try {
        firebaseConfig = JSON.parse(self.FIREBASE_WEBAPP_CONFIG);
        console.log('📝 App Hosting 자동 설정 사용');
        return firebaseConfig;
      } catch (error) {
        console.warn('App Hosting 설정 파싱 실패:', error);
      }
    }

    // 2. JSON 설정 파일 로딩 (권장 방식)
    const response = await fetch('/firebase-config.json');
    if (response.ok) {
      firebaseConfig = await response.json();
      console.log('📝 JSON 파일에서 Firebase 설정 로드');
      return firebaseConfig;
    }
  } catch (error) {
    console.warn('JSON 설정 파일 로딩 실패:', error);
  }

  // 3. 기본 설정 사용 (환경변수 API 백엔드에서 가져오기)
  try {
    const response = await fetch('/api/firebase-config');
    if (response.ok) {
      firebaseConfig = await response.json();
      console.log('📝 API에서 Firebase 설정 로드');
      return firebaseConfig;
    }
  } catch (error) {
    console.warn('API 설정 로딩 실패:', error);
  }
  
  // 4. 폴백 설정 (최소한의 설정)
  firebaseConfig = {
    projectId: "omc-push-1491c",
    authDomain: "omc-push-1491c.firebaseapp.com",
    storageBucket: "omc-push-1491c.appspot.com",
  };
  
  console.warn('⚠️ 폴백 설정 사용 - 일부 기능이 제한될 수 있습니다.');
  return firebaseConfig;
}

// Firebase 초기화
let messaging;
getFirebaseConfig().then((config) => {
  if (!firebase.apps.length) {
    firebase.initializeApp(config);
    messaging = firebase.messaging();
    
    // 백그라운드 메시지 처리
    messaging.onBackgroundMessage((payload) => {
      console.log('📱 백그라운드 메시지 수신:', payload);
      
      const messageType = payload.data?.type || 'general';
      
      // 메시지 타입별 처리
      let notificationTitle = payload.notification?.title || '새 알림';
      let notificationBody = payload.notification?.body || '새로운 메시지가 도착했습니다.';
      let actionUrl = '/';
      let notificationIcon = '/icon-192x192.png';
      
      switch (messageType) {
        case 'matching_success':
          notificationTitle = payload.notification?.title || '🎉 매칭이 성사되었습니다!';
          notificationBody = payload.notification?.body || '새로운 매칭을 확인해보세요!';
          actionUrl = `/matching/${payload.data?.matching_id}`;
          notificationIcon = '/icon-heart.png';
          break;
          
        case 'matching_response':
          const isAccepted = payload.data?.is_accepted === 'true';
          notificationTitle = isAccepted 
            ? '💕 매칭이 수락되었습니다!' 
            : '😔 매칭이 거절되었습니다';
          notificationBody = isAccepted 
            ? '상대방이 매칭을 수락했습니다!' 
            : '상대방이 매칭을 거절했습니다.';
          actionUrl = isAccepted ? '/chat' : '/dashboard';
          notificationIcon = isAccepted ? '/icon-success.png' : '/icon-warning.png';
          break;
          
        case 'matching_timeout':
          notificationTitle = '⏰ 매칭 응답 시간이 만료되었습니다';
          notificationBody = '24시간 내에 응답하지 않아 매칭이 취소되었습니다.';
          actionUrl = '/dashboard';
          notificationIcon = '/icon-timeout.png';
          break;
          
        default:
          actionUrl = payload.data?.url || '/';
          notificationIcon = payload.notification?.icon || '/icon-192x192.png';
          break;
      }
      
      const notificationOptions = {
        body: notificationBody,
        icon: notificationIcon,
        badge: '/badge-72x72.png',
        image: payload.notification?.image,
        tag: payload.data?.tag || `omc-${messageType}`,
        requireInteraction: messageType.startsWith('matching_'), // 매칭 알림은 사용자 상호작용 필요
        silent: false,
        actions: [
          {
            action: 'view',
            title: '확인',
            icon: '/icon-view.png'
          },
          {
            action: 'dismiss',
            title: '닫기',
            icon: '/icon-close.png'
          }
        ],
        data: {
          url: actionUrl,
          type: messageType,
          timestamp: Date.now(),
          ...payload.data
        }
      };

      // 알림 표시
      return self.registration.showNotification(notificationTitle, notificationOptions);
    });
  }
}).catch((error) => {
  console.error('Firebase 초기화 실패:', error);
});

// 알림 클릭 처리 (개선된 버전)
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 알림 클릭:', event);
  
  event.notification.close();
  
  const action = event.action;
  const data = event.notification.data;
  const url = data?.url || '/';
  
  if (action === 'dismiss') {
    return; // 닫기 액션 - 아무것도 하지 않음
  }
  
  // BroadcastChannel을 사용하여 메인 앱에 알림
  try {
    const channel = new BroadcastChannel('fcm-notification-channel');
    channel.postMessage({
      type: 'NOTIFICATION_CLICKED',
      url,
      data,
      action
    });
  } catch (e) {
    console.warn('BroadcastChannel 사용 불가:', e);
  }
  
  // 페이지 열기 또는 포커스
  event.waitUntil(
    clients.matchAll({ 
      type: 'window', 
      includeUncontrolled: true 
    }).then((clientList) => {
      // 이미 열린 창이 있으면 포커스
      for (const client of clientList) {
        if (client.url.includes(url.replace(self.location.origin, '')) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // 새 창 열기
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    }).catch((error) => {
      console.error('클라이언트 처리 오류:', error);
    })
  );
});

// 서비스 워커 업데이트 처리
self.addEventListener('install', () => {
  console.log('🔧 서비스 워커 설치됨');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('✅ 서비스 워커 활성화됨');
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      // 오래된 캐시 정리
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.filter((cacheName) => {
            return cacheName.startsWith('fcm-') && 
                   cacheName !== 'fcm-v1';
          }).map((cacheName) => {
            return caches.delete(cacheName);
          })
        );
      })
    ])
  );
});

// 푸시 이벤트 처리 (추가 보안)
self.addEventListener('push', (event) => {
  console.log('📥 푸시 이벤트 수신:', event);
  
  if (event.data) {
    try {
      const payload = event.data.json();
      console.log('푸시 데이터:', payload);
    } catch (e) {
      console.log('푸시 데이터 파싱 실패:', e);
    }
  }
});

// 메시지 이벤트 처리 (메인 앱과의 통신)
self.addEventListener('message', (event) => {
  console.log('💬 서비스 워커 메시지 수신:', event.data);
  
  if (event.data && event.data.type === 'FIREBASE_CONFIG_UPDATE') {
    // 설정 업데이트 요청
    firebaseConfig = null; // 캐시 무효화
    getFirebaseConfig().then(() => {
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: true });
      }
    }).catch((error) => {
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ success: false, error: error.message });
      }
    });
  }
}); 