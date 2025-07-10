// providers/FCMProvider.tsx
"use client";
import React, { createContext, useContext, useEffect } from 'react';
import { useFCM } from '@/hooks/useFCM';
import { useIsAuthenticated, useUser } from '@/app/login/store/AuthContext';
import FCMNotificationContainer, { FCMPermissionBanner } from '@/components/FCMNotification';

interface FCMMessage {
  id: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  receivedAt: Date;
  read?: boolean;
}

interface FCMContextType {
  // FCM 상태를 다른 컴포넌트에서 접근할 수 있도록 제공
  token: string | null;
  permission: NotificationPermission | 'unavailable';
  isInitialized: boolean;
  messages: FCMMessage[];
  unreadCount: number;
}

const FCMContext = createContext<FCMContextType | undefined>(undefined);

export const useFCMContext = () => {
  const context = useContext(FCMContext);
  if (context === undefined) {
    throw new Error('useFCMContext must be used within FCMProvider');
  }
  return context;
};

interface FCMProviderProps {
  children: React.ReactNode;
}

export const FCMProvider: React.FC<FCMProviderProps> = ({ children }) => {
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();
  const {
    token,
    permission,
    isInitialized,
    messages,
    unreadCount,
    initializeFCM,
  } = useFCM();

  // 로그인 상태가 변경되면 FCM 초기화
  useEffect(() => {
    if (isAuthenticated && user && !isInitialized) {
      console.log('🔔 사용자 로그인 감지, FCM 초기화 시작');
      initializeFCM();
    }
  }, [isAuthenticated, user, isInitialized, initializeFCM]);

  // FCM 토큰이 변경되면 로그 출력
  useEffect(() => {
    if (token) {
      console.log('🔔 FCM 토큰 생성됨:', token.substring(0, 20) + '...');
    }
  }, [token]);

  const contextValue: FCMContextType = {
    token,
    permission,
    isInitialized,
    messages,
    unreadCount,
  };

  return (
    <FCMContext.Provider value={contextValue}>
      {children}
      
      {/* FCM 권한 요청 배너 */}
      <FCMPermissionBanner />
      
      {/* FCM 알림 컨테이너 */}
      <FCMNotificationContainer />
    </FCMContext.Provider>
  );
}; 