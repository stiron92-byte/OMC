// src/app/profile/edit/hooks/useProfileEdit.ts
import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { httpAuth } from '../../../../lib/httpClient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getLocation,
  getSubLocation,
  getJobCategories,
  getSubJobCategories,
  getEducationLevels,
  getIncomeLevels,
  getMaritalStatusTypes,
  getChildrenStatusTypes,
  getReligionTypes,
  getSmokingTypes,
  getDrinkingTypes,
  getHeightRanges,
  getWeightRanges,
} from '../../../signup/services/signupApi';

interface ProfileData {
  children: string;
  drinking: string;
  education: string;
  financial_status: string;
  height: string;
  hobby: string;
  id_photo_url: string;
  income: string;
  job: string;
  sub_job: string; // 세부 직업 추가
  location: string;
  sub_location: string; // 세부 지역 추가
  marital_status: string;
  photo_match_result: string;
  profile_photo_url: string;
  religion: string;
  smoking: string;
  weight: string;
}

interface MasterData {
  locations: any[];
  subLocations: any[]; // 세부 지역 추가
  jobCategories: any[];
  subJobCategories: any[]; // 세부 직업 추가
  educationLevels: any[];
  incomeLevels: any[];
  maritalStatusTypes: any[];
  childrenStatusTypes: any[];
  religionTypes: any[];
  smokingTypes: any[];
  drinkingTypes: any[];
  heightRanges: any[];
  weightRanges: any[];
}

export const useProfileEdit = () => {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [masterData, setMasterData] = useState<MasterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  
  const navigation = useNavigation();

  // 현재 프로필 데이터 가져오기
  const fetchProfileData = useCallback(async () => {
    try {
      const userCode = await AsyncStorage.getItem('userCode');
      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다.');
      }

      console.log('🔍 프로필 편집 데이터 로딩 시작 - userCode:', userCode);
      
      const response = await httpAuth.get(`/api/v1/users/userinfo/${userCode}`);
      
      console.log('✅ 프로필 편집 데이터 응답:', response.data);
      
      // userInfo에서 프로필 데이터 추출
      const userInfo = response.data;
      const profile = userInfo.profile || {};
      
      console.log('📋 프로필 객체 데이터:', profile);
      
      // 지역 코드 분리 로직 (27730 → 27 + 27730)
      const originalLocation = String(profile.location || userInfo.location || '');
      let locationCode = originalLocation;
      let subLocationCode = '';
      
      if (originalLocation.length === 5 && /^\d+$/.test(originalLocation)) {
        locationCode = originalLocation.substring(0, 2); // 앞 2자리 (27)
        subLocationCode = originalLocation; // 원본 전체 (27730)
        console.log('🌍 지역 코드 자동 분리:', {
          original: originalLocation,
          location: locationCode,
          subLocation: subLocationCode
        });
      }

      // 직업 코드 분리 로직 (0402 → 04 + 0402)
      const originalJob = String(profile.job || userInfo.job || '');
      let jobCode = originalJob;
      let subJobCode = '';
      
      if (originalJob.length === 4 && /^\d+$/.test(originalJob)) {
        jobCode = originalJob.substring(0, 2); // 앞 2자리 (04)
        subJobCode = originalJob; // 원본 전체 (0402)
        console.log('💼 직업 코드 자동 분리:', {
          original: originalJob,
          job: jobCode,
          subJob: subJobCode
        });
      } else if (originalJob.length === 2 && /^\d+$/.test(originalJob)) {
        // 2자리 코드인 경우 (세부직업 없음)
        jobCode = originalJob; // 그대로 사용 (04)
        subJobCode = ''; // 세부직업 없음
        console.log('💼 직업 코드 (세부직업 없음):', {
          original: originalJob,
          job: jobCode,
          subJob: '없음'
        });
      }
      
      // 프로필 데이터를 편집 형식으로 변환
      const currentProfile: ProfileData = {
        children: String(profile.children || userInfo.children || ''),
        drinking: String(profile.drinking || userInfo.drinking || ''),
        education: String(profile.education || userInfo.education || ''),
        financial_status: String(profile.financial_status || userInfo.financial_status || ''),
        height: String(profile.height || userInfo.height || ''),
        hobby: String(profile.hobby || userInfo.hobby || ''),
        id_photo_url: String(profile.id_photo_url || userInfo.id_photo_url || ''),
        income: String(profile.income || userInfo.income || ''),
        job: subJobCode || jobCode, // 세부직업이 있으면 세부직업, 없으면 1차 직업
        location: locationCode, //subLocationCode || locationCode, // 세부지역이 있으면 세부지역, 없으면 1차 지역
        marital_status: String(profile.marital_status || userInfo.marital_status || ''),
        photo_match_result: String(profile.photo_match_result || userInfo.photo_match_result || ''),
        profile_photo_url: String(profile.profile_photo_url || userInfo.profile_photo_url || ''),
        religion: String(profile.religion || userInfo.religion || ''),
        smoking: String(profile.smoking || userInfo.smoking || ''),
        weight: String(profile.weight || userInfo.weight || ''),
        sub_location: subLocationCode, // UI 표시용
        sub_job: subJobCode // UI 표시용
      };

      console.log('📝 변환된 프로필 데이터:', currentProfile);
      setProfileData(currentProfile);
      
      // 세부 지역과 세부 직업 미리 로딩 (초기 설정용)
      if (locationCode) {
        try {
          console.log('🌍 초기 세부지역 로딩:', locationCode);
          const subLocations = await getSubLocation(locationCode);
          
          // 마스터 데이터에 세부지역 설정
          setMasterData(prev => prev ? { ...prev, subLocations } : null);
          console.log('✅ 초기 세부지역 로딩 완료:', subLocations?.slice(0, 3));
        } catch (error) {
          console.error('❌ 초기 세부지역 로딩 실패:', error);
        }
      }
      
      if (jobCode && originalJob.length === 4) {
        try {
          console.log('💼 초기 세부직업 로딩:', jobCode);
          const subJobCategories = await getSubJobCategories(jobCode);
          
          // 마스터 데이터에 세부직업 설정
          setMasterData(prev => prev ? { ...prev, subJobCategories } : null);
          console.log('✅ 초기 세부직업 로딩 완료:', subJobCategories?.slice(0, 3));
        } catch (error) {
          console.error('❌ 초기 세부직업 로딩 실패:', error);
        }
      }
      
    } catch (error) {
      console.error('❌ 프로필 데이터 로딩 실패:', error);
      setError('프로필 데이터를 불러오는데 실패했습니다.');
    }
  }, []);

  // 마스터 데이터들 병렬로 가져오기
  const fetchMasterData = useCallback(async () => {
    try {
      console.log('📋 마스터 데이터 로딩 시작...');
      
      const [
        locations,
        jobCategories,
        educationLevels,
        incomeLevels,
        maritalStatusTypes,
        childrenStatusTypes,
        religionTypes,
        smokingTypes,
        drinkingTypes,
        heightRanges,
        weightRanges
      ] = await Promise.all([
        getLocation(),
        getJobCategories(),
        getEducationLevels(),
        getIncomeLevels(),
        getMaritalStatusTypes(),
        getChildrenStatusTypes(),
        getReligionTypes(),
        getSmokingTypes(),
        getDrinkingTypes(),
        getHeightRanges(),
        getWeightRanges()
      ]);

      const masterDataSet: MasterData = {
        locations,
        subLocations: [], // 초기값은 빈 배열
        jobCategories,
        subJobCategories: [], // 초기값은 빈 배열
        educationLevels,
        incomeLevels,
        maritalStatusTypes,
        childrenStatusTypes,
        religionTypes,
        smokingTypes,
        drinkingTypes,
        heightRanges,
        weightRanges
      };

      console.log('✅ 마스터 데이터 로딩 완료:');
      console.log('📍 지역 데이터 샘플:', locations?.slice(0, 3));
      console.log('💼 직업 데이터 샘플:', jobCategories?.slice(0, 3));
      console.log('📊 키 범위 데이터 샘플:', heightRanges?.slice(0, 3));
      console.log('⚖️ 몸무게 범위 데이터 샘플:', weightRanges?.slice(0, 3));
      
      setMasterData(masterDataSet);
      
    } catch (error) {
      console.error('❌ 마스터 데이터 로딩 실패:', error);
      setError('마스터 데이터를 불러오는데 실패했습니다.');
    }
  }, []); // 의존성 제거

  // 세부 지역 로딩
  const fetchSubLocations = useCallback(async (parentId: string) => {
    try {
      console.log('🌍 세부 지역 로딩 시작:', parentId);
      const subLocations = await getSubLocation(parentId);
      
      setMasterData(prev => prev ? {
        ...prev,
        subLocations
      } : null);
      
      console.log('✅ 세부 지역 로딩 완료:', subLocations?.slice(0, 3));
    } catch (error) {
      console.error('❌ 세부 지역 로딩 실패:', error);
    }
  }, []);

  // 세부 직업 로딩
  const fetchSubJobCategories = useCallback(async (primaryCode: string) => {
    try {
      console.log('💼 세부 직업 로딩 시작:', primaryCode);
      const subJobCategories = await getSubJobCategories(primaryCode);
      
      setMasterData(prev => prev ? {
        ...prev,
        subJobCategories
      } : null);
      
      console.log('✅ 세부 직업 로딩 완료:', subJobCategories?.slice(0, 3));
    } catch (error) {
      console.error('❌ 세부 직업 로딩 실패:', error);
    }
  }, []);

  // 프로필 업데이트 함수
  const updateProfile = useCallback(async (data: ProfileData) => {
    try {
      setSaving(true);
      
      const userCode = await AsyncStorage.getItem('userCode');
      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다.');
      }

      console.log('🚀 프로필 업데이트 시작 - userCode:', userCode);
      console.log('📤 전송할 데이터:', data);
      
      // sub_location과 sub_job 필드 제거하고 API에 전송
      const { sub_location, sub_job, ...apiData } = data;
      
      console.log('📤 API 전송 데이터:', apiData);
      
      const response = await httpAuth.put(`/api/v1/mypage/${userCode}/profile`, apiData);
      
      console.log('✅ 프로필 업데이트 성공:', response.data);
      
      // 성공 메시지 표시 후 이전 페이지로 이동
      Alert.alert(
        '성공', 
        '프로필이 성공적으로 업데이트되었습니다.', 
        [
          { 
            text: '확인', 
            onPress: () => (navigation as any).goBack() 
          }
        ]
      );

    } catch (error) {
      console.error('❌ 프로필 업데이트 실패:', error);
      
      const errorMessage = error instanceof Error ? error.message : '프로필 업데이트에 실패했습니다.';
      Alert.alert(
        '오류', 
        `프로필 업데이트 실패: ${errorMessage}`, 
        [{ text: '확인' }]
      );
      
    } finally {
      setSaving(false);
    }
  }, [navigation]);

  // 초기 데이터 로딩
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // 1단계: 마스터 데이터 먼저 로딩
        console.log('🚀 1단계: 마스터 데이터 로딩...');
        await fetchMasterData();
        
        // 2단계: 프로필 데이터 로딩
        console.log('🚀 2단계: 프로필 데이터 로딩...');
        await fetchProfileData();
        
        console.log('✅ 모든 데이터 로딩 완료!');

      } catch (error) {
        console.error('❌ 데이터 로딩 실패:', error);
        const errorMessage = error instanceof Error ? error.message : '데이터를 불러오는데 실패했습니다.';
        setError(errorMessage);
        
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    profileData,
    masterData,
    loading,
    error,
    saving,
    updateProfile,
    fetchSubLocations,
    fetchSubJobCategories
  };
}; 