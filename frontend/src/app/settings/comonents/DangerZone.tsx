// src/app/settings/comonents/DangerZone.tsx
'use client'
import React from 'react';
import { ChevronRight, LucideIcon } from 'lucide-react';

interface DangerZoneItem {
  icon: LucideIcon;
  title: string;
  action: () => void;
  color: string;
}

interface DangerZoneProps {
  items: DangerZoneItem[];
}

export const DangerZone = ({ items }: DangerZoneProps) => {
  const getColorClasses = (color: string) => {
    switch (color) {
      case 'red':
        return {
          bg: 'bg-red-500/20',
          hover: 'hover:bg-red-500/30',
          text: 'text-red-300'
        };
      case 'orange':
        return {
          bg: 'bg-orange-500/20',
          hover: 'hover:bg-orange-500/30',
          text: 'text-orange-300'
        };
      case 'red-600':
        return {
          bg: 'bg-red-600/20',
          hover: 'hover:bg-red-600/30',
          text: 'text-red-400'
        };
      default:
        return {
          bg: 'bg-red-500/20',
          hover: 'hover:bg-red-500/30',
          text: 'text-red-300'
        };
    }
  };

  return (
    <div className="mt-8 p-4 bg-red-500/10 rounded-2xl border border-red-400/20">
      <h3 className="text-red-300 font-semibold text-sm mb-3">위험 구역</h3>
      <div className="space-y-3">
        {items.map((item, index) => {
          const colors = getColorClasses(item.color);
          const Icon = item.icon;
          
          return (
            <button 
              key={index}
              onClick={item.action}
              className={`w-full flex items-center justify-between ${colors.bg} rounded-xl p-3 ${colors.hover} transition-colors`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-5 h-5 ${colors.text}`} />
                <span className={`${colors.text} font-medium`}>{item.title}</span>
              </div>
              <ChevronRight className={`w-5 h-5 ${colors.text}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}; 