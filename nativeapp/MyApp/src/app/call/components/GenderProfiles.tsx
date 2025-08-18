// src/app/call/components/GenderProfiles.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const GenderProfiles = () => {
  return (
    <View style={styles.container}>
      <View style={styles.profileContainer}>
        <View style={styles.profileCard}>
          <Text style={styles.profileIcon}>👨</Text>
          <Text style={styles.profileLabel}>남성</Text>
        </View>
        
        <View style={styles.connectLine} />
        
        <View style={styles.profileCard}>
          <Text style={styles.profileIcon}>👩</Text>
          <Text style={styles.profileLabel}>여성</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    width: 100,
  },
  profileIcon: {
    fontSize: 48,
    marginBottom: 8,
  },
  profileLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  connectLine: {
    width: 60,
    height: 2,
    backgroundColor: '#ec4899',
    marginHorizontal: 20,
  },
}); 