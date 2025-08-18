// src/app/settings/components/AppInfo.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const AppInfo = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.version}>앱 버전 1.0.0</Text>
      <Text style={styles.copyright}>© 2024 OMC. All rights reserved.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 32,
    alignItems: 'center',
    marginBottom: 40,
  },
  version: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.4)',
    marginBottom: 4,
  },
  copyright: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.4)',
  },
}); 