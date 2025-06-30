// hooks/useTabItems.ts
import { Home, Users, Phone, Bell, User, UserCheck } from 'lucide-react';
import { useIsAuthenticated, useUser } from '@/app/login/store/AuthContext';

export interface TabItem {
  id: string;
  icon: React.ComponentType<any>;
  label: string;
  path: string;
}

export const useTabItems = (): TabItem[] => {
  const isAuthenticated = useIsAuthenticated();
  const user = useUser();

  // 기본 탭 아이템들 (로그인 상태 관계없이 동일)
  const baseTabItems: TabItem[] = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    // { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
  ];

  // 마지막 탭 (로그인 상태에 따라 변경)
  const authTab: TabItem = isAuthenticated 
    ? { 
        id: 'mypage', 
        icon: UserCheck, 
        label: '마이페이지', 
        path: '/mypage' 
      }
    : { 
        id: 'login', 
        icon: User, 
        label: '로그인', 
        path: '/login' 
      };

  return [...baseTabItems, authTab];
};