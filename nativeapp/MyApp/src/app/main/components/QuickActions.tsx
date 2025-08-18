// src/app/main/components/QuickActions.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

interface QuickActionsProps {
  isAuthenticated: boolean;
  onCameraClick: () => void;
}

export const QuickActions = ({ isAuthenticated, onCameraClick }: QuickActionsProps) => {
  const navigation = useNavigation<any>();

  const handleMatchingClick = () => {
    console.log('💕 1:1 매칭 버튼 클릭 - 로그인 상태:', isAuthenticated);
    if (!isAuthenticated) {
      console.log('🚫 로그인이 필요합니다. 로그인 페이지로 이동합니다.');
      navigation.navigate('Login');
    } else {
      console.log('✅ 로그인 상태 확인됨. 매칭 페이지로 이동합니다.');
      // navigation.navigate('Matching'); // 매칭 페이지가 있을 때 사용
      Alert.alert('알림', '매칭 기능은 추후 구현될 예정입니다.');
    }
  };

  const handleChatClick = () => {
    console.log('💬 채팅 버튼 클릭 - 로그인 상태:', isAuthenticated);
    if (!isAuthenticated) {
      navigation.navigate('Login');
    } else {
      Alert.alert('알림', '채팅 기능은 추후 구현될 예정입니다.');
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={handleMatchingClick}
      >
        <Text style={styles.icon}>👫</Text>
        <Text style={styles.label}>1:1 매칭</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={handleChatClick}
      >
        <Text style={styles.icon}>💬</Text>
        <Text style={styles.label}>채팅</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.actionButton}
        onPress={onCameraClick}
      >
        <Text style={styles.icon}>📷</Text>
        <Text style={styles.label}>프로필</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  icon: {
    fontSize: 32,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
  },
}); 