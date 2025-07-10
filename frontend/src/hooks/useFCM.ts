// hooks/useFCM.ts
import { useState, useEffect, useCallback } from 'react';
import { 
  getFCMToken, 
  setupForegroundMessageListener, 
  checkNotificationPermission, 
  requestNotificationPermission 
} from '@/lib/firebase';
import { MessagePayload } from 'firebase/messaging';

interface FCMState {
  token: string | null;
  permission: NotificationPermission | 'unavailable';
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

interface FCMMessage {
  id: string;
  title: string;
  body: string;
  data?: { [key: string]: string };
  receivedAt: Date;
  read?: boolean;
}

export const useFCM = () => {
  const [state, setState] = useState<FCMState>({
    token: null,
    permission: 'default',
    isInitialized: false,
    isLoading: false,
    error: null,
  });

  const [messages, setMessages] = useState<FCMMessage[]>([]);

  // FCM 초기화
  const initializeFCM = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // 알림 권한 상태 확인
      const permission = checkNotificationPermission();
      setState(prev => ({ ...prev, permission }));

      if (permission === 'unavailable') {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: '이 브라우저는 알림을 지원하지 않습니다.' 
        }));
        return;
      }

      // 권한이 이미 허용되어 있거나 요청하여 허용받은 경우
      if (permission === 'granted' || await requestNotificationPermission()) {
        const token = await getFCMToken();
        setState(prev => ({ 
          ...prev, 
          token, 
          isInitialized: true, 
          isLoading: false,
          permission: 'granted'
        }));
      } else {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: '알림 권한이 필요합니다.' 
        }));
      }
    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: error instanceof Error ? error.message : '초기화 중 오류가 발생했습니다.' 
      }));
    }
  }, []);

  // 포그라운드 메시지 리스너 설정
  useEffect(() => {
    if (state.isInitialized && state.token) {
      setupForegroundMessageListener((payload: MessagePayload) => {
        const message: FCMMessage = {
          id: Date.now().toString(),
          title: payload.notification?.title || '새 메시지',
          body: payload.notification?.body || '새로운 알림이 도착했습니다.',
          data: payload.data,
          receivedAt: new Date(),
        };

        setMessages(prev => [message, ...prev]);

        // 포그라운드에서도 알림 표시 (사용자가 허용한 경우)
        if (state.permission === 'granted') {
          showNotification(message);
        }
      });
    }
  }, [state.isInitialized, state.token, state.permission]);

  // 브라우저 알림 표시
  const showNotification = useCallback((message: FCMMessage) => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(message.title, {
        body: message.body,
        icon: '/icon-192x192.png',
        tag: message.id,
        requireInteraction: false,
        silent: false,
      });
    }
  }, []);

  // 알림 권한 재요청
  const requestPermission = useCallback(async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      await initializeFCM();
    }
    return granted;
  }, [initializeFCM]);

  // 메시지 삭제
  const removeMessage = useCallback((messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
  }, []);

  // 모든 메시지 삭제
  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // 메시지 읽음 표시
  const markAsRead = useCallback((messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, read: true } : msg
    ));
  }, []);

  // 읽지 않은 메시지 수
  const unreadCount = messages.filter(msg => !msg.read).length;

  return {
    token: state.token,
    permission: state.permission,
    isInitialized: state.isInitialized,
    isLoading: state.isLoading,
    error: state.error,
    messages,
    unreadCount,
    initializeFCM,
    requestPermission,
    removeMessage,
    clearMessages,
    markAsRead,
  };
};

// FCM 토큰을 백엔드에 전송하는 훅 (백엔드 API 구조에 맞게 수정)
export const useFCMTokenSync = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [deviceId, setDeviceId] = useState<number | null>(null);

  const syncTokenToBackend = useCallback(async (token: string) => {
    if (!token) return false;

    setIsSyncing(true);
    try {
      // httpAuth를 사용하여 백엔드에 FCM 토큰 전송
      const { httpAuth } = await import('@/lib/httpClient');
      
      const deviceData = {
        device_id: `web_${Date.now()}`, // 웹용 디바이스 ID 생성
        fcm_token: token,
        os_type: 'web',
        app_version: '1.0.0', // 필요시 package.json에서 가져오기
      };

      const response = await httpAuth.post('/api/v1/user-devices/register', deviceData);

      setLastSyncTime(new Date());
      setDeviceId(response.data.device_id);
      console.log('FCM 토큰 백엔드 전송 성공:', response.data);
      return true;
    } catch (error) {
      console.error('FCM 토큰 백엔드 전송 실패:', error);
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const removeTokenFromBackend = useCallback(async () => {
    if (!deviceId) {
      console.warn('디바이스 ID가 없어 FCM 토큰을 삭제할 수 없습니다.');
      return false;
    }

    setIsSyncing(true);
    try {
      const { httpAuth } = await import('@/lib/httpClient');
      
      await httpAuth.delete(`/api/v1/user-devices/${deviceId}`);

      console.log('FCM 토큰 백엔드 삭제 성공');
      setDeviceId(null);
      return true;
    } catch (error) {
      console.error('FCM 토큰 백엔드 삭제 실패:', error);
      return false;
    } finally {
      setIsSyncing(false);
    }
  }, [deviceId]);

  return {
    isSyncing,
    lastSyncTime,
    deviceId,
    syncTokenToBackend,
    removeTokenFromBackend,
  };
}; 