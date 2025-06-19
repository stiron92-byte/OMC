// src/app/(main)/components/FeaturedContent.tsx
'use client'
import React from 'react';
import { Camera, Sparkles, MessageCircle } from 'lucide-react';

const featuredContent = [
  { 
    id: 1, 
    title: "오늘의 운세", 
    subtitle: "사랑 운세 확인하기",
    category: "신규",
    bgColor: "from-pink-400 to-rose-500",
    icon: <Sparkles className="w-6 h-6" />
  },
  { 
    id: 2, 
    title: "매칭 스토리", 
    subtitle: "성공한 커플들의 이야기",
    category: "",
    bgColor: "from-purple-400 to-pink-400",
    icon: <MessageCircle className="w-6 h-6" />
  },
  { 
    id: 3, 
    title: "데이트 코스", 
    subtitle: "완벽한 첫 데이트",
    category: "",
    bgColor: "from-blue-400 to-purple-400",
    icon: <Camera className="w-6 h-6" />
  }
];

export const FeaturedContent = () => {
  return (
    <div className="grid grid-cols-2 gap-4 mb-8">
      {featuredContent.map((item) => (
        <div key={item.id} className="relative">
          {item.category && (
            <div className="absolute -top-2 -left-2 z-10">
              <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                {item.category}
              </span>
            </div>
          )}
          <div className={`bg-gradient-to-br ${item.bgColor} rounded-2xl p-4 h-32 relative overflow-hidden`}>
            <div className="absolute top-3 right-3 text-white/80">
              {item.icon}
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-white font-medium text-sm mb-1">{item.title}</h3>
              <p className="text-white/80 text-xs">{item.subtitle}</p>
            </div>
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-full -translate-y-8 translate-x-8"></div>
          </div>
        </div>
      ))}
    </div>
  );
};