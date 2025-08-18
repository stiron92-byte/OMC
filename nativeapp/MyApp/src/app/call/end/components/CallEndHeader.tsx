// src/app/call/end/components/CallEndHeader.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CallEndHeaderProps {
  // onBack prop 제거 (더 이상 필요하지 않음)
}

export const CallEndHeader = ({}: CallEndHeaderProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>통화 완료</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 24,
    position: 'relative',
    zIndex: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
});
