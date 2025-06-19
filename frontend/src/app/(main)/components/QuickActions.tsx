// src/app/(main)/components/QuickActions.tsx
'use client'
import React from 'react';
import { Users, MessageCircle, Camera } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const QuickActions = ({ isAuthenticated, onCameraClick }) => {
  const router = useRouter();

  const handleMatchingClick = () => {
    console.log('💕 1:1 매칭 버튼 클릭 - 로그인 상태:', isAuthenticated);
    if (!isAuthenticated) {
      console.log('🚫 로그인이 필요합니다. 로그인 페이지로 이동합니다.');
      router.push('/login');
    } else {
      console.log('✅ 로그인 상태 확인됨. 매칭 페이지로 이동합니다.');
      router.push('/matching');
    }
  };

  const handleChatClick = () => {
    console.log('💬 채팅 버튼 클릭 - 로그인 상태:', isAuthenticated);
    if (!isAuthenticated) {
      router.push('/login');
    }
  };

  return (
    <div className="grid grid-cols-3 gap-4">
      <button 
        onClick={handleMatchingClick}
        className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 hover:bg-white/20 transition-all duration-200"
      >
        <Users className="w-8 h-8 text-white/80 mx-auto mb-2" />
        <span className="text-white/80 text-sm">1:1 매칭</span>
      </button>
      
      <button 
        onClick={handleChatClick}
        className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 hover:bg-white/20 transition-all duration-200"
      >
        <MessageCircle className="w-8 h-8 text-white/80 mx-auto mb-2" />
        <span className="text-white/80 text-sm">채팅</span>
      </button>
      
      <button 
        onClick={onCameraClick}
        className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-center border border-white/20 hover:bg-white/20 transition-all duration-200"
      >
        <Camera className="w-8 h-8 text-white/80 mx-auto mb-2" />
        <span className="text-white/80 text-sm">프로필</span>
      </button>
    </div>
  );
};