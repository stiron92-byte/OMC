// src/app/call/components/TimeDisplay.tsx
'use client'
import React from 'react';
import { Zap, Clock } from 'lucide-react';

interface TimeDisplayProps {
  mounted: boolean;
  currentTime: Date;
  isEventTime: boolean;
  timeToEvent: string;
}

export const TimeDisplay = ({ mounted, currentTime, isEventTime, timeToEvent }: TimeDisplayProps) => {
  return (
    <>
      {/* Current Time Display */}
      <div className="text-center">
        <div className="text-white/60 text-sm mb-2">현재 시간</div>
        <div className="text-2xl font-bold text-white">
          {mounted ? currentTime.toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }) : '--:--:--'}
        </div>
      </div>

      {/* Event Status */}
      {mounted && isEventTime ? (
        <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-md rounded-2xl p-6 border border-green-400/30 text-center">
          <div className="w-12 h-12 bg-green-500 rounded-full mx-auto flex items-center justify-center mb-4 animate-pulse">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-green-400 mb-2">88통화 진행중!</h3>
          <p className="text-sm text-gray-300">지금 바로 참여하실 수 있습니다</p>
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center">
          <div className="w-12 h-12 bg-orange-500 rounded-full mx-auto flex items-center justify-center mb-4">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">다음 88통화까지</h3>
          <div className="text-3xl font-bold text-orange-400 mb-2">
            {mounted ? timeToEvent : '--:--:--'}
          </div>
          <p className="text-sm text-gray-300">매일 저녁 8시에 만나요!</p>
        </div>
      )}
    </>
  );
};