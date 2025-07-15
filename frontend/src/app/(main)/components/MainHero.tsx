// src/app/(main)/components/MainHero.tsx
'use client'
import React from 'react';
import { Heart, Play, Sparkles } from 'lucide-react';
import { useUser, useIsAuthenticated } from '@/app/login/store/AuthContext';

interface MainHeroProps {
  selectedImage?: string;
}

export const MainHero = ({ selectedImage }: MainHeroProps) => {
  // AuthContext에서 실제 로그인된 유저정보 가져오기
  const user = useUser();
  const isAuthenticated = useIsAuthenticated();

  return (
    <div className="text-center mb-12">
      {/* Curved Arrow */}
      <div className="flex justify-end">
        <svg className="w-16 h-16 opacity-60" viewBox="0 0 100 100">
          <path d="M20 20 Q 60 10 80 50 L 75 45 M 80 50 L 75 55" stroke="rgba(255,255,255,0.6)" strokeWidth="2" fill="none" />
        </svg>
      </div>
      
      {/* Main CTA */}
      {/* <div className="bg-white/10 backdrop-blur-md rounded-full px-8 py-4 mb-12 border border-white/20">
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h2 className="text-lg font-medium mb-1">
              {isAuthenticated ? `${user?.name}님을 위한 추천` : '오늘의 추천'}
            </h2>
            <p className="text-white/80">호흡 이완 명상</p>
          </div>
          <button className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Play className="w-6 h-6 text-white ml-1" />
          </button>
        </div>
      </div> */}

      {/* Main Character */}
      <div className="relative mb-8">
        {/* Large Heart Character or Profile Image */}
        <div className="w-48 h-48 mx-auto relative">
          <div className="w-full h-full bg-gradient-to-br from-pink-300/60 to-purple-300/60 rounded-full backdrop-blur-sm flex items-center justify-center relative overflow-hidden border-4 border-white/20">
            {selectedImage ? (
              <>
                {/* 선택된 이미지 표시 */}
                <img 
                  src={selectedImage} 
                  alt="프로필 이미지" 
                  className="w-full h-full object-cover"
                />
                {/* 이미지 위 오버레이 */}
                <div className="absolute inset-0 bg-gradient-to-br from-pink-400/20 to-purple-400/20"></div>
              </>
            ) : (
              // 기본 하트 아이콘
              <Heart className="w-24 h-24 text-white/90" fill="currentColor" />
            )}
            
            {/* Floating elements around */}
            <div className="absolute -top-4 -right-4 w-8 h-8 bg-pink-400/30 rounded-full backdrop-blur-sm flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-purple-400/30 rounded-full backdrop-blur-sm flex items-center justify-center">
              <Heart className="w-3 h-3 text-white" fill="currentColor" />
            </div>
          </div>
          
          {/* Glow effect */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-pink-400/20 to-purple-400/20 rounded-full blur-xl"></div>
        </div>
        
        {/* Small decorative elements */}
        <div className="absolute bottom-0 left-1/4 w-4 h-4 bg-gradient-to-r from-yellow-300 to-orange-300 rounded-full opacity-80"></div>
        <div className="absolute bottom-8 right-1/4 w-3 h-3 bg-gradient-to-r from-blue-300 to-cyan-300 rounded-full opacity-70"></div>
      </div>

      <p className="text-white/80 text-lg mb-8">
        {isAuthenticated 
          ? `안녕하세요 ${user?.name}님! ${selectedImage ? '멋진 프로필 사진이네요!' : '오늘도 멋진 하루 되세요!'}`
          : selectedImage 
            ? '멋진 프로필 사진이네요!' 
            : '바로 지금, 꿈의 사랑을 만나보세요'
        }
      </p>
    </div>
  );
};