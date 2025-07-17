// src/app/profile/components/ProfileInfo.tsx
'use client'
import React from 'react';
import { Briefcase, Users } from 'lucide-react';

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

interface ProfileInfoProps {
  userInfo: UserProfile | null;
  authUser: User | null;
}

export const ProfileInfo = ({ userInfo, authUser }: ProfileInfoProps) => {
  // 기본 정보 항목들
  const basicInfo = [
    {
      icon: Briefcase,
      label: '직업',
      value: userInfo?.job || '정보 없음'
    }
  ];

  return (
    <div className="px-6 mb-6">
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 relative overflow-hidden">
        {/* 배경 장식 */}
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-gradient-to-tr from-indigo-400/20 to-transparent rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-4">기본 정보</h2>
          
          <div className="space-y-4">
            {basicInfo.map((item, index) => (
              <div key={index} className="flex items-center space-x-4 p-3 bg-white/5 rounded-2xl border border-white/10">
                <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                
                <div className="flex-1">
                  <p className="text-white/70 text-sm">{item.label}</p>
                  <p className="text-white font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 사용자 ID 정보 */}
          <div className="mt-6 p-4 bg-white/5 rounded-2xl border border-white/10">
            <h3 className="text-white font-semibold mb-2 flex items-center space-x-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span>사용자 정보</span>
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-white/70 text-sm">사용자 ID</span>
                <span className="text-white text-sm">{authUser?.id || '정보 없음'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70 text-sm">닉네임</span>
                <span className="text-white text-sm">{authUser?.nickname || '정보 없음'}</span>
              </div>
            </div>
          </div>

          {/* 정보가 부족한 경우 안내 */}
          {(!userInfo?.job || userInfo.job === '정보 없음') ? (
            <div className="mt-6 p-4 bg-yellow-500/10 rounded-2xl border border-yellow-400/20 text-center">
              <p className="text-yellow-300 text-sm">
                💡 프로필 정보를 더 추가하면 더 좋은 매칭을 받을 수 있어요!
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}; 