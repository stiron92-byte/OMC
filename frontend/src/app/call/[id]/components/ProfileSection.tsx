// src/app/call/[id]/components/ProfileSection.tsx
'use client'
import React from 'react';
import { Heart } from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfileSectionProps {
  isConnected: boolean;
  callDuration: number;
  formatTime: (seconds: number) => string;
}

export const ProfileSection = ({ isConnected, callDuration, formatTime }: ProfileSectionProps) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 relative z-10">
      <div className="flex items-center gap-8">
        <ProfileAvatar
          src="/img/senior_man.png"
          alt="사용자 프로필"
          name="민수"
          age={29}
          location="서울 강남구"
          highlight={isConnected}
          isUser={true}
        />
        
        {/* 연결 상태 표시 */}
        <div className="flex flex-col items-center">
          <div className={`w-6 h-6 rounded-full mb-2 transition-all duration-300 ${
            isConnected 
              ? 'bg-green-400 animate-pulse-glow' 
              : 'bg-orange-400 animate-ping'
          }`}></div>
          <Heart className={`w-8 h-8 text-pink-400 ${
            isConnected ? 'animate-heartbeat' : 'animate-pulse'
          }`} fill="currentColor" />
          <div className={`w-6 h-6 rounded-full mt-2 transition-all duration-300 ${
            isConnected 
              ? 'bg-green-400 animate-pulse-glow' 
              : 'bg-orange-400 animate-ping'
          }`}></div>
        </div>
        
        <ProfileAvatar
          src="/img/senior_woman.png"
          alt="상대방 프로필"
          name="지현"
          age={28}
          location="서울 서초구"
          highlight={isConnected}
          isUser={false}
        />
      </div>

      {/* 연결 상태 메시지 */}
      <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-500 ${
        isConnected 
          ? 'bg-green-500/20 border border-green-400/30' 
          : 'bg-orange-500/20 border border-orange-400/30'
      }`}>
        <div className={`w-3 h-3 rounded-full ${
          isConnected 
            ? 'bg-green-400 animate-pulse' 
            : 'bg-orange-400 animate-ping'
        }`}></div>
        <span className={`text-sm font-medium ${
          isConnected 
            ? 'text-green-400' 
            : 'text-orange-400'
        }`}>
          {isConnected ? '통화 연결됨' : '연결 대기 중...'}
        </span>
      </div>

      {/* 남은 시간 표시 */}
      {isConnected && (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <div className="text-center">
            <p className="text-white/60 text-sm mb-1">남은 시간</p>
            <p className="text-2xl font-bold text-white">
              {formatTime(480 - callDuration)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};