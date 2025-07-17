// src/app/profile/edit/components/BackgroundElements.tsx
'use client'
import React from 'react';
import { Edit3, Settings, User } from 'lucide-react';

export const BackgroundElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* 배경 아이콘들 */}
      <Edit3 className="absolute top-16 left-8 text-blue-400/15 w-6 h-6 animate-pulse" />
      <Settings className="absolute top-32 right-6 text-purple-400/20 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
      <User className="absolute top-48 left-4 text-indigo-400/15 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
      <Edit3 className="absolute bottom-32 right-8 text-blue-400/15 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
      <Settings className="absolute bottom-48 left-8 text-purple-400/20 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
      
      {/* 그라데이션 오버레이 */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-gradient-to-tl from-purple-500/10 to-transparent rounded-full blur-3xl" />
    </div>
  );
}; 