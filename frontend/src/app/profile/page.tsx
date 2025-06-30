// src/app/profile/page.tsx - 프로필 페이지 메인
'use client'
import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { ProfileSection } from './components/ProfileSection';
import { MenuSection } from './components/MenuSection';
import { HeartModal } from './components/HeartModal';
import { BackgroundElements } from './components/BackgroundElements';
import { useUserProfile } from './hooks/useUserProfile';
import { useHeartModal } from './hooks/useHeartModal';

const ProfilePage = () => {
  const [mounted, setMounted] = useState(false);
  
  // 커스텀 훅 사용
  const userInfo = useUserProfile();
  const { showHeartDetails, handleShowHeartDetails, handleCloseHeartDetails } = useHeartModal();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">로딩 중...</div>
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

export default ProfilePage; 