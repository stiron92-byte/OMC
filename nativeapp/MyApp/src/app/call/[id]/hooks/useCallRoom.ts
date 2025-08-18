// src/app/call/[id]/hooks/useCallRoom.ts
import { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';

export const useCallRoom = (callId: string) => {
  const navigation = useNavigation();
  const [isConnected, setIsConnected] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 컴포넌트 마운트
  useEffect(() => {
    setMounted(true);
    console.log('📞 통화방 입장:', callId);
    
    // 연결 시뮬레이션
    const connectionTimer = setTimeout(() => {
      setIsConnected(true);
      console.log('✅ 통화 연결 완료');
    }, 2000);

    return () => clearTimeout(connectionTimer);
  }, [callId]);

  // 통화 시간 타이머
  useEffect(() => {
    if (!isConnected) return;

    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isConnected]);

  // 시간 포맷팅
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 스피커 토글
  const handleToggleSpeaker = () => {
    setIsSpeakerOn(prev => !prev);
    console.log('🔊 스피커:', !isSpeakerOn ? 'ON' : 'OFF');
  };

  // 통화 종료
  const handleEndCall = () => {
    Alert.alert(
      '통화 종료',
      '정말 통화를 종료하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '종료',
          style: 'destructive',
          onPress: () => {
            console.log('📞 통화 종료');
            // @ts-ignore - React Navigation 타입 무시
            navigation.navigate('CallEnd', { 
              callId,
              duration: callDuration 
            });
          },
        },
      ]
    );
  };

  return {
    isConnected,
    callDuration,
    isSpeakerOn,
    mounted,
    formatTime,
    handleToggleSpeaker,
    handleEndCall
  };
}; 