// src/app/call/components/CallHeader.tsx
'use client'
import React from 'react';
import { Phone } from 'lucide-react';

export const CallHeader = () => {
  return (
    <div className="text-center mb-8 animate-fade-in">
      <div className="w-24 h-24 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-pulse">
        <Phone className="w-12 h-12 text-white" />
      </div>
      <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
        <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
          88통화
        </span>
      </h1>
      <p className="text-gray-300 text-lg leading-relaxed">
        매일 저녁 8시, 8분간<br />
        랜덤 이성과의 특별한 만남
      </p>
    </div>
  );
};