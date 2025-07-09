import React, { useState, useEffect } from 'react';
import { Menu, X, User, Settings, Shield, LogOut, Bell } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useIsAuthenticated, useAuthActions } from '@/app/login/store/AuthContext';

// 메뉴 아이템 타입 정의
interface MenuItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  href: string;
  isLogout?: boolean;
}

const Header = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Auth 관련 함수들
  const isAuthenticated = useIsAuthenticated();
  const { logout } = useAuthActions();

  // 가짜 API 호출 함수
  const fetchNotificationCount = async (): Promise<number> => {
    // 실제 API 호출 시뮬레이션 (1-2초 지연)
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
    
    // 가짜 데이터 반환 (0-15 사이의 랜덤 숫자)
    const mockNotificationCounts = [0, 1, 2, 3, 5, 8, 12, 15, 0, 1, 2];
    const randomIndex = Math.floor(Math.random() * mockNotificationCounts.length);
    return mockNotificationCounts[randomIndex];
  };

  // 알림 개수 가져오기
  const loadNotificationCount = async () => {
    try {
      setIsLoadingNotifications(true);
      const count = await fetchNotificationCount();
      setNotificationCount(count);
      console.log(`📧 알림 개수 업데이트: ${count}개`);
    } catch (error) {
      console.error('알림 개수 로딩 실패:', error);
      setNotificationCount(0);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      console.log('🚀 로그아웃 시작...');
      
      await logout();
      
      console.log('✅ 로그아웃 완료');
      closeMenu();
      
      // 로그인 페이지로 이동
      router.push('/login');
    } catch (error) {
      console.error('❌ 로그아웃 실패:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  // 메뉴 아이템 클릭 처리
  const handleMenuItemClick = async (item: MenuItem) => {
    if (item.isLogout) {
      if (isAuthenticated) {
        // 로그아웃 처리
        await handleLogout();
      } else {
        // 로그인 페이지로 이동
        console.log('Navigate to login');
        router.push('/login');
        closeMenu();
      }
    } else {
      // 다른 메뉴 아이템 처리
      console.log(`Navigate to ${item.href}`);
      router.push(item.href);
      closeMenu();
    }
  };

  // 컴포넌트 마운트 시 알림 개수 로딩
  useEffect(() => {
    loadNotificationCount();
    
    // 30초마다 알림 개수 업데이트 (실제 앱에서는 웹소켓이나 실시간 업데이트 사용)
    const interval = setInterval(() => {
      loadNotificationCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // 메뉴가 열려있을 때 body 스크롤 방지
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const menuItems = isAuthenticated ? [
    { icon: User, label: '마이 프로필', href: '/profile' },
    { icon: Settings, label: '설정', href: '/settings' },
    { icon: Shield, label: '개인정보 보호', href: '/privacy' },
    { icon: LogOut, label: '로그아웃', href: '/', isLogout: true }
  ] : [
    { icon: User, label: '마이 프로필', href: '/profile' },
    { icon: Settings, label: '설정', href: '/settings' },
    { icon: Shield, label: '개인정보 보호', href: '/privacy' },
    { icon: LogOut, label: '로그인', href: '/login', isLogout: true }
  ];

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const handleNotificationClick = async () => {
    console.log('🔔 알림 버튼 클릭!');
    console.log(`현재 알림 개수: ${notificationCount}개`);
    
    // 알림을 확인했으므로 카운트를 0으로 초기화 (실제로는 서버에 읽음 처리 API 호출)
    setNotificationCount(0);
    console.log('📫 알림 읽음 처리 완료');

    
    // 실제 프로젝트에서는 알림 페이지로 이동
     router.push('/notification');
  };

  return (
    <>
      {/* Header */}
      <header className="flex justify-between items-center p-6 relative z-10">
        <div />
        <div className="flex items-center gap-4">
          {/* 알림 버튼 */}
          <button 
            onClick={handleNotificationClick}
            className="relative p-2 hover:bg-white/10 rounded-full transition-all duration-200"
            disabled={isLoadingNotifications}
          >
            <Bell className={`w-6 h-6 transition-colors ${
              isLoadingNotifications 
                ? 'text-white/40 animate-pulse' 
                : 'text-white/80 hover:text-white'
            }`} />
            {/* 알림 개수 뱃지 */}
            {!isLoadingNotifications && notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 shadow-lg animate-pulse">
                {notificationCount > 99 ? '99+' : notificationCount}
              </span>
            )}
            {/* 로딩 표시 */}
            {isLoadingNotifications && (
              <span className="absolute -top-1 -right-1 bg-gray-500 text-white text-xs font-bold rounded-full w-3 h-3 animate-spin flex items-center justify-center">
                <div className="w-1 h-1 bg-white rounded-full"></div>
              </span>
            )}
          </button>
          
          {/* 햄버거 메뉴 버튼 */}
          <button onClick={toggleMenu} className="p-2 hover:bg-white/10 rounded-full transition-all duration-200">
            <Menu className="w-6 h-6 text-white/80 hover:text-white transition-colors" />
          </button>
        </div>
      </header>

      {/* 오버레이 */}
      <div 
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
          isMenuOpen ? 'opacity-60' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMenu}
      />

      {/* 사이드 메뉴 */}
      <div className={`fixed top-0 right-0 h-full w-80 shadow-2xl transform transition-transform duration-300 ease-out z-50 bg-gradient-to-br from-slate-800 via-gray-800 to-gray-900 ${
        isMenuOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* 메뉴 헤더 */}
        <div className="p-6 border-b border-gray-600/30 bg-gradient-to-r from-slate-800/80 to-gray-800/80 relative backdrop-blur-sm">
          {/* X 버튼 */}
          <button
            onClick={closeMenu}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-all duration-200"
          >
            <X className="w-5 h-5 text-gray-300 hover:text-white" />
          </button>
          <div className="flex items-center space-x-3 pr-10">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">안녕하세요!</h2>
              <p className="text-sm text-gray-300">멋진 하루 보내세요 💕</p>
            </div>
          </div>
        </div>

        {/* 메뉴 아이템들 */}
        <nav className="p-4">
          <ul className="space-y-3">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isLogout = item.isLogout;
              const isLogoutDisabled = isLogout && isAuthenticated && isLoggingOut;
              
              return (
                <li key={index}>
                  <button
                    onClick={() => handleMenuItemClick(item)}
                    disabled={isLogoutDisabled}
                    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl shadow-sm border transition-all duration-200 text-left
                      active:scale-95 focus:outline-none
                      ${isLogoutDisabled
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:scale-[1.02]'
                      }
                      ${isLogout
                        ? 'bg-gray-800/60 border-red-900/30 text-red-400 hover:bg-gradient-to-r hover:from-red-900/30 hover:to-red-800/30 hover:text-red-300 backdrop-blur-sm'
                        : 'bg-gradient-to-r from-slate-700/60 to-gray-700/60 border-indigo-800/30 text-indigo-300 hover:from-indigo-800/40 hover:to-purple-800/40 hover:text-indigo-200 backdrop-blur-sm'}
                    `}
                  >
                    <span className={`flex items-center justify-center rounded-xl w-10 h-10 shadow-sm
                      ${isLogout
                        ? 'bg-gradient-to-r from-red-600/80 to-red-700/80 text-red-200'
                        : 'bg-gradient-to-r from-indigo-600/80 to-purple-600/80 text-white'}
                    `}>
                      {isLogoutDisabled ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-200"></div>
                      ) : (
                        <Icon className="w-6 h-6" />
                      )}
                    </span>
                    <span className="font-semibold text-base tracking-tight flex-1">
                      {isLogoutDisabled ? '로그아웃 중...' : item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* 메뉴 푸터 */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-600/30 bg-gray-900/60 backdrop-blur-sm">
          <p className="text-xs text-gray-400 text-center">
            LoveApp v1.0 <br />
            © 2024 All rights reserved
          </p>
        </div>
      </div>
    </>
  );
};

export default Header;