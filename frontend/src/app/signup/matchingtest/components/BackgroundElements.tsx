// src/app/signup/matchingtest/components/BackgroundElements.tsx
'use client'
import React from 'react';
import { Heart } from 'lucide-react';

export const BackgroundElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <Heart className="absolute top-20 left-8 text-pink-400/20 w-6 h-6 animate-pulse" />
      <Heart className="absolute top-40 right-6 text-purple-400/30 w-8 h-8 animate-bounce" style={{animationDelay: '1s'}} />
      <Heart className="absolute bottom-32 right-8 text-indigo-400/20 w-5 h-5 animate-bounce" style={{animationDelay: '0.5s'}} />
      <Heart className="absolute top-60 left-6 text-indigo-400/20 w-4 h-4 animate-pulse" style={{animationDelay: '2s'}} />
      <Heart className="absolute bottom-60 left-12 text-purple-400/30 w-7 h-7 animate-pulse" style={{animationDelay: '1.5s'}} />
    </div>
  );
};