// src/app/call/end/components/CallCompleteMessage.tsx
'use client'
import React from 'react';
import { Phone, Clock } from 'lucide-react';

interface CallCompleteMessageProps {
  callDuration: number;
}

export const CallCompleteMessage = ({ callDuration }: CallCompleteMessageProps) => {
  // 시간 포맷 함수
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="text-center mb-8 animate-fade-in">
      <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full mx-auto flex items-center justify-center shadow-2xl mb-6 animate-bounce-in">
        <Phone className="w-10 h-10 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">통화가 완료되었습니다!</h2>
      <p className="text-gray-300 mb-4">즐거운 시간이었나요?</p>
      
      {/* 통화 시간 표시 */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 inline-block">
        <div className="flex items-center space-x-2 text-pink-400">
          <Clock className="w-4 h-4" />
          <span className="font-bold">통화 시간: {formatTime(callDuration)}</span>
        </div>
      </div>
    </div>
  );
};