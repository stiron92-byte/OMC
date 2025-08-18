// src/app/call/[id]/components/ProfileAvatar.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface ProfileAvatarProps {
  name: string;
  age: number;
  location: string;
  highlight: boolean;
  isUser?: boolean;
}

export const ProfileAvatar = ({ 
  name, 
  age, 
  location, 
  highlight, 
  isUser = false 
}: ProfileAvatarProps) => {
  return (
    <View style={[
      styles.container,
      { opacity: highlight ? 1 : 0.6 }
    ]}>
      <View style={[
        styles.avatarContainer,
        { 
          borderColor: highlight ? '#22c55e' : 'rgba(255, 255, 255, 0.2)',
          shadowColor: highlight ? '#22c55e' : 'transparent',
          shadowOpacity: highlight ? 0.3 : 0,
          shadowRadius: highlight ? 8 : 0,
          elevation: highlight ? 8 : 0,
        }
      ]}>
        <LinearGradient
          colors={isUser ? ['#3b82f6', '#06b6d4'] : ['#ec4899', '#8b5cf6']}
          style={styles.gradient}
        >
          <Text style={styles.emoji}>
            {isUser ? '👨' : '👩'}
          </Text>
        </LinearGradient>
      </View>
      
      <Text style={styles.nameText}>{name}, {age}</Text>
      <Text style={styles.locationText}>{location}</Text>
      {isUser && (
        <Text style={styles.userLabel}>나</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  avatarContainer: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 48,
  },
  nameText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  locationText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    marginTop: 2,
  },
  userLabel: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
}); 