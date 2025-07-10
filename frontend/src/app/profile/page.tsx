// src/app/profile/page.tsx - 프로필 페이지 메인
'use client'
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

const ProfilePage = () => {
  const [mounted, setMounted] = useState(false);
  
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 🔄 로딩 상태 처리 (마운트 + 인증 확인)
  if (!mounted || authLoading || !shouldShowContent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">
          {authLoading ? '인증 확인 중...' : '로딩 중...'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <Header />

      {/* Main Content */}
      <div className="flex-1 relative z-10 pb-24 px-6 py-6">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20">
          <h1 className="text-2xl font-bold text-white mb-4">프로필</h1>
          <p className="text-white/80">
            프로필 페이지입니다. 로그인이 필요한 페이지입니다.
          </p>
        </div>
      </div>

      <TabBarNavigation />
    </div>
  );
};

export default ProfilePage; 