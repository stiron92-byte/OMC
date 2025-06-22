// src/app/call/[id]/components/CallHeader.tsx
'use client'
import React from 'react';
import { Clock } from 'lucide-react';

interface CallHeaderProps {
  isConnected: boolean;
  callDuration: number;
  formatTime: (seconds: number) => string;
}

export const CallHeader = ({ isConnected, callDuration, formatTime }: CallHeaderProps) => {
  return (
    <div className="text-center pt-10 pb-6 animate-fade-in relative z-10">
      <h1 className="text-2xl font-bold text-white mb-2">
        {isConnected ? "상대방이 연결되었습니다!" : "상대방을 기다리는 중..."}
      </h1>
      <p className="text-gray-300 text-sm mb-4">
        {isConnected ? "즐거운 대화를 시작해보세요!" : "최대 8분간 통화가 진행됩니다."}
      </p>
      
      {/* 통화 시간 표시 */}
      {isConnected && (
        <div className="flex items-center justify-center space-x-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-2 inline-flex border border-white/20">
          <Clock className="w-4 h-4 text-pink-400" />
          <span className="text-pink-400 font-bold">{formatTime(callDuration)}</span>
          <span className="text-white/60 text-sm">/ 8:00</span>
        </div>
      )}
    </div>
  );
};