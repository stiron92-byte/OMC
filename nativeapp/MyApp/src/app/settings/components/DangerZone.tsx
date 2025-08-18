// src/app/settings/components/DangerZone.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface DangerZoneItem {
  icon: string;
  title: string;
  action: () => void;
  color: string;
}

interface DangerZoneProps {
  items: DangerZoneItem[];
}

export const DangerZone = ({ items }: DangerZoneProps) => {
  const getColorStyles = (color: string) => {
    switch (color) {
      case 'red':
        return {
          backgroundColor: 'rgba(239, 68, 68, 0.2)', // red-500/20
          textColor: '#fca5a5', // red-300
        };
      case 'orange':
        return {
          backgroundColor: 'rgba(249, 115, 22, 0.2)', // orange-500/20
          textColor: '#fdba74', // orange-300
        };
      case 'red-600':
        return {
          backgroundColor: 'rgba(220, 38, 38, 0.2)', // red-600/20
          textColor: '#f87171', // red-400
        };
      default:
        return {
          backgroundColor: 'rgba(239, 68, 68, 0.2)', // red-500/20
          textColor: '#fca5a5', // red-300
        };
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>위험 구역</Text>
      <View style={styles.itemsContainer}>
        {items.map((item, index) => {
          const colorStyles = getColorStyles(item.color);
          
          return (
            <TouchableOpacity 
              key={index}
              style={[
                styles.item,
                { backgroundColor: colorStyles.backgroundColor }
              ]}
              onPress={item.action}
              activeOpacity={0.7}
            >
              <View style={styles.itemContent}>
                <Text style={[styles.icon, { color: colorStyles.textColor }]}>
                  {item.icon}
                </Text>
                <Text style={[styles.itemTitle, { color: colorStyles.textColor }]}>
                  {item.title}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: colorStyles.textColor }]}>
                ›
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 32,
    padding: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.1)', // red-500/10
    borderColor: 'rgba(239, 68, 68, 0.2)', // red-400/20
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 32,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fca5a5', // red-300
    marginBottom: 12,
  },
  itemsContainer: {
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 12,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 20,
    marginRight: 12,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  chevron: {
    fontSize: 20,
    marginLeft: 12,
  },
}); 