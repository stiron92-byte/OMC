// src/app/profile/preferenceedit/page.tsx - 이상형 설정 편집 페이지 (단계별)
import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import {
  useAuth,
  useIsAuthenticated,
} from '../../../shared/contexts/AuthContext';
import { BackgroundElements } from './components/BackgroundElements';
import { IdealPreferencesHeader } from './components/IdealPreferencesHeader';
import { CategorySelectionStep } from './components/CategorySelectionStep';
import { IdealPreferencesForm } from './components/IdealPreferencesForm';
import { httpAuth } from '../../../lib/httpClient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const IdealPreferencesEditScreen = () => {
  const navigation = useNavigation();
  const { state } = useAuth();
  const isAuthenticated = useIsAuthenticated();

  // 상태 관리
  const [mounted, setMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 2;
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userIdealPreferences, setUserIdealPreferences] = useState<any[]>([]);

  // field_code를 카테고리 키로 매핑
  const fieldCodeToCategoryKey: Record<string, string> = {
    height_ranges: 'height',
    weight_ranges: 'weight',
    location_types: 'location',
    children_status_types: 'children',
    income_levels: 'income',
    marital_status_types: 'marital',
    religion_types: 'religion',
    job_categories: 'job',
    education_levels: 'education',
    smoking_types: 'smoking',
    drinking_types: 'drinking',
  };

  // 카테고리 키를 폼 필드명으로 매핑
  const categoryKeyToFieldName: Record<string, string> = {
    height: 'ideal_height_value',
    weight: 'ideal_weight_value',
    location: 'ideal_location_value',
    children: 'ideal_has_children_value',
    income: 'ideal_income_value',
    marital: 'ideal_maritalStatus_value',
    religion: 'ideal_religion_value',
    job: 'ideal_job_value',
    education: 'ideal_education_value',
    smoking: 'ideal_smoking_value',
    drinking: 'ideal_drinking_value',
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // 사용자 이상형 정보 가져오기
  const fetchUserIdealPreferences = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const userCode = await AsyncStorage.getItem('userCode');
      if (!userCode) {
        throw new Error('사용자 코드를 찾을 수 없습니다.');
      }

      console.log('🔍 이상형 정보 로딩 시작 - userCode:', userCode);

      const response = await httpAuth.get(`/api/v1/users/userinfo/${userCode}`);

      console.log('✅ 사용자 정보 응답:', response.data);

      const idealPreferences = response.data?.ideal_preferences || [];
      setUserIdealPreferences(idealPreferences);

      // ideal_preferences를 formData와 selectedCategories로 변환
      if (idealPreferences && Array.isArray(idealPreferences)) {
        const converted: Record<string, string> = {};
        const categories: string[] = [];

        idealPreferences.forEach((pref: any) => {
          const categoryKey = fieldCodeToCategoryKey[pref.field_code];
          const fieldName = categoryKeyToFieldName[categoryKey];

          if (categoryKey && fieldName && pref.desired_code) {
            categories.push(categoryKey);
            converted[fieldName] = pref.desired_code;
          }
        });

        setSelectedCategories([...new Set(categories)]); // 중복 제거
        setFormData(converted);
        console.log('📋 기존 이상형 정보 로드:', {
          categories,
          formData: converted,
        });
      }
    } catch (error) {
      console.error('❌ 이상형 정보 로딩 실패:', error);
      setError('이상형 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  // 페이지 포커스 시 데이터 로딩
  useFocusEffect(
    useCallback(() => {
      if (mounted && isAuthenticated) {
        fetchUserIdealPreferences();
      }
    }, [mounted, isAuthenticated, fetchUserIdealPreferences]),
  );

  // 🔄 로딩 상태 처리
  if (!mounted || loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <ActivityIndicator size="large" color="#ec4899" />
        <Text style={styles.loadingText}>이상형 정보 로딩 중...</Text>
      </SafeAreaView>
    );
  }

  // 인증되지 않은 사용자
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
        <Text style={styles.errorTitle}>로그인이 필요합니다</Text>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginButtonText}>로그인 하러 가기</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // 뒤로가기 핸들러
  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigation.goBack();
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
        // 최대 3개 제한 검사
        if (prev.length >= 3) {
          Alert.alert('알림', '최대 3개까지만 선택할 수 있습니다.');
          return prev; // 현재 상태 유지
        }
        // 카테고리 추가
        updated = [...prev, categoryKey];
      }

      setHasChanges(true);
      console.log(
        `🔄 카테고리 선택 변경: ${categoryKey} -> ${
          !isSelected ? '추가' : '제거'
        } (${updated.length}/3)`,
      );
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
      Alert.alert('알림', '최소 1개 이상의 조건을 선택해주세요.');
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

      const userCode = await AsyncStorage.getItem('userCode');
      if (!userCode) {
        setError(
          '사용자 정보를 확인할 수 없습니다. 페이지를 새로고침 해주세요.',
        );
        return;
      }

      console.log('💾 이상형 설정 저장 시작:', {
        selectedCategories,
        formData,
      });

      // 기존 이상형 정보
      const existingPreferences = userIdealPreferences || [];

      // 변경된 필드들만 업데이트
      const updatePromises: Promise<any>[] = [];

      // 선택된 카테고리들에 대해서만 처리
      for (const categoryKey of selectedCategories) {
        const fieldName = categoryKeyToFieldName[categoryKey];
        const fieldCode = Object.keys(fieldCodeToCategoryKey).find(
          key => fieldCodeToCategoryKey[key] === categoryKey,
        );

        if (!fieldName || !fieldCode) {
          continue;
        }

        const newValue = formData[fieldName];
        if (!newValue) {
          continue; // 값이 없으면 스킵
        }

        // 해당 field_code에 맞는 기존 preference 찾기
        const existingPreference = existingPreferences.find(
          (pref: any) => pref.field_code === fieldCode,
        );

        if (
          existingPreference &&
          existingPreference.desired_code !== newValue
        ) {
          // 기존 preference 업데이트
          const updatePayload = {
            user_code: existingPreference.user_code,
            priority_order: existingPreference.priority_order,
            field_code: existingPreference.field_code,
            desired_code: newValue,
            desired_value: newValue,
          };

          console.log(`🔄 ${fieldCode} 업데이트:`, updatePayload);

          updatePromises.push(
            httpAuth.put(
              `/api/v1/user-ideal-preferences/${existingPreference.preference_id}`,
              updatePayload,
            ),
          );
        } else if (!existingPreference && newValue) {
          // 새로운 preference 생성
          const createPayload = {
            user_code: userCode,
            priority_order:
              existingPreferences.length + updatePromises.length + 1,
            field_code: fieldCode,
            desired_code: newValue,
            desired_value: newValue,
          };

          console.log(`➕ ${fieldCode} 새로 생성:`, createPayload);

          updatePromises.push(
            httpAuth.post('/api/v1/user-ideal-preferences/', createPayload),
          );
        }
      }

      // 선택되지 않은 카테고리들의 기존 preference는 삭제
      for (const existingPreference of existingPreferences) {
        const categoryKey =
          fieldCodeToCategoryKey[existingPreference.field_code];
        if (categoryKey && !selectedCategories.includes(categoryKey)) {
          console.log(`🗑️ ${existingPreference.field_code} 삭제`);
          updatePromises.push(
            httpAuth.delete(
              `/api/v1/user-ideal-preferences/${existingPreference.preference_id}`,
            ),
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
      Alert.alert('완료', '이상형 설정이 저장되었습니다!', [
        {
          text: '확인',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('❌ 이상형 설정 저장 실패:', error);
      setError('저장 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />

      {/* Background Elements */}
      <BackgroundElements />

      {/* Header */}
      <IdealPreferencesHeader
        currentStep={currentStep}
        totalSteps={totalSteps}
        onBack={handleBack}
      />

      {/* Main Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {currentStep === 1 ? (
          <CategorySelectionStep
            selectedCategories={selectedCategories}
            onCategoryToggle={handleCategoryToggle}
          />
        ) : (
          <IdealPreferencesForm
            selectedCategories={selectedCategories}
            formData={formData}
            onInputChange={handleInputChange}
          />
        )}

        {/* Error Display */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.prevButton} onPress={handlePrevStep}>
            <Text style={styles.prevButtonText}>이전</Text>
          </TouchableOpacity>
        )}

        <View style={styles.buttonSpacer} />

        {currentStep < totalSteps ? (
          <TouchableOpacity style={styles.nextButton} onPress={handleNextStep}>
            <Text style={styles.nextButtonText}>다음</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.saveButton, updating && styles.disabledButton]}
            onPress={handleSave}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>저장하기</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#1e1b4b',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    marginHorizontal: 20,
    marginTop: 16,
  },
  loginButton: {
    backgroundColor: '#ec4899',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100, // 하단 네비게이션 공간 확보
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#1e1b4b',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  buttonSpacer: {
    flex: 1,
  },
  prevButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  prevButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nextButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#ec4899',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default IdealPreferencesEditScreen;
