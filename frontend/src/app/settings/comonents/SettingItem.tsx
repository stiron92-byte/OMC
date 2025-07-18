// src/app/settings/comonents/SettingItem.tsx
'use client'
import React from 'react';
import { ChevronRight, ToggleLeft, ToggleRight, LucideIcon } from 'lucide-react';

interface SettingItemProps {
  icon: LucideIcon;
  title: string;
  description: string;
  type: 'toggle' | 'navigation';
  value?: boolean;
  action: () => void;
}

export const SettingItem = ({ icon: Icon, title, description, type, value, action }: SettingItemProps) => {
  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
            <Icon className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1">
            <h4 className="text-white font-semibold mb-1">
              {title}
            </h4>
            <p className="text-white/60 text-sm">
              {description}
            </p>
          </div>
        </div>
        
        {type === 'toggle' ? (
          <button
            onClick={action}
            className="flex-shrink-0 ml-4"
          >
            {value ? (
              <ToggleRight className="w-8 h-8 text-green-400" />
            ) : (
              <ToggleLeft className="w-8 h-8 text-gray-400" />
            )}
          </button>
        ) : (
          <button
            onClick={action}
            className="flex-shrink-0 ml-4"
          >
            <ChevronRight className="w-6 h-6 text-white/60" />
          </button>
        )}
      </div>
    </div>
  );
}; 