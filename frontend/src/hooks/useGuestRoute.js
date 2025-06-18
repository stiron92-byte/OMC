// hooks/useGuestRoute.js - 게스트 전용 라우트 훅
"use client";
import { useAuthRedirect } from './useAuthRedirect';

export function useGuestRoute() {
  const { isAuthenticated, loading, hasHydrated } = useAuthRedirect('/', false);

  // 하이드레이션 완료 + 인증 안됨 + 로딩 완료일 때만 컨텐츠 표시
  const shouldShowContent = hasHydrated && !loading && !isAuthenticated;

  return {
    isAuthenticated,
    loading,
    shouldShowContent,
    hasHydrated,
  };
}