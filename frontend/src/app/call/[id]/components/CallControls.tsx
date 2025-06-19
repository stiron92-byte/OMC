// src/app/call/[id]/components/CallControls.tsx
'use client'
import React from 'react';
import { AlertCircle, Volume2, PhoneOff } from 'lucide-react';

interface CallControlsProps {
  isConnected: boolean;
  isSpeakerOn: boolean;
  onReport: () => void;
  onToggleSpeaker: () => void;
  onEndCall: () => void;
}

export const CallControls = ({
  isConnected,
  isSpeakerOn,
  onReport,
  onToggleSpeaker,
  onEndCall
}: CallControlsProps) => {
  return (
    <div className="px-6 pb-8 relative z-20">
      <div className="flex justify-between items-center gap-4">
        <button 
          onClick={onReport}
          className="flex flex-col items-center justify-center w-20 h-20 bg-white/10 hover:bg-red-500/80 text-red-400 hover:text-white rounded-2xl shadow-lg transition-all duration-200 backdrop-blur-md border border-white/20"
        >
          <AlertCircle className="w-7 h-7 mb-1" />
          <span className="text-xs font-semibold">신고하기</span>
        </button>
        
        <button 
          onClick={onToggleSpeaker}
          className={`flex flex-col items-center justify-center w-20 h-20 backdrop-blur-md rounded-2xl shadow-lg transition-all duration-200 border border-white/20 ${
            isSpeakerOn 
              ? 'bg-green-500/80 text-white' 
              : 'bg-white/10 hover:bg-green-500/80 text-green-400 hover:text-white'
          }`}
        >
          <Volume2 className="w-7 h-7 mb-1" />
          <span className="text-xs font-semibold">스피커</span>
        </button>
        
        <button 
          onClick={onEndCall}
          className="flex flex-col items-center justify-center w-20 h-20 bg-white/10 hover:bg-red-500/80 text-gray-300 hover:text-white rounded-2xl shadow-lg transition-all duration-200 backdrop-blur-md border border-white/20"
        >
          <PhoneOff className="w-7 h-7 mb-1" />
          <span className="text-xs font-semibold">통화종료</span>
        </button>
      </div>
      
      <p className="text-center text-sm text-gray-400 mt-4">
        {isConnected 
          ? '즐거운 대화를 나누세요!' 
          : '잠시만 기다려주세요...'
        }
      </p>
    </div>
  );
};