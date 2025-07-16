// hooks/useFCM.ts - 최신 Firebase v11+ 방식
import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  getFCMToken, 
  setupForegroundMessageListener, 
  checkNotificationPermission, 
  requestNotificationPermission,
  refreshFCMToken,
  setupNotificationClickListener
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
  type?: string;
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
  const [unreadCount, setUnreadCount] = useState(0);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const notificationClickUnsubscribeRef = useRef<(() => void) | null>(null);

  // 메시지 추가 (백엔드 메시지 타입별 처리 개선)
  const addMessage = useCallback((payload: MessagePayload) => {
    const messageType = payload.data?.type || 'general';
    
    // 백엔드에서 보내는 메시지 타입별 처리
    let processedTitle = payload.notification?.title || '새 알림';
    let processedBody = payload.notification?.body || '새로운 메시지가 도착했습니다.';
    let actionUrl = '/';
    let notificationIcon = 'info';
    
    switch (messageType) {
      case 'matching_success':
        processedTitle = payload.notification?.title || '🎉 매칭이 성사되었습니다!';
        processedBody = payload.notification?.body || '새로운 매칭을 확인해보세요!';
        actionUrl = `/matching/${payload.data?.matching_id}`;
        notificationIcon = 'success';
        break;
        
      case 'matching_response':
        const isAccepted = payload.data?.is_accepted === 'true';
        processedTitle = isAccepted 
          ? '💕 매칭이 수락되었습니다!' 
          : '😔 매칭이 거절되었습니다';
        processedBody = isAccepted 
          ? '상대방이 매칭을 수락했습니다!' 
          : '상대방이 매칭을 거절했습니다.';
        actionUrl = isAccepted ? '/chat' : '/dashboard';
        notificationIcon = isAccepted ? 'success' : 'warning';
        break;
        
      case 'matching_timeout':
        processedTitle = '⏰ 매칭 응답 시간이 만료되었습니다';
        processedBody = '24시간 내에 응답하지 않아 매칭이 취소되었습니다.';
        actionUrl = '/dashboard';
        notificationIcon = 'warning';
        break;
        
      default:
        // 기본 메시지 처리
        actionUrl = payload.data?.url || '/';
        notificationIcon = 'info';
        break;
    }

    const message: FCMMessage = {
      id: Date.now().toString(),
      title: processedTitle,
      body: processedBody,
      data: {
        ...payload.data,
        url: actionUrl,
        icon: notificationIcon,
      },
      receivedAt: new Date(),
      read: false,
      type: messageType,
    };

    setMessages(prev => [message, ...prev]);
    setUnreadCount(prev => prev + 1);
    
    // 매칭 관련 알림의 경우 추가 처리
    if (messageType.startsWith('matching_')) {
      console.log(`📱 매칭 알림 수신: ${messageType}`, payload.data);
      
      // 매칭 성공 시 자동으로 해당 페이지로 이동하는 옵션 (선택사항)
      if (messageType === 'matching_success' && payload.data?.matching_id) {
        // 사용자 설정에 따라 자동 이동 여부 결정
        const shouldAutoNavigate = false; // 실제로는 사용자 설정에서 가져올 수 있음
        
        if (shouldAutoNavigate) {
          setTimeout(() => {
            window.location.href = `/matching/${payload.data?.matching_id}`;
          }, 2000);
        }
      }
    }
  }, []);

  // 메시지 읽음 처리
  const markAsRead = useCallback((messageId: string) => {
    setMessages(prev => 
      prev.map(msg => 
        msg.id === messageId ? { ...msg, read: true } : msg
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  // 모든 메시지 읽음 처리
  const markAllAsRead = useCallback(() => {
    setMessages(prev => prev.map(msg => ({ ...msg, read: true })));
    setUnreadCount(0);
  }, []);

  // 메시지 삭제
  const deleteMessage = useCallback((messageId: string) => {
    setMessages(prev => {
      const messageToDelete = prev.find(msg => msg.id === messageId);
      if (messageToDelete && !messageToDelete.read) {
        setUnreadCount(count => Math.max(0, count - 1));
      }
      return prev.filter(msg => msg.id !== messageId);
    });
  }, []);

  // 모든 메시지 삭제
  const clearAllMessages = useCallback(() => {
    setMessages([]);
    setUnreadCount(0);
  }, []);

  // 권한 요청
  const requestPermission = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const permission = await requestNotificationPermission();
      setState(prev => ({ ...prev, permission, isLoading: false }));
      return permission === 'granted';
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '권한 요청 실패';
      setState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
      return false;
    }
  }, []);

  // FCM 토큰 가져오기
  const getToken = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const token = await getFCMToken();
      setState(prev => ({ ...prev, token, isLoading: false }));
      return token;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'FCM 토큰 가져오기 실패';
      setState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
      return null;
    }
  }, []);

  // 토큰 새로고침
  const refreshToken = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const token = await refreshFCMToken();
      setState(prev => ({ ...prev, token, isLoading: false }));
      return token;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '토큰 새로고침 실패';
      setState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
      return null;
    }
  }, []);

  // FCM 초기화
  const initializeFCM = useCallback(async () => {
    if (state.isInitialized) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      console.log('🚀 FCM 초기화 시작');
      
      // 권한 상태 확인
      const permission = checkNotificationPermission();
      setState(prev => ({ ...prev, permission }));
      
      if (permission === 'granted') {
        // 토큰 가져오기
        const token = await getFCMToken();
        
        if (token) {
          // 포그라운드 메시지 리스너 설정
          const unsubscribe = await setupForegroundMessageListener(addMessage);
          unsubscribeRef.current = unsubscribe;
          
          // 알림 클릭 리스너 설정
          const notificationClickUnsubscribe = setupNotificationClickListener((data) => {
            console.log('📱 알림 클릭됨:', data);
            // 필요한 경우 라우팅 처리
            if (data.url && data.url !== '/') {
              window.location.href = data.url;
            }
          });
          notificationClickUnsubscribeRef.current = notificationClickUnsubscribe;
          
          setState(prev => ({ 
            ...prev, 
            token, 
            isInitialized: true, 
            isLoading: false 
          }));
          
          console.log('✅ FCM 초기화 완료');
        } else {
          throw new Error('FCM 토큰 가져오기 실패');
        }
      } else {
        setState(prev => ({ ...prev, isInitialized: true, isLoading: false }));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'FCM 초기화 실패';
      console.error('❌ FCM 초기화 오류:', error);
      setState(prev => ({ 
        ...prev, 
        error: errorMessage, 
        isLoading: false, 
        isInitialized: true 
      }));
    }
  }, [state.isInitialized, addMessage]);

  // 컴포넌트 마운트 시 FCM 초기화
  useEffect(() => {
    initializeFCM();
    
    // 컴포넌트 언마운트 시 리스너 정리
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      if (notificationClickUnsubscribeRef.current) {
        notificationClickUnsubscribeRef.current();
      }
    };
  }, [initializeFCM]);

  return {
    // 상태
    ...state,
    messages,
    unreadCount,
    
    // 메서드
    requestPermission,
    getToken,
    refreshToken,
    initializeFCM,
    
    // 메시지 관리
    addMessage,
    markAsRead,
    markAllAsRead,
    deleteMessage,
    clearAllMessages,
  };
};

// FCM 토큰을 백엔드에 동기화하는 훅
export const useFCMTokenSync = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [deviceId, setDeviceId] = useState<number | null>(null);

  // 디바이스 ID 생성
  const generateDeviceId = useCallback(() => {
    return `web_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // 토큰 등록
  const registerToken = useCallback(async (token: string) => {
    setIsSyncing(true);
    
    try {
      const { httpAuth } = await import('@/lib/httpClient');
      
      const deviceData = {
        device_id: generateDeviceId(),
        fcm_token: token,
        os_type: 'web',
        app_version: '1.0.0',
      };
      
      console.log('📤 FCM 토큰 등록 요청:', deviceData);
      
      const response = await httpAuth.post('/api/v1/user-devices/register', deviceData);
      
      if (response.data && response.data.device_id) {
        setDeviceId(response.data.device_id);
        setLastSyncTime(new Date());
        console.log('✅ FCM 토큰 등록 성공:', response.data);
        return { success: true, deviceId: response.data.device_id };
      }
      
      throw new Error('디바이스 ID를 받지 못했습니다.');
    } catch (error) {
      console.error('❌ FCM 토큰 등록 실패:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : '등록 실패' 
      };
    } finally {
      setIsSyncing(false);
    }
  }, [generateDeviceId]);

  // 토큰 삭제
  const unregisterToken = useCallback(async (deviceIdToDelete?: number) => {
    const targetDeviceId = deviceIdToDelete || deviceId;
    
    if (!targetDeviceId) {
      console.warn('삭제할 디바이스 ID가 없습니다.');
      return { success: false, error: '디바이스 ID가 없습니다.' };
    }
    
    setIsSyncing(true);
    
    try {
      const { httpAuth } = await import('@/lib/httpClient');
      
      console.log('🗑️ FCM 토큰 삭제 요청:', targetDeviceId);
      
      await httpAuth.delete(`/api/v1/user-devices/${targetDeviceId}`);
      
      setDeviceId(null);
      setLastSyncTime(null);
      console.log('✅ FCM 토큰 삭제 성공');
      
      return { success: true };
    } catch (error) {
      console.error('❌ FCM 토큰 삭제 실패:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : '삭제 실패' 
      };
    } finally {
      setIsSyncing(false);
    }
  }, [deviceId]);

  return {
    isSyncing,
    lastSyncTime,
    deviceId,
    registerToken,
    unregisterToken,
  };
}; 