// src/app/(main)/components/BackgroundElements.tsx
'use client'
import React from 'react';
import { Heart } from 'lucide-react';

export const BackgroundElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Stars */}
      <div className="absolute top-20 left-10 w-1 h-1 bg-white rounded-full opacity-60 animate-pulse"></div>
      <div className="absolute top-32 right-20 w-1.5 h-1.5 bg-white rounded-full opacity-80 animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="absolute top-48 left-24 w-1 h-1 bg-white rounded-full opacity-70 animate-pulse" style={{animationDelay: '2s'}}></div>
      <div className="absolute top-64 right-32 w-2 h-2 bg-white rounded-full opacity-50 animate-pulse" style={{animationDelay: '0.5s'}}></div>
      
      {/* Floating Hearts */}
      <div className="absolute top-40 right-16 opacity-20">
        <Heart className="w-8 h-8 text-pink-300 animate-pulse" fill="currentColor" />
      </div>
      <div className="absolute bottom-40 left-12 opacity-15">
        <Heart className="w-12 h-12 text-rose-300 animate-bounce" fill="currentColor" style={{animationDelay: '1.5s'}} />
      </div>
      
      {/* Abstract Shapes */}
      <div className="absolute top-60 left-8 w-16 h-16 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-sm"></div>
      <div className="absolute bottom-60 right-8 w-24 h-24 bg-gradient-to-br from-blue-400/15 to-purple-400/15 rounded-full blur-md"></div>
      
      {/* Curved Line */}
      <svg className="absolute top-32 right-0 w-32 h-32 opacity-30" viewBox="0 0 100 100">
        <path d="M20 80 Q 50 20 80 60" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" />
      </svg>
    </div>
  );
};