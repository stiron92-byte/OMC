// src/app/profile/components/BackgroundElements.tsx
'use client'
import React from 'react';
import { Heart, Star, User } from 'lucide-react';

export const BackgroundElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* 배경 하트들 */}
      <Heart className="absolute top-16 left-8 text-pink-400/15 w-6 h-6 animate-pulse" />
      <Heart className="absolute top-32 right-6 text-purple-400/20 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
      <Heart className="absolute top-48 left-4 text-indigo-400/15 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
      <Heart className="absolute bottom-32 right-8 text-pink-400/15 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
      <Heart className="absolute bottom-48 left-8 text-purple-400/20 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      
      {/* 별 아이콘들 */}
      <Star className="absolute top-24 right-12 text-yellow-400/20 w-5 h-5 animate-pulse" style={{animationDelay: '0.8s'}} />
      <Star className="absolute bottom-40 left-12 text-yellow-400/15 w-4 h-4 animate-bounce" style={{animationDelay: '2.5s'}} />
      
      {/* 사용자 아이콘들 */}
      <User className="absolute top-40 left-6 text-blue-400/15 w-6 h-6 animate-pulse" style={{animationDelay: '3s'}} />
      <User className="absolute bottom-24 right-4 text-blue-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '1.8s'}} />
      
      {/* 그라데이션 오버레이 */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-pink-500/10 to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-tl from-purple-500/10 to-transparent rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-r from-indigo-500/5 to-pink-500/5 rounded-full blur-3xl" />
    </div>
  );
}; 