// src/app/settings/comonents/BackgroundElements.tsx
'use client'
import React from 'react';

export const BackgroundElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute top-10 left-10 w-20 h-20 bg-pink-500/20 rounded-full blur-xl"></div>
      <div className="absolute top-32 right-8 w-16 h-16 bg-purple-500/20 rounded-full blur-lg"></div>
      <div className="absolute bottom-40 left-6 w-24 h-24 bg-blue-500/20 rounded-full blur-xl"></div>
      <div className="absolute bottom-20 right-12 w-18 h-18 bg-indigo-500/20 rounded-full blur-lg"></div>
    </div>
  );
}; 