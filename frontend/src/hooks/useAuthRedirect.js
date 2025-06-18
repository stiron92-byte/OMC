// hooks/useAuthRedirect.js - 하이드레이션 안전 리다이렉트
"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useAuth';

export function useAuthRedirect(redirectTo = '/login', requireAuth = true) {
  const { isAuthenticated, loading, hasHydrated, mounted } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // 하이드레이션과 마운트가 모두 완료된 후에만 리다이렉트
    if (hasHydrated && mounted && !loading) {
      if (requireAuth && !isAuthenticated) {
        router.push(redirectTo);
      } else if (!requireAuth && isAuthenticated) {
        router.push('/');
      }
    }
  }, [isAuthenticated, loading, hasHydrated, mounted, router, redirectTo, requireAuth]);

  return { isAuthenticated, loading, hasHydrated };
}