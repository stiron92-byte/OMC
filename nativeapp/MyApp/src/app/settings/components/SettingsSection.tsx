// src/app/settings/components/SettingsSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SettingItem } from './SettingItem';

interface SettingItemData {
  icon: string;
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
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      
      <View style={styles.itemsContainer}>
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
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  itemsContainer: {
    // 각 SettingItem의 marginBottom으로 간격 조절
  },
}); 