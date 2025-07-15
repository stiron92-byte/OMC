// components/FCMNotification.tsx
"use client";
import React, { useEffect, useState } from 'react';
import { Bell, X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useFCM } from '@/hooks/useFCM';

interface NotificationProps {
  message: {
    id: string;
    title: string;
    body: string;
    data?: Record<string, string>;
    receivedAt: Date;
    read?: boolean;
  };
  onClose: (id: string) => void;
  onRead: (id: string) => void;
}

const NotificationCard: React.FC<NotificationProps> = ({ message, onClose, onRead }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isRead, setIsRead] = useState(message.read || false);

  useEffect(() => {
    // 5초 후 자동으로 사라지도록 설정
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose(message.id), 300);
    }, 5000);

    return () => clearTimeout(timer);
  }, [message.id, onClose]);

  const handleRead = () => {
    setIsRead(true);
    onRead(message.id);
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose(message.id), 300);
  };

  const getIcon = () => {
    const type = message.data?.type || 'info';
    const iconType = message.data?.icon || type;
    
    switch (iconType) {
      case 'matching_success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'matching_response':
        const isAccepted = message.data?.is_accepted === 'true';
        return isAccepted 
          ? <CheckCircle className="w-5 h-5 text-green-500" />
          : <AlertCircle className="w-5 h-5 text-orange-500" />;
      case 'matching_timeout':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getBorderColor = () => {
    const type = message.data?.type || 'info';
    const iconType = message.data?.icon || type;
    
    switch (iconType) {
      case 'matching_success':
        return 'border-green-500';
      case 'matching_response':
        const isAccepted = message.data?.is_accepted === 'true';
        return isAccepted ? 'border-green-500' : 'border-orange-500';
      case 'matching_timeout':
        return 'border-yellow-500';
      case 'success':
        return 'border-green-500';
      case 'warning':
        return 'border-yellow-500';
      case 'error':
        return 'border-red-500';
      default:
        return 'border-blue-500';
    }
  };

  return (
    <div
      className={`
        transform transition-all duration-300 ease-in-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        bg-white dark:bg-gray-800 rounded-lg shadow-lg border-l-4 ${getBorderColor()}
        p-4 mb-3 max-w-sm w-full
        ${isRead ? 'opacity-75' : ''}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          {getIcon()}
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {message.title}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
              {message.body}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              {message.receivedAt.toLocaleTimeString()}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1 ml-2">
          {!isRead && (
            <button
              onClick={handleRead}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              title="읽음 표시"
            >
              <CheckCircle className="w-4 h-4 text-gray-400 hover:text-green-500" />
            </button>
          )}
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            title="닫기"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
};

const FCMNotificationContainer: React.FC = () => {
  const { messages, deleteMessage, markAsRead, unreadCount } = useFCM();

  return (
    <div className="fixed top-4 right-4 z-50 max-h-screen overflow-y-auto">
      {messages.slice(0, 5).map((message) => (
        <NotificationCard
          key={message.id}
          message={message}
          onClose={deleteMessage}
          onRead={markAsRead}
        />
      ))}
      
      {unreadCount > 0 && (
        <div className="fixed top-4 right-4 z-60 pointer-events-none">
          <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </div>
        </div>
      )}
    </div>
  );
};

// FCM 권한 요청 컴포넌트
export const FCMPermissionBanner: React.FC = () => {
  const { permission, requestPermission, isLoading } = useFCM();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 권한이 기본 상태이거나 거부된 경우 배너 표시
    if (permission === 'default' || permission === 'denied') {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [permission]);

  const handleRequestPermission = async () => {
    const granted = await requestPermission();
    if (granted) {
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 bg-blue-600 text-white p-4 z-50 shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Bell className="w-5 h-5" />
          <div>
            <p className="text-sm font-medium">알림을 받으시겠습니까?</p>
            <p className="text-xs opacity-90">중요한 메시지를 놓치지 마세요!</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleRequestPermission}
            disabled={isLoading}
            className="px-3 py-1 bg-white text-blue-600 rounded text-sm font-medium hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? '설정 중...' : '허용'}
          </button>
          <button
            onClick={handleDismiss}
            className="p-1 hover:bg-blue-700 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FCMNotificationContainer; 