// hooks/useAuthRedirect.js - 하이드레이션 안전 리다이렉트
"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../store/AuthContext';

export function useAuthRedirect(redirectTo = '/login', requireAuth = true) {
  const { state } = useAuth();
  const { isAuthenticated, loading } = state;
  const router = useRouter();
  const [initialCheckComplete, setInitialCheckComplete] = useState(false);

  // 초기 토큰 복원 확인
  useEffect(() => {
    const checkInitialAuth = async () => {
      if (typeof window === 'undefined') return;

      // TokenManager에서 토큰 확인
      const { getAccessToken } = await import('../store/AuthContext');
      const hasToken = getAccessToken();
      
      if (hasToken && !isAuthenticated && !loading) {
        // 토큰이 있지만 아직 인증되지 않았고 로딩 중이 아니라면 잠시 대기
        console.log('🔄 토큰 복원 과정 대기 중...');
        setTimeout(() => {
          setInitialCheckComplete(true);
        }, 1000); // 1초 대기 후 리다이렉트 판단
      } else {
        // 토큰이 없거나 이미 인증되었으면 즉시 완료
        setInitialCheckComplete(true);
      }
    };

    checkInitialAuth();
  }, [isAuthenticated, loading]);

  useEffect(() => {
    // 초기 확인이 완료되고 로딩이 끝난 후에만 리다이렉트
    if (initialCheckComplete && !loading) {
      if (requireAuth && !isAuthenticated) {
        console.log('🔒 인증 필요 - 로그인 페이지로 리다이렉트');
        router.push(redirectTo);
      } else if (!requireAuth && isAuthenticated) {
        console.log('🏠 이미 인증됨 - 메인 페이지로 리다이렉트');
        router.push('/');
      }
    }
  }, [isAuthenticated, loading, initialCheckComplete, router, redirectTo, requireAuth]);

  return { 
    isAuthenticated, 
    loading: loading || !initialCheckComplete, // 초기 확인이 완료될 때까지 로딩으로 처리
    hasHydrated: initialCheckComplete 
  };
}