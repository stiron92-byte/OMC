// src/app/mypage/page.tsx - 마이페이지 메인
'use client'
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { ProfileSection } from './components/ProfileSection';
import { MenuSection } from './components/MenuSection';
import { HeartModal } from './components/HeartModal';
import { BackgroundElements } from './components/BackgroundElements';
import { useUserProfile } from './hooks/useUserProfile';
import { useHeartModal } from './hooks/useHeartModal';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';

const MyPage = () => {
  const [mounted, setMounted] = useState(false);
  
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();
  
  // 커스텀 훅 사용
  const { userInfo, loading: _profileLoading, error: _profileError, refetch: _refetch } = useUserProfile();
  const { showHeartDetails, handleShowHeartDetails, handleCloseHeartDetails } = useHeartModal();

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
      {/* Background Elements */}
      <BackgroundElements />

      <Header />

      {/* Main Content */}
      <div className="flex-1 relative z-10 pb-24">
        {/* 프로필 섹션 */}
        <ProfileSection 
          userInfo={userInfo}
          onShowHeartDetails={handleShowHeartDetails}
        />

        {/* 메뉴 섹션 */}
        <MenuSection userInfo={userInfo} />
      </div>

      {/* 하트 상세 모달 */}
      <HeartModal
        show={showHeartDetails}
        userInfo={userInfo}
        onClose={handleCloseHeartDetails}
      />

      <TabBarNavigation />
    </div>
  );
};

export default MyPage;
