// src/app/profile/edit/components/ProfileEditForm.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';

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

interface ProfileEditFormProps {
  profileData: ProfileData | null;
  masterData: MasterData | null;
  onSave: (data: ProfileData) => Promise<void>;
  fetchSubLocations?: (parentId: string) => Promise<void>;
  fetchSubJobCategories?: (primaryCode: string) => Promise<void>;
}

export const ProfileEditForm = ({ 
  profileData, 
  masterData, 
  onSave, 
  fetchSubLocations,
  fetchSubJobCategories 
}: ProfileEditFormProps) => {
  const [formData, setFormData] = useState<ProfileData | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentField, setCurrentField] = useState<keyof ProfileData | null>(null);
  const [currentOptions, setCurrentOptions] = useState<any[]>([]);
  const [currentLabel, setCurrentLabel] = useState('');

  // 프로필 데이터가 로드되면 폼 데이터 초기화
  useEffect(() => {
    if (profileData) {
      console.log('🔄 초기 프로필 데이터 설정:', profileData);
      setFormData({ ...profileData });
    }
  }, [profileData]);

  // 기존 지역/직업에 맞는 세부 옵션 자동 로딩
  useEffect(() => {
    if (formData && masterData) {
      // 지역이 설정되어 있고 세부지역이 비어있다면 로딩
      if (formData.location && (!masterData.subLocations || masterData.subLocations.length === 0)) {
        console.log('🌍 기존 지역 기반 세부지역 자동 로딩:', formData.location);
        fetchSubLocations(formData.location);
      }
      
      // 직업이 설정되어 있고 세부직업이 비어있다면 로딩
      if (formData.job && (!masterData.subJobCategories || masterData.subJobCategories.length === 0)) {
        console.log('💼 기존 직업 기반 세부직업 자동 로딩:', formData.job);
        fetchSubJobCategories(formData.job);
      }
    }
  }, [formData, masterData, fetchSubLocations, fetchSubJobCategories]);

  // 코드를 실제 이름으로 변환하는 함수 (개선된 버전)
  const getDisplayName = (code: string, options: any[], fieldName?: keyof ProfileData): string => {
    if (!code || !options || options.length === 0) return '선택하지 않음';
    
    console.log('🔍 매핑 시도:', { code, optionsLength: options.length, fieldName });
    
    // 키와 몸무게 필드 특별 디버깅
    if (fieldName === 'height' || fieldName === 'weight') {
      console.log('🚨 키/몸무게 디버깅:', {
        fieldName,
        code,
        optionsLength: options.length,
        sampleOptions: options.slice(0, 2),
        firstOptionKeys: options[0] ? Object.keys(options[0]) : []
      });
    }
    
    // 지역 코드 특별 처리 (5자리 숫자 코드: 앞 2자리는 지역, 전체 5자리는 세부지역)
    if (fieldName === 'location' && code.length === 5 && /^\d+$/.test(code)) {
      const primaryCode = code.substring(0, 2); // 앞 2자리 (27)
      const fullSecondaryCode = code; // 전체 5자리 (27730)
      
      console.log('🌍 지역 코드 분리:', { originalCode: code, primaryCode, fullSecondaryCode });
      
      // 1차 지역명 찾기
      const primaryLocation = options.find(option => {
        const optionValue = option.location_code || option.code || option.value || option.id;
        return String(optionValue) === String(primaryCode);
      });
      
      if (primaryLocation) {
        const primaryName = primaryLocation.display_name || primaryLocation.name || primaryCode;
        console.log('✅ 1차 지역 매핑 성공:', { primaryCode, primaryName });
        
        // 세부지역이 로딩되어 있다면 세부지역명도 찾기
        if (masterData?.subLocations && masterData.subLocations.length > 0) {
          const secondaryLocation = masterData.subLocations.find(subOption => {
            const subOptionValue = subOption.secondary_code || subOption.location_code || subOption.code || subOption.value || subOption.id;
            return String(subOptionValue) === String(fullSecondaryCode);
          });
          
          if (secondaryLocation) {
            const secondaryName = secondaryLocation.display_name || secondaryLocation.name || fullSecondaryCode;
            console.log('✅ 세부지역 매핑 성공:', { fullSecondaryCode, secondaryName });
            return `${primaryName} ${secondaryName}`;
          }
        }
        
        return primaryName; // 세부지역을 찾지 못했다면 1차 지역명만 반환
      }
    }
    
    // 직업 코드 특별 처리 (4자리 숫자 코드: 앞 2자리는 직업, 전체 4자리는 세부직업)
    if (fieldName === 'job' && code.length === 4 && /^\d+$/.test(code)) {
      const primaryCode = code.substring(0, 2); // 앞 2자리 (04)
      const fullSecondaryCode = code; // 전체 4자리 (0402)
      
      console.log('💼 직업 코드 분리:', { originalCode: code, primaryCode, fullSecondaryCode });
      
      // 1차 직업명 찾기
      const primaryJob = options.find(option => {
        const optionValue = option.job_code || option.code || option.value || option.id;
        return String(optionValue) === String(primaryCode);
      });
      
      if (primaryJob) {
        const primaryName = primaryJob.display_name || primaryJob.name || primaryCode;
        console.log('✅ 1차 직업 매핑 성공:', { primaryCode, primaryName });
        
        // 세부직업이 로딩되어 있다면 세부직업명도 찾기
        if (masterData?.subJobCategories && masterData.subJobCategories.length > 0) {
          const secondaryJob = masterData.subJobCategories.find(subOption => {
            const subOptionValue = subOption.secondary_code || subOption.job_code || subOption.code || subOption.value || subOption.id;
            return String(subOptionValue) === String(fullSecondaryCode);
          });
          
          if (secondaryJob) {
            const secondaryName = secondaryJob.display_name || secondaryJob.name || fullSecondaryCode;
            console.log('✅ 세부직업 매핑 성공:', { fullSecondaryCode, secondaryName });
            return `${primaryName} ${secondaryName}`;
          }
        }
        
        return primaryName; // 세부직업을 찾지 못했다면 1차 직업명만 반환
      }
    }
    
    // 일반적인 매핑 로직
    const found = options.find(option => {
      // 다양한 코드 필드명 확인 (모든 마스터 데이터 타입 포함)
      const optionValue = option.code || 
                         option.value || 
                         option.id || 
                         option.name || 
                         option.location_code ||        // 지역
                         option.job_code ||             // 직업
                         option.education_code ||       // 학력
                         option.income_code ||          // 연소득
                         option.status_code ||          // 결혼경험 (실제 필드명)
                         option.children_code ||        // 자녀여부 (실제 필드명)
                         option.marital_status_code ||  // 결혼경험 (구 필드명)
                         option.children_status_code || // 자녀여부 (구 필드명)
                         option.religion_code ||        // 종교
                         option.smoking_code ||         // 흡연
                         option.drinking_code ||        // 음주
                         option.height_code ||          // 키
                         option.weight_code ||          // 몸무게
                         option.secondary_code ||       // 세부 코드
                         String(option);
      const match = String(optionValue) === String(code);
      
      if (match) {
        console.log('✅ 일반 매핑 성공:', { code, found: option });
      }
      
      return match;
    });
    
    if (found) {
      const displayName = found.display_name || found.name || found.label || 
                         found.description || found.title || found.value ||
                         String(found.code || found.value || found.id);
      console.log('📝 표시명:', displayName);
      return displayName;
    }
    
    console.log('❌ 매핑 실패, 코드 그대로 반환:', code);
    return code; // 찾지 못하면 코드 그대로 반환
  };

  // 입력값 변경 핸들러
  const handleChange = async (field: keyof ProfileData, value: string) => {
    console.log(`📝 필드 변경: ${field} = ${value}`);
    if (formData) {
      let updatedFormData = { ...formData, [field]: value };

      // 지역 변경 시 처리
      if (field === 'location') {
        // 1차 지역 변경 시 - location 필드는 일단 1차 코드로 설정, 세부지역 초기화
        updatedFormData.location = value; // 일단 1차 코드로 설정
        updatedFormData.sub_location = ''; // 세부지역 초기화
        
        if (value && fetchSubLocations) {
          try {
            const subs = await fetchSubLocations(value);
            // setMasterData(prev => ({ ...prev!, subLocations: subs })); // 이 부분은 컴포넌트 내부에서 관리하므로 제거
            console.log('✅ 세부지역 동적 로딩 완료:', subs?.slice(0, 3));
          } catch (e) {
            console.error('❌ 세부지역 동적 로딩 실패:', e);
            // setMasterData(prev => ({ ...prev!, subLocations: [] })); // 이 부분은 컴포넌트 내부에서 관리하므로 제거
          }
        }
      }
      
      // 세부지역 변경 시 처리
      if (field === 'sub_location') {
        // 세부지역 선택 시 - location 필드를 세부지역 코드로 업데이트
        updatedFormData.location = value; // location 필드에 세부지역 코드 저장
        updatedFormData.sub_location = value; // UI 표시용
      }
      
      // 직업 변경 시 처리
      if (field === 'job') {
        // 1차 직업 변경 시 - job 필드는 일단 1차 코드로 설정, 세부직업 초기화
        updatedFormData.job = value; // 일단 1차 코드로 설정
        updatedFormData.sub_job = ''; // 세부직업 초기화
        
        if (value && fetchSubJobCategories) {
          try {
            const subs = await fetchSubJobCategories(value);
            // setMasterData(prev => ({ ...prev!, subJobCategories: subs })); // 이 부분은 컴포넌트 내부에서 관리하므로 제거
            console.log('✅ 세부직업 동적 로딩 완료:', subs?.slice(0, 3));
          } catch (e) {
            console.error('❌ 세부직업 동적 로딩 실패:', e);
            // setMasterData(prev => ({ ...prev!, subJobCategories: [] })); // 이 부분은 컴포넌트 내부에서 관리하므로 제거
          }
        }
      }
      
      // 세부직업 변경 시 처리
      if (field === 'sub_job') {
        // 세부직업 선택 시 - job 필드를 세부직업 코드로 업데이트
        updatedFormData.job = value; // job 필드에 세부직업 코드 저장
        updatedFormData.sub_job = value; // UI 표시용
      }
      
      setFormData(updatedFormData);
    }
  };

  // 모달 열기
  const openSelectModal = (field: keyof ProfileData, options: any[], label: string) => {
    setCurrentField(field);
    setCurrentOptions(options);
    setCurrentLabel(label);
    setModalVisible(true);
  };

  // 옵션 선택 처리 (수정된 버전)
  const selectOption = (option: any) => {
    if (currentField) {
      // 객체가 아닌 값만 추출 (모든 마스터 데이터 타입 포함)
      const optionValue = option.code || 
                         option.value || 
                         option.id || 
                         option.name || 
                         option.location_code ||        // 지역
                         option.job_code ||             // 직업
                         option.education_code ||       // 학력
                         option.income_code ||          // 연소득
                         option.status_code ||          // 결혼경험 (실제 필드명)
                         option.children_code ||        // 자녀여부 (실제 필드명)
                         option.marital_status_code ||  // 결혼경험 (구 필드명)
                         option.children_status_code || // 자녀여부 (구 필드명)
                         option.religion_code ||        // 종교
                         option.smoking_code ||         // 흡연
                         option.drinking_code ||        // 음주
                         option.height_code ||          // 키
                         option.weight_code ||          // 몸무게
                         option.secondary_code ||       // 세부 코드
                         String(option);
      console.log('✅ 옵션 선택:', { field: currentField, value: optionValue, option });
      handleChange(currentField, optionValue);
    }
    setModalVisible(false);
  };

  // 저장 핸들러
  const handleSave = async () => {
    if (!formData) {
      Alert.alert('오류', '폼 데이터가 없습니다.');
      return;
    }

    try {
      setSaving(true);
      await onSave(formData);
    } catch (error) {
      console.error('❌ 폼 저장 실패:', error);
    } finally {
      setSaving(false);
    }
  };

  // 선택 옵션 렌더링 헬퍼 (개선된 버전)
  const renderSelectField = (
    label: string,
    field: keyof ProfileData,
    options: any[],
    placeholder: string = '선택해주세요'
  ) => {
    const currentValue = formData?.[field] || '';
    const displayName = getDisplayName(currentValue, options, field);
    
    return (
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TouchableOpacity
          style={styles.selectButton}
          onPress={() => openSelectModal(field, options, label)}
        >
          <Text style={[styles.selectButtonText, !currentValue && styles.placeholderText]}>
            {currentValue ? displayName : placeholder}
          </Text>
          <Text style={styles.selectArrow}>▼</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 세부지역 렌더링 (조건부)
  const renderSubLocationField = () => {
    const primaryLocationSelected = formData?.location;
    const subLocationOptions = masterData?.subLocations || [];
    const placeholder = primaryLocationSelected ? 
                        (subLocationOptions.length > 0 ? '세부 지역을 선택해주세요' : '세부 지역 없음') : 
                        '지역을 먼저 선택해주세요';
    const isDisabled = !primaryLocationSelected || subLocationOptions.length === 0;
    
    // 현재 선택된 세부지역 값
    const currentValue = formData?.sub_location || '';
    const displayName = currentValue ? getDisplayName(currentValue, subLocationOptions, 'sub_location') : '';

    return (
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>세부 지역</Text>
        <TouchableOpacity
          style={[styles.selectButton, isDisabled && styles.selectButtonDisabled]}
          onPress={() => openSelectModal('sub_location', subLocationOptions, '세부 지역')}
          disabled={isDisabled}
        >
          <Text style={[styles.selectButtonText, !currentValue && styles.placeholderText]}>
            {currentValue ? displayName : placeholder}
          </Text>
          {!isDisabled && <Text style={styles.selectArrow}>▼</Text>}
        </TouchableOpacity>
      </View>
    );
  };

  // 세부직업 렌더링 (조건부)
  const renderSubJobField = () => {
    const primaryJobSelected = formData?.job;
    const subJobOptions = masterData?.subJobCategories || [];
    const placeholder = primaryJobSelected ? 
                        (subJobOptions.length > 0 ? '세부 직업을 선택해주세요' : '세부 직업 없음') : 
                        '직업을 먼저 선택해주세요';
    const isDisabled = !primaryJobSelected || subJobOptions.length === 0;
    
    // 현재 선택된 세부직업 값
    const currentValue = formData?.sub_job || '';
    const displayName = currentValue ? getDisplayName(currentValue, subJobOptions, 'sub_job') : '';

    return (
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>세부 직업</Text>
        <TouchableOpacity
          style={[styles.selectButton, isDisabled && styles.selectButtonDisabled]}
          onPress={() => openSelectModal('sub_job', subJobOptions, '세부 직업')}
          disabled={isDisabled}
        >
          <Text style={[styles.selectButtonText, !currentValue && styles.placeholderText]}>
            {currentValue ? displayName : placeholder}
          </Text>
          {!isDisabled && <Text style={styles.selectArrow}>▼</Text>}
        </TouchableOpacity>
      </View>
    );
  };

  // 텍스트 입력 필드 렌더링
  const renderTextField = (
    label: string,
    field: keyof ProfileData,
    placeholder: string = '입력해주세요',
    multiline: boolean = false
  ) => {
    return (
      <View style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          style={[styles.textInput, multiline && styles.textInputMultiline]}
          value={formData?.[field] || ''}
          onChangeText={(value) => handleChange(field, value)}
          placeholder={placeholder}
          placeholderTextColor="rgba(255, 255, 255, 0.5)"
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
        />
      </View>
    );
  };

  // 옵션 항목 렌더링
  const renderOptionItem = ({ item }: { item: any }) => {
    const optionValue = item.code || 
                       item.value || 
                       item.id || 
                       item.name || 
                       item.location_code ||        // 지역
                       item.job_code ||             // 직업
                       item.education_code ||       // 학력
                       item.income_code ||          // 연소득
                       item.status_code ||          // 결혼경험 (실제 필드명)
                       item.children_code ||        // 자녀여부 (실제 필드명)
                       item.marital_status_code ||  // 결혼경험 (구 필드명)
                       item.children_status_code || // 자녀여부 (구 필드명)
                       item.religion_code ||        // 종교
                       item.smoking_code ||         // 흡연
                       item.drinking_code ||        // 음주
                       item.height_code ||          // 키
                       item.weight_code ||          // 몸무게
                       item.secondary_code ||       // 세부 코드
                       String(item);
    const optionLabel = item.display_name || item.name || item.label || 
                       item.description || item.title || item.value || optionValue;
    
    return (
      <TouchableOpacity
        style={styles.optionItem}
        onPress={() => selectOption(item)}
      >
        <Text style={styles.optionItemText}>{optionLabel}</Text>
      </TouchableOpacity>
    );
  };

  if (!formData || !masterData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>데이터 로딩 중...</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* 기본 정보 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>기본 정보</Text>
          
          {renderSelectField('지역', 'location', masterData.locations)}
          {renderSubLocationField()}
          {renderSelectField('직업', 'job', masterData.jobCategories)}
          {renderSubJobField()}
          {renderSelectField('학력', 'education', masterData.educationLevels)}
          {renderSelectField('연소득', 'income', masterData.incomeLevels)}
          {renderSelectField('신장', 'height', masterData.heightRanges)}
          {renderSelectField('체중', 'weight', masterData.weightRanges)}
        </View>

        {/* 생활 정보 섹션 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>생활 정보</Text>
          
          {renderSelectField('결혼 경험', 'marital_status', masterData.maritalStatusTypes)}
          {renderSelectField('자녀 여부', 'children', masterData.childrenStatusTypes)}
          {renderSelectField('종교', 'religion', masterData.religionTypes)}
          {renderSelectField('흡연', 'smoking', masterData.smokingTypes)}
          {renderSelectField('음주', 'drinking', masterData.drinkingTypes)}
        </View>

        {/* 취미 및 기타 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>취미 및 기타</Text>
          
          {renderTextField('취미', 'hobby', '취미를 입력해주세요', true)}
        </View>

        {/* 저장 버튼 */}
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.saveButtonText}>💾 프로필 저장</Text>
          )}
        </TouchableOpacity>

        {/* 하단 여백 */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* 선택 모달 */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentLabel} 선택</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={currentOptions}
              renderItem={renderOptionItem}
              keyExtractor={(item, index) => String(index)}
              style={styles.optionsList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
    marginTop: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
    textAlign: 'center',
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  selectButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 50,
  },
  selectButtonText: {
    fontSize: 16,
    color: '#ffffff',
    flex: 1,
  },
  placeholderText: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  selectArrow: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginLeft: 8,
  },
  disabledField: {
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    minHeight: 50,
    justifyContent: 'center',
  },
  disabledText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.4)',
    fontStyle: 'italic',
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    minHeight: 50,
  },
  textInputMultiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: 'rgba(167, 139, 250, 0.8)',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 20,
    marginHorizontal: 20,
  },
  saveButtonDisabled: {
    backgroundColor: 'rgba(107, 114, 128, 0.5)',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bottomSpacing: {
    height: 40,
  },
  // 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#1e1b4b',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalCloseText: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  optionsList: {
    paddingHorizontal: 20,
  },
  optionItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionItemText: {
    fontSize: 16,
    color: '#ffffff',
  },
  selectButtonDisabled: {
    opacity: 0.7,
  },
}); 