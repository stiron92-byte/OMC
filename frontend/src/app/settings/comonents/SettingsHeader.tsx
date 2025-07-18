// src/app/settings/comonents/SettingsHeader.tsx
'use client'
import React from 'react';
import { Settings } from 'lucide-react';

export const SettingsHeader = () => {
  return (
    <div className="mb-10">
      <h1 className="text-2xl font-bold text-white mb-2 flex items-center">
        <Settings className="w-7 h-7 mr-3" />
        설정
      </h1>
      <p className="text-white/70 text-sm">앱 환경을 개인화하고 계정을 관리하세요</p>
    </div>
  );
}; 