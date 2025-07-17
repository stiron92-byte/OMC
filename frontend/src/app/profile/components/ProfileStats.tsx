// src/app/profile/components/ProfileStats.tsx
'use client'
import React from 'react';
import { Heart, Star, TrendingUp, Award, Eye } from 'lucide-react';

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

interface ProfileStatsProps {
  userInfo: UserProfile | null;
}

export const ProfileStats = ({ userInfo }: ProfileStatsProps) => {
  const stats = [
    {
      icon: Heart,
      label: '보유 하트',
      value: userInfo?.hearts || 0,
      description: '매칭 사용 가능',
      color: 'from-pink-500 to-red-500',
      bgColor: 'from-pink-500/20 to-red-500/20',
      borderColor: 'border-pink-400/30'
    },
    {
      icon: Star,
      label: '받은 관심표시',
      value: userInfo?.interestReceived || 0,
      description: '나를 좋아하는 사람',
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'from-yellow-500/20 to-orange-500/20',
      borderColor: 'border-yellow-400/30'
    },
    {
      icon: TrendingUp,
      label: '프로필 완성도',
      value: `${userInfo?.registrationProgress || 0}%`,
      description: '매칭 정확도 향상',
      color: 'from-blue-500 to-indigo-500',
      bgColor: 'from-blue-500/20 to-indigo-500/20',
      borderColor: 'border-blue-400/30'
    },
    {
      icon: Award,
      label: '인증 상태',
      value: userInfo?.isVerified ? '완료' : '미완료',
      description: userInfo?.isVerified ? '신뢰도 높음' : '서류 인증 필요',
      color: userInfo?.isVerified ? 'from-green-500 to-emerald-500' : 'from-gray-500 to-gray-600',
      bgColor: userInfo?.isVerified ? 'from-green-500/20 to-emerald-500/20' : 'from-gray-500/20 to-gray-600/20',
      borderColor: userInfo?.isVerified ? 'border-green-400/30' : 'border-gray-400/30'
    }
  ];

  return (
    <div className="px-6 mb-6">
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 relative overflow-hidden">
        {/* 배경 장식 */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-400/10 to-transparent rounded-full blur-3xl"></div>
        
        <div className="relative z-10">
          <h2 className="text-xl font-bold text-white mb-6">나의 활동</h2>
          
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className={`bg-gradient-to-br ${stat.bgColor} rounded-2xl p-4 border ${stat.borderColor} relative overflow-hidden`}
              >
                {/* 카드 내부 글로우 효과 */}
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-30 blur-xl`}></div>
                
                <div className="relative z-10">
                  {/* 아이콘 */}
                  <div className={`w-10 h-10 bg-gradient-to-r ${stat.color} rounded-full flex items-center justify-center mb-3 shadow-lg`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  
                  {/* 값 */}
                  <div className="mb-2">
                    <p className="text-white font-bold text-lg">{stat.value}</p>
                    <p className="text-white/80 text-sm font-medium">{stat.label}</p>
                  </div>
                  
                  {/* 설명 */}
                  <p className="text-white/60 text-xs">{stat.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 프로필 조회수 (추가 정보가 있다면) */}
          <div className="mt-6 bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                  <Eye className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-medium">프로필 조회수</p>
                  <p className="text-white/60 text-sm">이번 주 나를 본 사람</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-xl">--</p>
                <p className="text-white/60 text-xs">준비 중</p>
              </div>
            </div>
          </div>

          {/* 활동 팁 */}
          <div className="mt-4 p-3 bg-indigo-500/10 rounded-2xl border border-indigo-400/20">
            <p className="text-indigo-300 text-sm text-center">
              💫 매일 로그인하고 활발하게 활동하면 더 많은 매칭 기회를 얻을 수 있어요!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}; 