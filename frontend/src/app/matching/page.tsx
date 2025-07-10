// src/app/matching/page.tsx - 매칭 메인
'use client'
import React from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { MatchingContent } from './components/MatchingContent';
import { MatchingProgress } from './components/MatchingProgress';
import { BackgroundElements } from './components/BackgroundElements';
import { useMatching } from './hooks/useMatching';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

const MatchingPage = () => {
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();
  
  const { isMatching, handleMatching } = useMatching();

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

  if (isMatching) {
    return <MatchingProgress />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <Header />

      <MatchingContent onMatching={handleMatching} />

      <TabBarNavigation />
    </div>
  );
};

export default MatchingPage;