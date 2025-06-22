// src/app/call/components/EventButton.tsx
'use client'
import React from 'react';
import { Phone } from 'lucide-react';

interface EventButtonProps {
  mounted: boolean;
  isEventTime: boolean;
  onEventClick: () => void;
}

export const EventButton = ({ mounted, isEventTime, onEventClick }: EventButtonProps) => {
  return (
    <>
      {/* Event Button */}
      <button
        onClick={onEventClick}
        className="w-full py-5 rounded-2xl font-bold text-xl transition-all duration-200 flex items-center justify-center space-x-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-xl hover:shadow-2xl transform hover:scale-[1.02] animate-pulse-glow"
      >
        <Phone className="w-6 h-6" />
        <span>88통화 참여하기</span>
      </button>

      {(!mounted || !isEventTime) && (
        <p className="text-center text-sm text-gray-400">
          매일 저녁 8시부터 8분간 진행됩니다
        </p>
      )}
    </>
  );
};