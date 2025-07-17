// src/app/profile/edit/hooks/useProfileEdit.ts
'use client'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { httpAuth } from '@/lib/httpClient';
import { useAuth } from '@/app/login/store/AuthContext';
import {
  getLocation,
  getJobCategories,
  getEducationLevels,
  getIncomeLevels,
  getMaritalStatusTypes,
  getChildrenStatusTypes,
  getReligionTypes,
  getSmokingTypes,
  getDrinkingTypes,
  getHeightRanges,
  getWeightRanges
} from '@/app/signup/api/masterData';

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
  location: string;
  marital_status: string;
  photo_match_result: string;
  profile_photo_url: string;
  religion: string;
  smoking: string;
  weight: string;
}

interface MasterData {
  locations: unknown[];
  jobCategories: unknown[];
  educationLevels: unknown[];
  incomeLevels: unknown[];
  maritalStatusTypes: unknown[];
  childrenStatusTypes: unknown[];
  religionTypes: unknown[];
  smokingTypes: unknown[];
  drinkingTypes: unknown[];
  heightRanges: unknown[];
  weightRanges: unknown[];
}

export const useProfileEdit = () => {
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [masterData, setMasterData] = useState<MasterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  
  const { state, fetchUserInfo } = useAuth();
  const router = useRouter();

  // AuthContext에서 현재 사용자 프로필 데이터 가져오기
  const fetchProfileDataFromAuth = async () => {
    try {
      const tokenManager = window.__tokenManager;
      const userCode = tokenManager?.getUserCode();

      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다.');
      }

      console.log('🔍 AuthContext에서 프로필 데이터 로딩 시작 - userCode:', userCode);
      
      // AuthContext의 fetchUserInfo 사용
      const userInfo = await fetchUserInfo(userCode);
      
      console.log('✅ AuthContext 프로필 데이터 응답:', userInfo);
      
      // userInfo를 적절한 타입으로 캐스팅
      const userInfoData = userInfo as Record<string, unknown>;
      const profileData = userInfoData.profile as Record<string, unknown>;
      
      console.log('📋 프로필 객체 데이터:', profileData);
      
      // 프로필 데이터를 편집 형식으로 변환
      const currentProfile: ProfileData = {
        children: String(profileData?.children || ''),
        drinking: String(profileData?.drinking || ''),
        education: String(profileData?.education || ''),
        financial_status: String(profileData?.financial_status || ''),
        height: String(profileData?.height || ''),
        hobby: String(profileData?.hobby || ''),
        id_photo_url: String(profileData?.id_photo_url || ''),
        income: String(profileData?.income || ''),
        job: String(profileData?.job || ''),
        location: String(profileData?.location || ''),
        marital_status: String(profileData?.marital_status || ''),
        photo_match_result: String(profileData?.photo_match_result || ''),
        profile_photo_url: String(profileData?.profile_photo_url || ''),
        religion: String(profileData?.religion || ''),
        smoking: String(profileData?.smoking || ''),
        weight: String(profileData?.weight || '')
      };

      console.log('📋 변환된 프로필 데이터:', currentProfile);
      setProfileData(currentProfile);
      
    } catch (error) {
      console.error('❌ AuthContext 프로필 데이터 로딩 실패:', error);
      throw error;
    }
  };

  // 마스터 데이터들 병렬로 가져오기
  const fetchMasterData = async () => {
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
      };

      // 마스터 데이터 구조 디버깅
      console.log('✅ 마스터 데이터 로딩 완료:');
      console.log('📍 지역 데이터 샘플:', locations?.slice(0, 3));
      console.log('💼 직업 데이터 샘플:', jobCategories?.slice(0, 3));
      console.log('🎓 학력 데이터 샘플:', educationLevels?.slice(0, 3));
      console.log('💰 소득 데이터 샘플:', incomeLevels?.slice(0, 3));
      console.log('🚭 흡연 데이터 샘플:', smokingTypes);
      console.log('🍷 음주 데이터 샘플:', drinkingTypes);

      setMasterData(masterDataSet);
      
    } catch (error) {
      console.error('❌ 마스터 데이터 로딩 실패:', error);
      throw error;
    }
  };

  // 데이터 매칭 확인 함수
  const validateDataMatching = () => {
    if (!profileData || !masterData) return;

    console.log('🔍 데이터 매칭 확인 시작...');
    console.log('📋 현재 프로필 데이터:', profileData);
    
    // 마스터 데이터 옵션 타입 정의
    interface MasterDataOption {
      code?: string;
      value?: string;
      id?: string;
      name?: string;
      display_name?: string;
      label?: string;
      description?: string;
      location_code?: string;   // 지역 코드
      job_code?: string;        // 직업 코드
      education_code?: string;  // 학력 코드
      income_code?: string;     // 소득 코드
      height_code?: string;     // 키 코드
      weight_code?: string;     // 몸무게 코드
      smoking_code?: string;    // 흡연 코드
      drinking_code?: string;   // 음주 코드
      religion_code?: string;   // 종교 코드
      status_code?: string;     // 결혼상태 코드
      children_code?: string;   // 자녀 코드
    }
    
    // 각 필드별로 현재 값과 매칭 가능한 옵션 확인 (더 정확한 매칭)
    const checkMatching = (fieldName: string, currentValue: string, options: unknown[]) => {
      if (!currentValue || !Array.isArray(options)) {
        console.log(`⏭️ ${fieldName}: 값이 없거나 옵션이 유효하지 않음`);
        return;
      }
      
      console.log(`🔍 ${fieldName} 매칭 확인: "${currentValue}"`);
      console.log(`📋 ${fieldName} 옵션들:`, options.slice(0, 5));
      
      const matchFound = options.find((option: unknown) => {
        const typedOption = option as MasterDataOption;
        
        // 각 필드별로 실제 사용하는 키 이름 확인
        let optionCode: string | undefined;
        
        switch (fieldName) {
          case '지역':
            optionCode = typedOption?.location_code;
            break;
          case '직업':
            optionCode = typedOption?.job_code;
            break;
          case '학력':
            optionCode = typedOption?.education_code;
            break;
          case '소득':
            optionCode = typedOption?.income_code;
            break;
          case '키':
            optionCode = typedOption?.height_code;
            break;
          case '몸무게':
            optionCode = typedOption?.weight_code;
            break;
          case '흡연':
            optionCode = typedOption?.smoking_code;
            break;
          case '음주':
            optionCode = typedOption?.drinking_code;
            break;
          case '종교':
            optionCode = typedOption?.religion_code;
            break;
          case '결혼상태':
            optionCode = typedOption?.status_code;
            break;
          case '자녀':
            optionCode = typedOption?.children_code;
            break;
          default:
            optionCode = typedOption?.code;
        }
        
        const optionValue = typedOption?.value;
        const optionId = typedOption?.id;
        
        return optionCode === currentValue || 
               optionValue === currentValue || 
               optionId === currentValue;
      });
      
      if (matchFound) {
        const matched = matchFound as MasterDataOption;
        console.log(`✅ ${fieldName}: "${currentValue}" 매칭됨 ->`, {
          location_code: matched.location_code,
          job_code: matched.job_code,
          education_code: matched.education_code,
          income_code: matched.income_code,
          height_code: matched.height_code,
          weight_code: matched.weight_code,
          smoking_code: matched.smoking_code,
          drinking_code: matched.drinking_code,
          religion_code: matched.religion_code,
          status_code: matched.status_code,
          children_code: matched.children_code,
          display_name: matched.display_name
        });
      } else {
        console.warn(`⚠️ ${fieldName}: "${currentValue}" 매칭되지 않음`);
        console.warn(`   사용 가능한 코드들:`, 
          options.map((opt: unknown) => {
            const typedOpt = opt as MasterDataOption;
            return typedOpt?.location_code || typedOpt?.job_code || typedOpt?.education_code || 
                   typedOpt?.income_code || typedOpt?.height_code || typedOpt?.weight_code ||
                   typedOpt?.smoking_code || typedOpt?.drinking_code || typedOpt?.religion_code ||
                   typedOpt?.status_code || typedOpt?.children_code || typedOpt?.code || 
                   typedOpt?.value || typedOpt?.id;
          }).filter(Boolean).slice(0, 10)
        );
        console.warn(`   첫 번째 옵션 전체 구조:`, options[0]);
      }
    };

    // 실제 데이터와 매칭 확인
    console.log('🔍 실제 데이터 매칭 확인:');
    console.log(`   children: "${profileData.children}" (예: LIVES_SEPARATE)`);
    console.log(`   drinking: "${profileData.drinking}" (예: HEAVY)`);
    console.log(`   education: "${profileData.education}" (예: 03)`);
    console.log(`   height: "${profileData.height}" (예: H03)`);
    console.log(`   income: "${profileData.income}" (예: 03)`);
    console.log(`   job: "${profileData.job}" (예: 03)`);
    console.log(`   location: "${profileData.location}"`);
    console.log(`   marital_status: "${profileData.marital_status}" (예: UNKNOWN)`);
    console.log(`   religion: "${profileData.religion}" (예: ISLAM)`);
    console.log(`   smoking: "${profileData.smoking}" (예: PREFER_NOT_TO_SAY)`);
    console.log(`   weight: "${profileData.weight}" (예: W02)`);

    checkMatching('지역', profileData.location, masterData.locations);
    checkMatching('직업', profileData.job, masterData.jobCategories);
    checkMatching('학력', profileData.education, masterData.educationLevels);
    checkMatching('소득', profileData.income, masterData.incomeLevels);
    checkMatching('흡연', profileData.smoking, masterData.smokingTypes);
    checkMatching('음주', profileData.drinking, masterData.drinkingTypes);
    checkMatching('종교', profileData.religion, masterData.religionTypes);
    checkMatching('결혼상태', profileData.marital_status, masterData.maritalStatusTypes);
    checkMatching('자녀', profileData.children, masterData.childrenStatusTypes);
    checkMatching('키', profileData.height, masterData.heightRanges);
    checkMatching('몸무게', profileData.weight, masterData.weightRanges);
  };

  // 프로필 업데이트 함수
  const updateProfile = async (updatedData: ProfileData) => {
    try {
      setSaving(true);
      setError(null);

      const tokenManager = window.__tokenManager;
      const userCode = tokenManager?.getUserCode();

      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다.');
      }

      console.log('💾 프로필 업데이트 시작:', updatedData);

      const response = await httpAuth.put(`/api/v1/mypage/${userCode}/profile`, updatedData);

      console.log('✅ 프로필 업데이트 성공:', response.data);

      // 성공 시 프로필 데이터 업데이트
      setProfileData(updatedData);
      
      // 성공 메시지 표시 후 프로필 페이지로 이동
      alert('프로필이 성공적으로 업데이트되었습니다!');
      router.push('/profile');

    } catch (error) {
      console.error('❌ 프로필 업데이트 실패:', error);
      
      const errorMessage = error instanceof Error ? error.message : '프로필 업데이트에 실패했습니다.';
      setError(errorMessage);
      alert(`프로필 업데이트 실패: ${errorMessage}`);
      
    } finally {
      setSaving(false);
    }
  };

  // 초기 데이터 로딩
  useEffect(() => {
    const loadAllData = async () => {
      if (!state.isAuthenticated || state.loading) return;
      
      try {
        setLoading(true);
        setError(null);

        // AuthContext 프로필 데이터와 마스터 데이터를 병렬로 로딩
        await Promise.all([
          fetchProfileDataFromAuth(),
          fetchMasterData()
        ]);

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '데이터 로딩에 실패했습니다.';
        setError(errorMessage);
        
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, [state.isAuthenticated, state.loading]);

  // 데이터 매칭 확인 (프로필 데이터와 마스터 데이터가 모두 로드된 후)
  useEffect(() => {
    if (profileData && masterData && !loading) {
      validateDataMatching();
    }
  }, [profileData, masterData, loading]);

  return {
    profileData,
    masterData,
    loading,
    error,
    saving,
    updateProfile
  };
}; 