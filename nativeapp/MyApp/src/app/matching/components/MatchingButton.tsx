// src/app/matching/components/MatchingButton.tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface MatchingButtonProps {
  onMatching: () => void;
}

export const MatchingButton = ({ onMatching }: MatchingButtonProps) => {
  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onMatching}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['#ec4899', '#8b5cf6']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.icon}>✨</Text>
        <Text style={styles.text}>매칭 시작하기</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 320,
    marginBottom: 20,
    borderRadius: 16,
    shadowColor: '#ec4899',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 16,
  },
  gradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 16,
    gap: 12,
  },
  icon: {
    fontSize: 24,
  },
  text: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
}); 