// src/app/call/components/GenderProfiles.tsx
'use client'
import React from 'react';
import { Heart } from 'lucide-react';

export const GenderProfiles = () => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.style.display = 'none';
    if (target.nextSibling instanceof HTMLElement) {
      target.nextSibling.style.display = 'flex';
    }
  };

  return (
    <div className="flex justify-center items-center space-x-8 mb-8 animate-slide-up">
      {/* Male Photo */}
      <div className="flex flex-col items-center">
        <div className="w-28 h-36 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl shadow-xl mb-3 overflow-hidden border-2 border-white/20">
          <img 
            src="/img/senior_man.png"
            alt="남성 프로필"
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
          <div className="w-full h-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-4xl" style={{display: 'none'}}>
            👨
          </div>
        </div>
        <span className="text-white/80 text-sm font-medium">남성</span>
      </div>

      {/* Heart Connection */}
      <div className="flex items-center">
        <Heart className="w-8 h-8 text-pink-400 animate-pulse" fill="currentColor" />
      </div>

      {/* Female Photo */}
      <div className="flex flex-col items-center">
        <div className="w-28 h-36 bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl shadow-xl mb-3 overflow-hidden border-2 border-white/20">
          <img 
            src="/img/senior_woman.png"
            alt="여성 프로필"
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
          <div className="w-full h-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-4xl" style={{display: 'none'}}>
            👩
          </div>
        </div>
        <span className="text-white/80 text-sm font-medium">여성</span>
      </div>
    </div>
  );
};