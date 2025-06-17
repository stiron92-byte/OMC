'use client'
import React, { useState, useEffect } from 'react';
import { Heart, Bell, Users, MessageCircle, Phone, Home, User, Check, Dot, Settings, Clock, Star, Gift } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // all, unread, matching, chat, system
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  const tabItems = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
    { id: 'mypage', icon: User, label: '마이페이지', path: '/mypage' },
  ];

  // 알림 데이터 (실제로는 API에서 가져올 데이터)
  const notificationData = [
    {
      id: 1,
      type: 'matching',
      title: '새로운 매칭 상대 발견!',
      message: '지현님과 95% 매칭률을 보여주고 있습니다',
      time: '5분 전',
      isRead: false,
      avatar: '/img/senior_woman.png',
      action: 'view_profile'
    },
    {
      id: 2,
      type: 'call',
      title: '88통화 매칭 성공!',
      message: '오늘 저녁 8시 통화가 예정되어 있습니다',
      time: '1시간 전',
      isRead: false,
      avatar: null,
      action: 'join_call'
    },
    {
      id: 3,
      type: 'system',
      title: '서류 검토 완료',
      message: '제출해주신 서류 검토가 완료되었습니다. 이제 모든 서비스를 이용하실 수 있어요!',
      time: '2시간 전',
      isRead: true,
      avatar: null,
      action: null
    },
    {
      id: 4,
      type: 'matching',
      title: '하트를 받았습니다',
      message: '수진님이 회원님에게 관심을 표현했습니다',
      time: '3시간 전',
      isRead: true,
      avatar: '/img/senior_woman.png',
      action: 'view_profile'
    },
    {
      id: 5,
      type: 'call',
      title: '88통화 시간 알림',
      message: '15분 후 88통화 시간입니다. 준비해주세요!',
      time: '4시간 전',
      isRead: true,
      avatar: null,
      action: 'join_call'
    },
    {
      id: 6,
      type: 'system',
      title: '이벤트 알림',
      message: '💝 발렌타인 데이 특별 이벤트가 시작되었습니다!',
      time: '1일 전',
      isRead: true,
      avatar: null,
      action: 'view_event'
    }
  ];

  useEffect(() => {
    setMounted(true);
    setNotifications(notificationData);
  }, []);

  // 알림 아이콘 타입별 설정
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'matching':
        return <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />;
      case 'call':
        return <Phone className="w-5 h-5 text-green-400" />;
      case 'system':
        return <Bell className="w-5 h-5 text-purple-400" />;
      default:
        return <Dot className="w-5 h-5 text-gray-400" />;
    }
  };

  // 필터링된 알림
  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.isRead;
    return notification.type === filter;
  });

  // 알림 읽음 처리
  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification
      )
    );
  };

  // 모든 알림 읽음 처리
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, isRead: true }))
    );
  };

  // 알림 액션 처리
  const handleNotificationAction = (notification) => {
    markAsRead(notification.id);
    
    switch (notification.action) {
      case 'view_profile':
        router.push('/profile/' + notification.id);
        break;
      case 'open_chat':
        router.push('/chat/' + notification.id);
        break;
      case 'join_call':
        router.push('/call');
        break;
      case 'view_event':
        router.push('/events');
        break;
      default:
        break;
    }
  };

  // 읽지 않은 알림 개수
  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Background Hearts */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
        <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-pulse" style={{animationDelay: '1s'}} />
        <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-pulse" style={{animationDelay: '0.5s'}} />
        <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
        <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      </div>

      <Header />

      {/* Main Content */}
      <div className="flex-1 relative z-10 pb-24">
        {/* 페이지 헤더 */}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">알림</h1>
              {unreadCount > 0 && (
                <p className="text-pink-400 text-sm">
                  읽지 않은 알림 {unreadCount}개
                </p>
              )}
            </div>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-blue-400 text-sm hover:text-blue-300 transition-colors"
                >
                  모두 읽음
                </button>
              )}
              <button className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200">
                <Settings className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* 필터 탭 */}
          <div className="flex space-x-2 mb-6 overflow-x-auto">
            {[
              { id: 'all', label: '전체', count: notifications.length },
              { id: 'unread', label: '안읽음', count: unreadCount },
              { id: 'matching', label: '매칭', count: notifications.filter(n => n.type === 'matching').length },
              { id: 'system', label: '시스템', count: notifications.filter(n => n.type === 'system').length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  filter === tab.id
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-1 text-xs">({tab.count})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 알림 리스트 */}
        <div className="px-6">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-white/30 mx-auto mb-4" />
              <p className="text-white/60 text-lg">알림이 없습니다</p>
              <p className="text-white/40 text-sm">새로운 알림이 오면 여기에 표시됩니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationAction(notification)}
                  className={`bg-white/10 backdrop-blur-md rounded-2xl p-4 border transition-all duration-200 cursor-pointer hover:bg-white/20 ${
                    !notification.isRead
                      ? 'border-pink-400/30 bg-pink-500/10'
                      : 'border-white/20'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    {/* 아바타 또는 아이콘 */}
                    <div className="flex-shrink-0">
                      {notification.avatar ? (
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/20">
                          <img
                            src={notification.avatar}
                            alt="프로필"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                          <div className="w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-2xl" style={{display: 'none'}}>
                            👤
                          </div>
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                    </div>

                    {/* 알림 내용 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h3 className="text-white font-semibold text-sm leading-tight">
                          {notification.title}
                        </h3>
                        <div className="flex items-center space-x-2 ml-2">
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                          )}
                          <span className="text-white/50 text-xs whitespace-nowrap">
                            {notification.time}
                          </span>
                        </div>
                      </div>
                      <p className="text-white/70 text-sm mt-1 leading-relaxed">
                        {notification.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TabBarNavigation tabItems={tabItems} />
    </div>
  );
};

export default NotificationPage;