// src/app/matching/hooks/useMatching.ts
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { startMatching } from '../api/matchingApi';
import { useIsAuthenticated } from '../../../shared/contexts/AuthContext';

export const useMatching = () => {
  const [isMatching, setIsMatching] = useState(false);
  const navigation = useNavigation();
  const isAuthenticated = useIsAuthenticated();

  const handleMatching = async () => {
    console.log('🎯 매칭 시작...');

    // 🔒 로그인 체크
    if (!isAuthenticated) {
      Alert.alert(
        '로그인 필요',
        '매칭 서비스를 이용하려면 로그인이 필요합니다.',
        [
          {
            text: '취소',
            style: 'cancel',
          },
          {
            text: '로그인',
            onPress: () => {
              console.log('🚀 로그인 페이지로 이동');
              // @ts-ignore - React Navigation 타입 무시
              navigation.navigate('Login');
            },
          },
        ],
      );
      return;
    }

    setIsMatching(true);

    try {
      console.log('📡 매칭 API 호출 중...', {
        max_candidates: 5,
        min_score: 0.3,
      });

      // 실제 API 호출
      const response = await startMatching({
        max_candidates: 5,
        min_score: 0.3,
      });

      console.log('📨 API 응답:', response);

      // 3초 후 결과 페이지로 이동 (매칭 진행 시뮬레이션)
      setTimeout(() => {
        if (response.success && response.matching_id) {
          console.log('✅ 매칭 성공! ID:', response.matching_id);
          // @ts-ignore - React Navigation 타입 무시
          navigation.navigate('MatchingResult', {
            matchingId: response.matching_id,
          });
        } else {
          console.log('⚠️ 매칭 실패, fallback ID 사용');
          // 매칭 실패 시 fallback ID 사용
          const fallbackId = 'match_' + Date.now();
          console.log('🔄 Fallback ID:', fallbackId);
          // @ts-ignore - React Navigation 타입 무시
          navigation.navigate('MatchingResult', { matchingId: fallbackId });
        }
        setIsMatching(false);
      }, 3000);
    } catch (error: any) {
      console.error('❌ 매칭 API 호출 실패:', error);

      // 404 에러 처리 - 매칭 가능한 대상이 없는 경우
      if (error.response?.status === 404) {
        setIsMatching(false);
        Alert.alert(
          '매칭 대기열 등록',
          '현재 회원님과 매칭가능한 대상이 없어 대기열에 올려드리겠습니다.\n최대 2주내에 매칭됩니다.',
          [
            {
              text: '확인',
              style: 'default',
              onPress: () => {
                console.log('📝 매칭 대기열 등록 안내 완료');
              },
            },
          ],
        );
        return;
      }

      // 기타 에러 발생 시 fallback ID로 이동 (3초 후)
      setTimeout(() => {
        const fallbackId = 'match_' + Date.now();
        console.log('🔄 에러 발생으로 Fallback ID 사용:', fallbackId);
        // @ts-ignore - React Navigation 타입 무시
        navigation.navigate('MatchingResult', { matchingId: fallbackId });
        setIsMatching(false);
      }, 3000);
    }
  };

  return {
    isMatching,
    handleMatching,
  };
};
