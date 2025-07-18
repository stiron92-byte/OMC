// src/app/profile/preferenceeidt/page.tsx - 이상형 설정 편집 페이지 (단계별)
'use client'
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { BackgroundElements } from '@/app/signup/components/BackgroundElements';
import { useUser } from '@/app/login/store/AuthContext';
import { IdealPreferencesForm } from './components/IdealPreferencesForm';
import { IdealPreferencesHeader } from './components/IdealPreferencesHeader';
import { http } from '@/lib/httpClient';

const IdealPreferencesEditPage = () => {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  
  // 🔒 사용자 정보 가져오기 (이상형 정보 포함)
  const user = useUser();
  
  // 상태 관리
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 2;
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // field_code를 카테고리 키로 매핑
  const fieldCodeToCategoryKey: Record<string, string> = {
    'height_ranges': 'height',
    'weight_ranges': 'weight',
    'location_types': 'location',
    'children_status_types': 'children',
    'income_levels': 'income',
    'marital_status_types': 'marital',
    'religion_types': 'religion',
    'job_categories': 'job',
    'education_levels': 'education',
    'smoking_types': 'smoking',
    'drinking_types': 'drinking'
  };

  // 카테고리 키를 폼 필드명으로 매핑
  const categoryKeyToFieldName: Record<string, string> = {
    'height': 'ideal_height_value',
    'weight': 'ideal_weight_value',
    'location': 'ideal_location_value',
    'children': 'ideal_has_children_value',
    'income': 'ideal_income_value',
    'marital': 'ideal_maritalStatus_value',
    'religion': 'ideal_religion_value',
    'job': 'ideal_job_value',
    'education': 'ideal_education_value',
    'smoking': 'ideal_smoking_value',
    'drinking': 'ideal_drinking_value'
  };

  // user.ideal_preferences를 formData와 selectedCategories로 변환
  useEffect(() => {
    if (user?.ideal_preferences && Array.isArray(user.ideal_preferences)) {
      const converted: Record<string, string> = {};
      const categories: string[] = [];
      
      user.ideal_preferences.forEach((pref: Record<string, unknown>) => {
        const categoryKey = fieldCodeToCategoryKey[pref.field_code as string];
        const fieldName = categoryKeyToFieldName[categoryKey];
        
        if (categoryKey && fieldName && pref.desired_code) {
          categories.push(categoryKey);
          converted[fieldName] = pref.desired_code as string;
        }
      });

      setSelectedCategories([...new Set(categories)]); // 중복 제거
      setFormData(converted);
      console.log('📋 기존 이상형 정보 로드:', { categories, formData: converted });
    }
  }, [user?.ideal_preferences]);

  // 🔄 로딩 상태 처리
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-white text-lg">로딩 중...</div>
      </div>
    );
  }

  // 사용자 정보 없음
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center max-w-md mx-auto">
        <div className="text-center text-white">
          <div className="text-lg mb-4">로그인이 필요합니다</div>
          <button 
            onClick={() => router.push('/login')}
            className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
          >
            로그인 하러 가기
          </button>
        </div>
      </div>
    );
  }

  // 뒤로가기 핸들러
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.push('/profile');
    }
  };

  // 카테고리 토글 핸들러
  const handleCategoryToggle = (categoryKey: string) => {
    setSelectedCategories(prev => {
      const isSelected = prev.includes(categoryKey);
      let updated: string[];
      
      if (isSelected) {
        // 카테고리 제거
        updated = prev.filter(key => key !== categoryKey);
                 // 해당 카테고리의 폼 데이터도 제거
         const fieldName = categoryKeyToFieldName[categoryKey];
         if (fieldName) {
           setFormData(current => {
             const updated = { ...current };
             delete updated[fieldName];
             return updated;
           });
         }
      } else {
        // 카테고리 추가
        updated = [...prev, categoryKey];
      }
      
      setHasChanges(true);
      console.log(`🔄 카테고리 선택 변경: ${categoryKey} -> ${!isSelected ? '추가' : '제거'}`);
      return updated;
    });
  };

  // 폼 데이터 변경 핸들러
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      console.log(`🔄 이상형 설정 변경: ${field} = ${value}`);
      return updated;
    });
    setHasChanges(true);
  };

  // 다음 단계
  const handleNextStep = () => {
    if (currentStep === 1 && selectedCategories.length === 0) {
      alert('최소 1개 이상의 조건을 선택해주세요.');
      return;
    }
    
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  // 이전 단계
  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // 저장 핸들러
  const handleSave = async () => {
    try {
      setUpdating(true);
      setError(null);
      
      const userCode = user?.userCode || user?.user_code;
      if (!userCode) {
        setError('사용자 정보를 확인할 수 없습니다. 페이지를 새로고침 해주세요.');
        return;
      }

      console.log('💾 이상형 설정 저장 시작:', { selectedCategories, formData });
      
      // 기존 이상형 정보 (안전한 타입 캐스팅)
      const existingPreferences = (user.ideal_preferences as Array<Record<string, unknown>>) || [];
      
      // 변경된 필드들만 업데이트
      const updatePromises: Promise<unknown>[] = [];
      
      // 선택된 카테고리들에 대해서만 처리
      for (const categoryKey of selectedCategories) {
        const fieldName = categoryKeyToFieldName[categoryKey];
        const fieldCode = Object.keys(fieldCodeToCategoryKey).find(
          key => fieldCodeToCategoryKey[key] === categoryKey
        );
        
        if (!fieldName || !fieldCode) continue;
        
        const newValue = formData[fieldName];
        if (!newValue) continue; // 값이 없으면 스킵

        // 해당 field_code에 맞는 기존 preference 찾기
        const existingPreference = existingPreferences.find(
          (pref: Record<string, unknown>) => pref.field_code === fieldCode
        );
        
        if (existingPreference && existingPreference.desired_code !== newValue) {
          // 기존 preference 업데이트
          const updatePayload = {
            user_code: existingPreference.user_code as string,
            priority_order: existingPreference.priority_order as number,
            field_code: existingPreference.field_code as string,
            desired_code: newValue,
            desired_value: newValue
          };
          
          console.log(`🔄 ${fieldCode} 업데이트:`, updatePayload);
          
          updatePromises.push(
            http.put(`/api/v1/user-ideal-preferences/${existingPreference.preference_id}`, updatePayload)
          );
        } else if (!existingPreference && newValue) {
          // 새로운 preference 생성
          const createPayload = {
            user_code: userCode,
            priority_order: existingPreferences.length + updatePromises.length + 1,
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
      
      // 선택되지 않은 카테고리들의 기존 preference는 삭제
      for (const existingPreference of existingPreferences) {
        const categoryKey = fieldCodeToCategoryKey[existingPreference.field_code as string];
        if (categoryKey && !selectedCategories.includes(categoryKey)) {
          console.log(`🗑️ ${existingPreference.field_code} 삭제`);
          updatePromises.push(
            http.delete(`/api/v1/user-ideal-preferences/${existingPreference.preference_id}`)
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
      
      setHasChanges(false);
      
      // 성공 알림 표시
      alert('이상형 설정이 저장되었습니다!');
      
      // 즉시 프로필 페이지로 돌아가기 (replace 사용으로 뒤로가기 방지)
      router.replace('/profile');
      
    } catch (error) {
      console.error('❌ 이상형 설정 저장 실패:', error);
      setError('저장 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      {/* 헤더 */}
      <IdealPreferencesHeader
        currentStep={currentStep}
        totalSteps={totalSteps}
        onBack={handleBack}
        onSave={handleSave}
        hasChanges={hasChanges}
        updating={updating}
      />

      {/* 에러 알림 */}
      {error && (
        <div className="px-6 mb-4 relative z-10">
          <div className="bg-red-500/10 backdrop-blur-md rounded-2xl p-4 border border-red-400/20">
            <h3 className="text-red-300 font-semibold mb-2">⚠️ 알림</h3>
            <p className="text-red-200 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* 설명 */}
      <div className="px-6 mb-6 relative z-10">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <h2 className="text-white font-semibold mb-2">💕 이상형 조건 설정</h2>
          <p className="text-white/80 text-sm">
            {currentStep === 1 
              ? '관심있는 조건을 최대 3개까지 선택해주세요.'
              : '선택한 조건들의 구체적인 값을 설정해주세요.'
            }
          </p>
        </div>
      </div>

      {/* 이상형 폼 */}
      <div className="flex-1 relative z-10">
        <IdealPreferencesForm
          formData={formData}
          onInputChange={handleInputChange}
          updating={updating}
          currentStep={currentStep}
          selectedCategories={selectedCategories}
          onCategoryToggle={handleCategoryToggle}
        />
      </div>

      {/* 하단 네비게이션 버튼들 */}
      <div className="p-6 relative z-10">
        <div className="flex gap-3">
          {/* 이전 버튼 */}
          {currentStep > 1 && (
            <button
              onClick={handlePrevStep}
              className="flex-1 py-4 rounded-2xl font-semibold text-lg bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 transition-all flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              이전
            </button>
          )}
          
          {/* 다음 또는 저장 버튼 */}
          {currentStep < totalSteps ? (
            <button
              onClick={handleNextStep}
              disabled={currentStep === 1 && selectedCategories.length === 0}
              className={`flex-1 py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center ${
                currentStep === 1 && selectedCategories.length === 0
                  ? 'bg-gray-500 cursor-not-allowed text-white/60'
                  : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white shadow-lg'
              }`}
            >
              다음
              <ChevronRight className="w-5 h-5 ml-2" />
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={updating}
              className={`flex-1 py-4 rounded-2xl font-semibold text-lg transition-all flex items-center justify-center ${
                updating
                  ? 'bg-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg'
              } text-white`}
            >
              {updating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                  저장 중...
                </>
              ) : (
                '설정 완료'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default IdealPreferencesEditPage; 