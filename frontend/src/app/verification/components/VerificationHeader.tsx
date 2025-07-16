// src/app/verification/components/VerificationHeader.tsx
'use client'
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const VerificationHeader = () => {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between p-6 relative z-10">
      <button 
        onClick={() => router.back()}
        className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-200"
      >
        <ArrowLeft className="w-5 h-5 text-white" />
      </button>
      <h1 className="text-lg font-bold text-white">서류 인증</h1>
      <div className="w-10 h-10"></div>
    </div>
  );
};