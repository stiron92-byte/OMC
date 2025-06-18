// hooks/useAuth.js - 하이드레이션 안전 인증 훅
"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, useHasHydrated } from '@/store/slices/useAuthStore';

export function useAuth() {
  const hasHydrated = useHasHydrated();
  const {
    user,
    isAuthenticated,
    loading,
    checkAuth,
    logout,
  } = useAuthStore();

  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // 컴포넌트 마운트 상태 확인
  useEffect(() => {
    setMounted(true);
  }, []);

  // 하이드레이션 완료 후 인증 상태 확인
  useEffect(() => {
    if (hasHydrated && mounted) {
      checkAuth();
    }
  }, [hasHydrated, mounted, checkAuth]);

  // 로그아웃 함수 (리다이렉트 포함)
  const logoutWithRedirect = async (redirectTo = '/login') => {
    await logout();
    if (mounted) {
      router.push(redirectTo);
    }
  };

  return {
    user: hasHydrated ? user : null,
    isAuthenticated: hasHydrated ? isAuthenticated : false,
    loading,
    logout: logoutWithRedirect,
    hasHydrated,
    mounted,
  };
}