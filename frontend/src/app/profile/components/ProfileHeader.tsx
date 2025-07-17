// src/app/profile/components/ProfileHeader.tsx
'use client'
import React, { useState } from 'react';
import { MapPin, Calendar, Shield, Edit3, Camera } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  profileImage: string;
  hearts: number;
  interestReceived: number;
  isVerified: boolean;
  registrationProgress: number;
}

interface User {
  id: string;
  name: string;
  nickname: string;
  userCode?: string;
  [key: string]: unknown;
}

interface ProfileHeaderProps {
  userInfo: UserProfile | null;
  authUser: User | null;
}

export const ProfileHeader = ({ userInfo, authUser }: ProfileHeaderProps) => {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  // 이미지 로딩 에러 처리
  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className="px-6 py-6">
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6 relative overflow-hidden">
        {/* 배경 장식 */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-pink-400/20 to-purple-400/20 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          {/* 프로필 이미지 및 기본 정보 */}
          <div className="flex items-start space-x-4 mb-6">
            {/* 프로필 이미지 */}
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/30 bg-gradient-to-r from-pink-500 to-purple-500 shadow-xl">
                {!imageError && userInfo?.profileImage ? (
                  <img
                    src={userInfo.profileImage}
                    alt="프로필"
                    className="w-full h-full object-cover"
                    onError={handleImageError}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-4xl">
                    👤
                  </div>
                )}
              </div>
              
              {/* 인증 배지 */}
              {userInfo?.isVerified && (
                <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center border-3 border-white shadow-lg">
                  <Shield className="w-4 h-4 text-white" />
                </div>
              )}
              
              {/* 카메라 아이콘 (편집 버튼) */}
              <button
                onClick={() => router.push('/profile/edit')}
                className="absolute -top-2 -right-2 w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 hover:bg-white/30 transition-all duration-200"
              >
                <Camera className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* 기본 정보 */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {userInfo?.name || authUser?.name || '사용자'}
                  </h1>
                  <p className="text-white/70 text-sm">
                    @{authUser?.nickname || userInfo?.name || 'user'}
                  </p>
                </div>
                
                {/* 편집 버튼 */}
                <button
                  onClick={() => router.push('/profile/edit')}
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200 border border-white/20"
                >
                  <Edit3 className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* 나이와 위치 */}
              <div className="space-y-2">
                {userInfo?.age && (
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-white/60" />
                    <span className="text-white/80 text-sm">{userInfo.age}세</span>
                  </div>
                )}
                
                {userInfo?.location && (
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-white/60" />
                    <span className="text-white/80 text-sm">{userInfo.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 등록 진행률 (100%가 아닌 경우에만 표시) */}
          {userInfo && userInfo.registrationProgress < 100 && (
            <div className="bg-white/10 rounded-2xl p-4 border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-medium text-sm">프로필 완성도</span>
                <span className="text-white font-bold">{userInfo.registrationProgress}%</span>
              </div>
              
              <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${userInfo.registrationProgress}%` }}
                />
              </div>
              
              <p className="text-white/70 text-xs mt-2">
                프로필을 완성하면 더 좋은 매칭을 받을 수 있어요!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}; 