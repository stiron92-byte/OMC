// src/app/call/[id]/components/ProfileAvatar.tsx
'use client'
import React from 'react';

interface ProfileAvatarProps {
  src: string;
  alt: string;
  name: string;
  age: number;
  location: string;
  highlight: boolean;
  isUser?: boolean;
}

export const ProfileAvatar = ({ 
  src, 
  alt, 
  name, 
  age, 
  location, 
  highlight, 
  isUser = false 
}: ProfileAvatarProps) => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.style.display = 'none';
    if (target.nextSibling instanceof HTMLElement) {
      target.nextSibling.style.display = 'flex';
    }
  };

  return (
    <div className={`flex flex-col items-center transition-all duration-500 ${
      highlight ? '' : 'opacity-60 blur-[2px]'
    }`}>
      <div className={`w-28 h-28 rounded-full overflow-hidden border-4 transition-all duration-300 ${
        highlight 
          ? 'border-green-400 shadow-lg shadow-green-400/30' 
          : 'border-white/20'
      } bg-gradient-to-r ${
        isUser ? 'from-blue-500 to-cyan-500' : 'from-pink-500 to-purple-500'
      } mb-3`}>
        <img 
          src={src} 
          alt={alt} 
          className="w-full h-full object-cover"
          onError={handleImageError}
        />
        <div className={`w-full h-full bg-gradient-to-r ${
          isUser ? 'from-blue-500 to-cyan-500' : 'from-pink-500 to-purple-500'
        } flex items-center justify-center text-4xl`} style={{display: 'none'}}>
          {isUser ? '👨' : '👩'}
        </div>
      </div>
      <span className="text-white/90 text-base font-semibold">{name}, {age}</span>
      <span className="text-white/60 text-xs">{location}</span>
      {isUser && (
        <span className="text-blue-400 text-xs font-medium mt-1">나</span>
      )}
    </div>
  );
};