// src/app/call/end/components/PartnerProfile.tsx
'use client'
import React from 'react';

interface PartnerInfo {
  name: string;
  age: number;
  location: string;
  avatar: string;
}

interface PartnerProfileProps {
  partnerInfo: PartnerInfo;
}

export const PartnerProfile = ({ partnerInfo }: PartnerProfileProps) => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.style.display = 'none';
    if (target.nextSibling instanceof HTMLElement) {
      target.nextSibling.style.display = 'flex';
    }
  };

  return (
    <div className="text-center mb-8 animate-slide-up">
      <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-pink-400/50 bg-gradient-to-r from-pink-500 to-purple-500">
        <img 
          src={partnerInfo.avatar}
          alt={`${partnerInfo.name} 프로필`}
          className="w-full h-full object-cover"
          onError={handleImageError}
        />
        <div className="w-full h-full bg-gradient-to-r from-pink-500 to-purple-500 flex items-center justify-center text-3xl" style={{display: 'none'}}>
          👩
        </div>
      </div>
      <h3 className="text-xl font-bold text-white mb-1">
        {partnerInfo.name}, {partnerInfo.age}
      </h3>
      <p className="text-gray-300 text-sm">{partnerInfo.location}</p>
    </div>
  );
};