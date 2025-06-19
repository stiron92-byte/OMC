// hooks/useAuthRedirect.js - 하이드레이션 안전 리다이렉트
"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../store/AuthContext';

export function useAuthRedirect(redirectTo = '/login', requireAuth = true) {
  const { state } = useAuth();
  const { isAuthenticated, loading } = state;
  const router = useRouter();

  useEffect(() => {
    // 로딩이 완료된 후에만 리다이렉트
    if (!loading) {
      if (requireAuth && !isAuthenticated) {
        router.push(redirectTo);
      } else if (!requireAuth && isAuthenticated) {
        router.push('/');
      }
    }
  }, [isAuthenticated, loading, router, redirectTo, requireAuth]);

  return { isAuthenticated, loading, hasHydrated: true };
}