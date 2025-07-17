// src/app/mypage/components/ProfileSection.tsx
'use client'
import React, { useState } from 'react';
import { Heart, Star, Settings, Shield } from 'lucide-react';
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

interface ProfileSectionProps {
  userInfo: UserProfile | null;
  onShowHeartDetails: () => void;
}

export const ProfileSection = ({ userInfo, onShowHeartDetails }: ProfileSectionProps) => {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  // 이미지 로딩 에러 처리
  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className="px-6 py-6">
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-6">
        <div className="flex items-center space-x-4 mb-4">
          {/* 프로필 이미지 */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white/20 bg-gradient-to-r from-pink-500 to-purple-500">
              {!imageError && userInfo?.profileImage ? (
                <img
                  src={userInfo.profileImage}
                  alt="프로필"
                  className="w-full h-full object-cover"
                  onError={handleImageError}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-3xl">
                  👤
                </div>
              )}
            </div>
            {/* 인증 배지 */}
            {userInfo?.isVerified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                <Shield className="w-3 h-3 text-white" />
              </div>
            )}
          </div>

          {/* 기본 정보 */}
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <h2 className="text-xl font-bold text-white">{userInfo?.name || '사용자'}</h2>
              <span className="text-white/60">({userInfo?.age || 0})</span>
            </div>
            <p className="text-white/80 text-sm mb-1">{userInfo?.job || '직업 정보 없음'}</p>
            <p className="text-white/60 text-sm">{userInfo?.location || '지역 정보 없음'}</p>
          </div>

          {/* 설정 버튼 */}
          <button
            onClick={() => router.push('/settings')}
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
          >
            <Settings className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* 하트 상태 */}
        <div className="bg-gradient-to-r from-pink-500/20 to-red-500/20 rounded-2xl p-4 border border-pink-400/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />
              <span className="text-white font-semibold">보유 하트</span>
            </div>
            <span className="text-pink-400 font-bold text-xl">{userInfo?.hearts || 0}개</span>
          </div>
          
          <div className="flex items-center justify-between text-sm mb-3">
            <span className="text-white/70">실제 만남 후 하트 1개 차감</span>
            <button
              onClick={onShowHeartDetails}
              className="text-pink-300 hover:text-pink-200 transition-colors"
            >
              충전하기
            </button>
          </div>

          {/* 관심표시 정보 */}
          <div className="bg-white/10 rounded-xl p-3 mt-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Star className="w-4 h-4 text-yellow-400" fill="currentColor" />
                <span className="text-white/90 text-sm">받은 관심표시</span>
              </div>
              <span className="text-yellow-400 font-bold">{userInfo?.interestReceived || 0}개</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};