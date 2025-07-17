// src/app/profile/page.tsx - 프로필 페이지 메인
'use client'
import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileInfo } from './components/ProfileInfo';
import { ProfileStats } from './components/ProfileStats';
import { ProfileActions } from './components/ProfileActions';
import { BackgroundElements } from './components/BackgroundElements';
import { useProtectedRoute } from '@/app/login/hooks/useProtectedRoute';
import { useUserProfile } from '@/app/mypage/hooks/useUserProfile';
import { useUser } from '@/app/login/store/AuthContext';

const ProfilePage = () => {
  const [mounted, setMounted] = useState(false);
  
  // 🔒 보호된 라우트 적용 - 인증되지 않은 사용자는 로그인 페이지로 리다이렉트
  const { shouldShowContent, loading: authLoading } = useProtectedRoute();
  
  // 사용자 정보 가져오기
  const authUser = useUser(); // AuthContext에서 기본 정보
  const { userInfo, loading: profileLoading, error } = useUserProfile(); // API에서 상세 정보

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

  // 프로필 로딩 중
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <BackgroundElements />
        <Header />
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-white text-lg">프로필 정보 로딩 중...</div>
        </div>
        
        <TabBarNavigation />
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <BackgroundElements />
        <Header />
        
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="bg-red-500/10 backdrop-blur-md rounded-3xl p-6 border border-red-400/20 text-center">
            <h2 className="text-white font-bold text-lg mb-2">프로필 로딩 실패</h2>
            <p className="text-white/80 text-sm">{error}</p>
          </div>
        </div>
        
        <TabBarNavigation />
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
        {/* 프로필 헤더 */}
        <ProfileHeader 
          userInfo={userInfo}
          authUser={authUser}
        />

        {/* 프로필 정보 */}
        <ProfileInfo 
          userInfo={userInfo}
          authUser={authUser}
        />

        {/* 프로필 통계 */}
        <ProfileStats 
          userInfo={userInfo}
        />

        {/* 프로필 액션 */}
        <ProfileActions 
          userInfo={userInfo}
          authUser={authUser}
        />
      </div>

      <TabBarNavigation />
    </div>
  );
};

export default ProfilePage; 