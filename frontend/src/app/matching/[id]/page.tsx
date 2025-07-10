'use client'
import React from 'react';
import MatchingResultContent from './components/MatchingResultContent';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

const MatchingResultPage = () => {
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();

  // 🔄 로딩 상태 처리 (인증 확인)
  if (authLoading || !shouldShowContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">
          {authLoading ? '인증 확인 중...' : '로딩 중...'}
        </div>
      </div>
    );
  }

  return <MatchingResultContent />;
};

export default MatchingResultPage;