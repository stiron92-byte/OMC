// src/app/call/end/hooks/useCallEnd.ts
import { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';

export const useCallEnd = () => {
  const navigation = useNavigation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    console.log('📱 통화 종료 화면 마운트');
  }, []);

  const handleInstantMatch = () => {
    Alert.alert('즉시 매칭', '이 분과 다시 매칭하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '매칭하기',
        onPress: () => {
          console.log('💕 즉시 매칭 신청');
          // 즉시 매칭 신청
          Alert.alert(
            '매칭 신청',
            '매칭 신청이 전송되었습니다.\n상대방이 수락하면 알림을 보내드릴게요!',
            [
              {
                text: '확인',
                onPress: () => {
                  // 홈으로 돌아가기
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'MainApp' as never }],
                  });
                },
              },
            ],
          );
        },
      },
    ]);
  };

  const handleOneOnOneMatch = () => {
    Alert.alert('1:1 매칭', '이 상대방과 1:1 매칭을 신청하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      {
        text: '신청',
        onPress: () => {
          console.log('💕 1:1 매칭 신청');
          Alert.alert(
            '매칭 신청 완료',
            '1:1 매칭이 신청되었습니다. 상대방이 수락하면 알림을 보내드릴게요!',
            [{ text: '확인', onPress: handleBackToMain }],
          );
        },
      },
    ]);
  };

  const handleBackToMain = () => {
    console.log('🏠 메인으로 돌아가기');
    // 홈으로 안전하게 돌아가기
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainApp' as never }],
    });
  };

  return {
    mounted,
    handleInstantMatch,
    handleOneOnOneMatch,
    handleBackToMain,
  };
};
