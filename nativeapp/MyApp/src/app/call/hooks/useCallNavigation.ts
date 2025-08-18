// src/app/call/hooks/useCallNavigation.ts
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { useIsAuthenticated } from '../../../shared/contexts/AuthContext';

export const useCallNavigation = () => {
  const navigation = useNavigation();
  const isAuthenticated = useIsAuthenticated();

  const handleEventClick = () => {
    console.log('🔥 88통화 참여하기 클릭');
    
    // 🔒 로그인 체크
    if (!isAuthenticated) {
      Alert.alert(
        '로그인 필요',
        '88통화 참여를 위해 로그인이 필요합니다.',
        [
          { 
            text: '취소', 
            style: 'cancel' 
          },
          {
            text: '로그인',
            onPress: () => {
              console.log('🚀 로그인 페이지로 이동');
              // @ts-ignore - React Navigation 타입 무시
              navigation.navigate('Login');
            },
          },
        ]
      );
      return;
    }
    
    // 실제 통화방으로 이동 (로그인된 사용자만)
    const callId = `call_${Date.now()}`;
    
    Alert.alert(
      '88통화 시작',
      '통화방에 입장하시겠습니까?',
      [
        { 
          text: '취소', 
          style: 'cancel' 
        },
        {
          text: '입장',
          onPress: () => {
            console.log('🚀 통화방 입장:', callId);
            // @ts-ignore - React Navigation 타입 무시
            navigation.navigate('CallRoom', { callId });
          },
        },
      ]
    );
  };

  return {
    handleEventClick
  };
}; 