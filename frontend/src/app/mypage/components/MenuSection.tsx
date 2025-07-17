// src/app/mypage/components/MenuSection.tsx
'use client'
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useMenuItems } from '../hooks/useMenuItems';

interface UserProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  profileImage: string;
  hearts: number;
  interestReceived: number;
  isVerified: boolean;
  registrationProgress: number;
}

interface MenuSectionProps {
  userInfo: UserProfile | null;
}

export const MenuSection = ({ userInfo }: MenuSectionProps) => {
  const menuItems = useMenuItems(userInfo);

  return (
    <div className="px-6">
      {menuItems.map((category, categoryIndex) => (
        <div key={categoryIndex} className="mb-8">
          <h3 className="text-white/80 font-semibold text-sm mb-4 px-2">
            {category.category}
          </h3>
          <div className="space-y-3">
            {category.items.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="w-full bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/20 transition-all duration-200 group"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <div className="flex-1 text-left">
                    <h4 className="text-white font-semibold mb-1">{item.title}</h4>
                    <p className="text-white/60 text-sm">{item.subtitle}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {item.badge && (
                      <span className="bg-pink-500/20 text-pink-400 px-2 py-1 rounded-full text-xs font-medium">
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight className="w-5 h-5 text-white/40 group-hover:text-white/60 transition-colors" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};