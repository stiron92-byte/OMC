// hooks/useProtectedRoute.js - 보호된 라우트 훅
"use client";
import { useAuthRedirect } from './useAuthRedirect';

export function useProtectedRoute() {
  const { isAuthenticated, loading, hasHydrated } = useAuthRedirect('/login', true);

  // 하이드레이션 완료 + 인증됨 + 로딩 완료일 때만 컨텐츠 표시
  const shouldShowContent = hasHydrated && !loading && isAuthenticated;

  return {
    isAuthenticated,
    loading,
    shouldShowContent,
    hasHydrated,
  };
}