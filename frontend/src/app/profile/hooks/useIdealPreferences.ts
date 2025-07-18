// src/app/profile/hooks/useIdealPreferences.ts
'use client'
import { useState, useEffect, useCallback } from 'react';
import { http } from '@/lib/httpClient';
import { useUser } from '@/app/login/store/AuthContext';

interface IdealPreference {
  preference_id: number;
  user_code: string;
  priority_order: number;
  field_code: string;
  desired_code: string | null;
  desired_value: string | null;
  created_at: string;
}

interface IdealPreferencesUpdate {
  user_ideal_preferences: Record<string, string>;
}

export const useIdealPreferences = () => {
  const [idealPreferences, setIdealPreferences] = useState<IdealPreference[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  
  // AuthContext에서 사용자 정보 가져오기
  const user = useUser();

  // 기존 이상형 정보를 조회하는 함수
  const fetchIdealPreferences = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // AuthContext에서 userCode 추출
      const userCode = user?.userCode || user?.user_code;
      if (!userCode) {
        console.log('⏳ 사용자 정보 대기 중:', user);
        // 사용자 정보가 아직 로드되지 않았으면 조용히 return (에러 발생 안함)
        setLoading(false);
        return;
      }

      console.log('📋 이상형 정보 조회 시작:', userCode);
      
      // 사용자 정보에서 이상형 선호도 가져오기
      const response = await http.get(`/api/v1/users/userinfo/${userCode}`);
      
      console.log('✅ 사용자 정보 API 응답:', response);
      console.log('✅ 이상형 선호도 데이터:', response.data.ideal_preferences);

      if (response.data.ideal_preferences) {
        setIdealPreferences(response.data.ideal_preferences);
      } else {
        setIdealPreferences([]);
      }
      
    } catch (error) {
      console.error('❌ 이상형 정보 조회 실패:', error);
      setError('이상형 정보를 불러오는데 실패했습니다.');
      setIdealPreferences([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // 이상형 정보를 formData 형태로 변환하는 함수
  const convertToFormData = (preferences: IdealPreference[]) => {
    const formData: Record<string, string> = {};
    
    preferences.forEach(pref => {
      // field_code에 따라 적절한 필드명으로 매핑
      const fieldMapping: Record<string, string> = {
        'AGE': 'idealAge',
        'height_ranges': 'ideal_height_value',
        'weight_ranges': 'ideal_weight_value', 
        'location_types': 'ideal_location_value',
        'children_status_types': 'ideal_has_children_value',
        'income_levels': 'ideal_income_value',
        'marital_status_types': 'ideal_maritalStatus_value',
        'religion_types': 'ideal_religion_value',
        'job_categories': 'ideal_job_value',
        'education_levels': 'ideal_education_value',
        'smoking_types': 'ideal_smoking_value',
        'drinking_types': 'ideal_drinking_value'
      };

      const fieldName = fieldMapping[pref.field_code] || pref.field_code;
      if (pref.desired_code) {
        formData[fieldName] = pref.desired_code;
      }
    });

    console.log('🔄 변환된 formData:', formData);
    return formData;
  };

  // 이상형 정보를 업데이트하는 함수  
  const updateIdealPreferences = async (updatedPreferences: IdealPreferencesUpdate) => {
    try {
      setUpdating(true);
      setError(null);
      
      // AuthContext에서 userCode 추출
      const userCode = user?.userCode || user?.user_code;
      if (!userCode) {
        console.log('❌ 저장 시 사용자 정보 없음:', user);
        setError('사용자 정보를 확인할 수 없습니다. 페이지를 새로고침 해주세요.');
        return false;
      }

      console.log('📤 이상형 정보 업데이트 시작:', updatedPreferences);
      
      // formData의 필드명을 field_code로 매핑
      const fieldCodeMapping: Record<string, string> = {
        'idealAge': 'AGE',
        'ideal_height_value': 'height_ranges',
        'ideal_weight_value': 'weight_ranges', 
        'ideal_location_value': 'location_types',
        'ideal_has_children_value': 'children_status_types',
        'ideal_income_value': 'income_levels',
        'ideal_maritalStatus_value': 'marital_status_types',
        'ideal_religion_value': 'religion_types',
        'ideal_job_value': 'job_categories',
        'ideal_education_value': 'education_levels',
        'ideal_smoking_value': 'smoking_types',
        'ideal_drinking_value': 'drinking_types'
      };

      // 변경된 필드들만 업데이트
      const updatePromises: Promise<unknown>[] = [];
      
      for (const [formFieldName, newValue] of Object.entries(updatedPreferences.user_ideal_preferences)) {
        const fieldCode = fieldCodeMapping[formFieldName];
        if (!fieldCode) {
          console.warn(`❌ 알 수 없는 필드: ${formFieldName}`);
          continue;
        }

        // 해당 field_code에 맞는 기존 preference 찾기
        const existingPreference = idealPreferences.find(pref => pref.field_code === fieldCode);
        
        if (existingPreference && existingPreference.desired_code !== newValue) {
          // 기존 preference 업데이트
          const updatePayload = {
            user_code: existingPreference.user_code,
            priority_order: existingPreference.priority_order,
            field_code: existingPreference.field_code,
            desired_code: newValue,
            desired_value: newValue // 일단 코드값으로 설정, 나중에 display name으로 변환 가능
          };
          
          console.log(`🔄 ${fieldCode} 업데이트:`, updatePayload);
          
          updatePromises.push(
            http.put(`/api/v1/user-ideal-preferences/${existingPreference.preference_id}`, updatePayload)
          );
        } else if (!existingPreference && newValue) {
          // 새로운 preference 생성
          const createPayload = {
            user_code: userCode,
            priority_order: idealPreferences.length + 1, // 새로운 우선순위
            field_code: fieldCode,
            desired_code: newValue,
            desired_value: newValue
          };
          
          console.log(`➕ ${fieldCode} 새로 생성:`, createPayload);
          
          updatePromises.push(
            http.post('/api/v1/user-ideal-preferences/', createPayload)
          );
        }
      }
      
      // 모든 업데이트를 병렬로 실행
      if (updatePromises.length > 0) {
        await Promise.all(updatePromises);
        console.log('✅ 이상형 정보 업데이트 완료');
      } else {
        console.log('📝 변경된 항목이 없습니다.');
      }
      
      // 업데이트 후 다시 조회
      await fetchIdealPreferences();
      
      return true;
    } catch (error) {
      console.error('❌ 이상형 정보 업데이트 실패:', error);
      setError('이상형 정보 업데이트에 실패했습니다.');
      return false;
    } finally {
      setUpdating(false);
    }
  };

  // 사용자 정보가 로드된 후 이상형 정보 조회
  useEffect(() => {
    // user 정보가 충분히 로드되었고 userCode가 있을 때만 API 호출
    const userCode = user?.userCode || user?.user_code;
    if (userCode && user && typeof user === 'object') {
      console.log('📋 사용자 정보 로드 완료, 이상형 정보 조회 시작:', userCode);
      fetchIdealPreferences();
    } else {
      console.log('⏳ 사용자 정보 로드 대기 중...', { user, userCode });
    }
  }, [user, fetchIdealPreferences]);

  return {
    idealPreferences,
    loading,
    error,
    updating,
    fetchIdealPreferences,
    convertToFormData,
    updateIdealPreferences
  };
}; 