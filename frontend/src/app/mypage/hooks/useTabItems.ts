// src/app/mypage/hooks/useTabItems.ts
'use client'
import { Home, Users, Phone, Bell, User } from 'lucide-react';

export const useTabItems = () => {
  const tabItems = [
    { id: 'home', icon: Home, label: '홈', path: '/' },
    { id: 'matching', icon: Users, label: '1:1매칭', path: '/matching' },
    { id: 'call', icon: Phone, label: '88통화', path: '/call' },
    { id: 'notification', icon: Bell, label: '알림', path: '/notification' },
    { id: 'mypage', icon: User, label: '마이페이지', path: '/mypage' },
  ];

  return tabItems;
};