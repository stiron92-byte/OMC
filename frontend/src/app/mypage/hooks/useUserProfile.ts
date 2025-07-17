// src/app/mypage/hooks/useUserProfile.ts
'use client'
import { useState, useEffect } from 'react';
import { httpAuth } from '@/lib/httpClient';
import { useAuth } from '../../login/store/AuthContext';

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
  // 1. 이미지 URL이 없거나 빈 문자열인 경우
  if (!imageUrl || imageUrl.trim() === '') {
    return gender === 'female' ? '/img/senior_woman.png' : '/img/senior_man.png';
  }
  
  // 2. 유효한 URL 형식인지 간단히 체크
  if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) {
    return imageUrl;
  }
  
  // 3. 그 외의 경우 기본 이미지 반환
  return gender === 'female' ? '/img/senior_woman.png' : '/img/senior_man.png';
};

export const useUserProfile = () => {
  const [userInfo, setUserInfo] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { state } = useAuth();

  // API에서 사용자 프로필 정보 가져오기
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      // TokenManager에서 userCode 가져오기
      const tokenManager = window.__tokenManager;
      const userCode = tokenManager?.getUserCode();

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

    } catch (error) {
      console.error('❌ 마이페이지 API 호출 실패:', error);
      setError('프로필 정보를 불러오는데 실패했습니다.');
      
      // 에러 발생 시 기본값 설정
      setUserInfo({
        name: '사용자',
        age: 0,
        location: '지역 정보 없음',
        job: '직업 정보 없음',
        profileImage: '/img/senior_man.png', // 기본 이미지
        hearts: 0,
        interestReceived: 0,
        isVerified: false,
        registrationProgress: 0
      });
    } finally {
      setLoading(false);
    }
  };

  // 컴포넌트 마운트 및 인증 상태 변경 시 API 호출
  useEffect(() => {
    if (state.isAuthenticated && !state.loading) {
      fetchUserProfile();
    }
  }, [state.isAuthenticated, state.loading]);

  return {
    userInfo,
    loading,
    error,
    refetch: fetchUserProfile
  };
};