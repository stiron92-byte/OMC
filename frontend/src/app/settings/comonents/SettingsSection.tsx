// src/app/settings/comonents/SettingsSection.tsx
'use client'
import React from 'react';
import { SettingItem } from './SettingItem';
import { LucideIcon } from 'lucide-react';

interface SettingItemData {
  icon: LucideIcon;
  title: string;
  description: string;
  type: 'toggle' | 'navigation';
  value?: boolean;
  action: () => void;
}

interface SettingsSectionProps {
  title: string;
  items: SettingItemData[];
}

export const SettingsSection = ({ title, items }: SettingsSectionProps) => {
  return (
    <div className="mb-8">
      <h3 className="text-white/80 font-semibold text-sm mb-4 px-2">
        {title}
      </h3>
      
      <div className="space-y-3">
        {items.map((item, index) => (
          <SettingItem
            key={index}
            icon={item.icon}
            title={item.title}
            description={item.description}
            type={item.type}
            value={item.value}
            action={item.action}
          />
        ))}
      </div>
    </div>
  );
}; 