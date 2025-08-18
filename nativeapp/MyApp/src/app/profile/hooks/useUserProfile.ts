// src/app/profile/hooks/useUserProfile.ts
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { httpAuth } from '../../../lib/httpClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  profileImage: string;
  hearts: number;
  interestReceived: number;
  isVerified: boolean;
  registrationProgress: number;
}

// 이미지 URL 유효성 검사 및 기본값 반환 함수
const getValidImageUrl = (imageUrl: string | null | undefined, gender?: string): string => {
  // imageUrl이 유효한지 확인
  if (imageUrl && 
      typeof imageUrl === 'string' && 
      imageUrl.trim() !== '' && 
      imageUrl !== 'null' && 
      imageUrl !== 'undefined') {
    return imageUrl;
  }
  
  // 기본 이미지 반환 (성별에 따라)
  return gender === 'female' ? 'senior_woman' : 'senior_man';
};

export const useUserProfile = () => {
  const [userInfo, setUserInfo] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // AuthContext에서 사용자 정보 가져오기
  const { state } = useAuth();

  // API에서 사용자 프로필 정보 가져오기
  const fetchUserProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // AsyncStorage에서 userCode 가져오기
      const userCode = await AsyncStorage.getItem('userCode');

      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다. 로그인 상태를 확인해주세요.');
      }

      console.log('🚀 마이페이지 API 호출 시작 - userCode:', userCode);
      
      const response = await httpAuth.get(`/api/v1/mypage/${userCode}`);
      
      console.log('✅ 마이페이지 API 응답:', response);
      console.log('✅ 응답 데이터:', response.data);

      // stage_status를 기반으로 완성도 계산
      const calculateProgress = (stageStatus: unknown): number => {
        if (!stageStatus || typeof stageStatus !== 'object') return 0;
        
        const status = stageStatus as Record<string, unknown>;
        const steps = [
          status.basic_signup,
          status.survey_completed,
          status.document_verified
        ];
        
        const completedSteps = steps.filter(Boolean).length;
        const totalSteps = steps.length;
        
        return Math.round((completedSteps / totalSteps) * 100);
      };

      // 인증 상태 확인 (모든 단계가 완료되어야 인증 완료)
      const calculateVerificationStatus = (stageStatus: unknown): boolean => {
        if (!stageStatus || typeof stageStatus !== 'object') return false;
        
        const status = stageStatus as Record<string, unknown>;
        return !!(status.basic_signup && 
                 status.survey_completed && 
                 status.document_verified);
      };

      // AuthContext에서 user 정보 가져오기 (stage_status 포함)
      const authUser = state.user;
      
      // 안전한 속성 접근
      let stageStatus = null;
      if (authUser && typeof authUser === 'object' && 'stage_info' in authUser) {
        const stageInfo = authUser.stage_info;
        if (stageInfo && typeof stageInfo === 'object' && 'stage_status' in stageInfo) {
          stageStatus = stageInfo.stage_status;
        }
      }
      
      console.log('📊 stage_status:', stageStatus);

      // API 응답 데이터를 컴포넌트에서 사용할 형태로 변환
      const profileData: UserProfile = {
        name: response.data.name || '사용자',
        age: response.data.age || 0,
        location: response.data.location || '지역 정보 없음',
        job: response.data.job || '직업 정보 없음',
        profileImage: getValidImageUrl(response.data.profile_photo_url, response.data.gender),
        hearts: response.data.heart_balance || 0,
        interestReceived: response.data.like_count || 0,
        isVerified: calculateVerificationStatus(stageStatus),
        registrationProgress: calculateProgress(stageStatus)
      };

      console.log('📈 계산된 완성도:', profileData.registrationProgress);
      console.log('✅ 계산된 인증상태:', profileData.isVerified);

      setUserInfo(profileData);

    } catch (error: any) {
      console.error('❌ 마이페이지 API 호출 실패:', error);
      setError('프로필 정보를 불러오는데 실패했습니다.');
      
      // 에러 발생 시 기본값 설정
      setUserInfo({
        name: '사용자',
        age: 0,
        location: '지역 정보 없음',
        job: '직업 정보 없음',
        profileImage: 'senior_man', // 기본 이미지
        hearts: 0,
        interestReceived: 0,
        isVerified: false,
        registrationProgress: 0
      });
    } finally {
      setLoading(false);
    }
  }, [state.user]);

  // 컴포넌트 마운트 및 인증 상태 변경 시 API 호출
  useEffect(() => {
    if (state.isAuthenticated && !state.loading) {
      fetchUserProfile();
    }
  }, [state.isAuthenticated, state.loading, fetchUserProfile]);

  return {
    userInfo,
    loading,
    error,
    refetch: fetchUserProfile
  };
}; 