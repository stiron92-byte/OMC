import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';

const CallRoomScreen = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    // 3초 후 연결 시뮬레이션
    const timer = setTimeout(() => setIsConnected(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isConnected) return;
    const timer = setInterval(() => setCallDuration(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [isConnected]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.statusText}>
          {isConnected ? '연결됨' : '연결 중...'}
        </Text>
        {isConnected && (
          <Text style={styles.durationText}>{formatTime(callDuration)}</Text>
        )}
      </View>
      
      <View style={styles.profileSection}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileAvatarText}>👤</Text>
        </View>
        <Text style={styles.profileName}>익명 사용자</Text>
      </View>

      <View style={styles.controlsSection}>
        <TouchableOpacity 
          style={styles.endCallButton}
          onPress={() => Alert.alert('통화 종료', '통화를 종료하시겠습니까?')}
        >
          <Text style={styles.endCallText}>통화 종료</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  header: {
    alignItems: 'center',
    padding: 24,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 16,
  },
  durationText: {
    color: '#ec4899',
    fontSize: 24,
    fontWeight: 'bold',
  },
  profileSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 120,
    height: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileAvatarText: {
    fontSize: 64,
    color: '#ffffff',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  controlsSection: {
    padding: 24,
  },
  endCallButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  endCallText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default CallRoomScreen; 