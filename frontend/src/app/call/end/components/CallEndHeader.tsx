// src/app/call/end/components/CallEndHeader.tsx
'use client'
import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface CallEndHeaderProps {
  onBack: () => void;
}

export const CallEndHeader = ({ onBack }: CallEndHeaderProps) => {
  return (
    <div className="flex items-center justify-between p-6 relative z-10">
      <button 
        onClick={onBack}
        className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
      >
        <ArrowLeft className="w-5 h-5 text-white" />
      </button>
      <h1 className="text-lg font-bold text-white">통화 종료</h1>
      <div className="w-10 h-10"></div>
    </div>
  );
};