// src/app/profile/preferenceedit/components/IdealPreferencesForm.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Modal, 
  FlatList,
  ActivityIndicator 
} from 'react-native';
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
} from '../../../signup/services/signupApi';

interface IdealPreferencesFormProps {
  selectedCategories: string[];
  formData: Record<string, string>;
  onInputChange: (field: string, value: string) => void;
}

interface MasterData {
  locations: any[];
  jobCategories: any[];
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

const categoryLabels: Record<string, string> = {
  'height': '신장',
  'weight': '체중',
  'location': '지역',
  'job': '직업',
  'education': '학력',
  'income': '연소득',
  'marital': '결혼경험',
  'children': '자녀여부',
  'religion': '종교',
  'smoking': '흡연',
  'drinking': '음주'
};

const fieldNames: Record<string, string> = {
  'height': 'ideal_height_value',
  'weight': 'ideal_weight_value',
  'location': 'ideal_location_value',
  'job': 'ideal_job_value',
  'education': 'ideal_education_value',
  'income': 'ideal_income_value',
  'marital': 'ideal_maritalStatus_value',
  'children': 'ideal_has_children_value',
  'religion': 'ideal_religion_value',
  'smoking': 'ideal_smoking_value',
  'drinking': 'ideal_drinking_value'
};

export const IdealPreferencesForm = ({ 
  selectedCategories, 
  formData, 
  onInputChange 
}: IdealPreferencesFormProps) => {
  const [masterData, setMasterData] = useState<MasterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentField, setCurrentField] = useState<string | null>(null);
  const [currentOptions, setCurrentOptions] = useState<any[]>([]);
  const [currentLabel, setCurrentLabel] = useState('');

  // 마스터 데이터 로딩
  const fetchMasterData = useCallback(async () => {
    try {
      setLoading(true);
      console.log('📋 이상형 설정용 마스터 데이터 로딩 시작...');
      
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

      setMasterData(masterDataSet);
      console.log('✅ 이상형 설정용 마스터 데이터 로딩 완료');
      
    } catch (error) {
      console.error('❌ 마스터 데이터 로딩 실패:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMasterData();
  }, [fetchMasterData]);

  // 카테고리별 옵션 가져오기
  const getOptionsForCategory = (categoryKey: string): any[] => {
    if (!masterData) return [];
    
    switch (categoryKey) {
      case 'height':
        return masterData.heightRanges;
      case 'weight':
        return masterData.weightRanges;
      case 'location':
        return masterData.locations;
      case 'job':
        return masterData.jobCategories;
      case 'education':
        return masterData.educationLevels;
      case 'income':
        return masterData.incomeLevels;
      case 'marital':
        return masterData.maritalStatusTypes;
      case 'children':
        return masterData.childrenStatusTypes;
      case 'religion':
        return masterData.religionTypes;
      case 'smoking':
        return masterData.smokingTypes;
      case 'drinking':
        return masterData.drinkingTypes;
      default:
        return [];
    }
  };

  // 값을 표시명으로 변환
  const getDisplayName = (categoryKey: string, value: string): string => {
    if (!value) return '선택해주세요';
    
    const options = getOptionsForCategory(categoryKey);
    const found = options.find(option => {
      const optionValue = option.code || 
                         option.value || 
                         option.id || 
                         option.location_code ||
                         option.job_code ||
                         option.education_code ||
                         option.income_code ||
                         option.status_code ||
                         option.children_code ||
                         option.religion_code ||
                         option.smoking_code ||
                         option.drinking_code ||
                         option.height_code ||
                         option.weight_code ||
                         String(option);
      return String(optionValue) === String(value);
    });
    
    if (found) {
      return found.display_name || found.name || found.label || String(value);
    }
    
    return value;
  };

  // 모달 열기
  const openSelectModal = (categoryKey: string) => {
    const options = getOptionsForCategory(categoryKey);
    const label = categoryLabels[categoryKey];
    
    setCurrentField(categoryKey);
    setCurrentOptions(options);
    setCurrentLabel(label);
    setModalVisible(true);
  };

  // 옵션 선택
  const selectOption = (option: any) => {
    if (currentField) {
      const optionValue = option.code || 
                         option.value || 
                         option.id || 
                         option.location_code ||
                         option.job_code ||
                         option.education_code ||
                         option.income_code ||
                         option.status_code ||
                         option.children_code ||
                         option.religion_code ||
                         option.smoking_code ||
                         option.drinking_code ||
                         option.height_code ||
                         option.weight_code ||
                         String(option);
      
      const fieldName = fieldNames[currentField];
      if (fieldName) {
        onInputChange(fieldName, optionValue);
      }
    }
    setModalVisible(false);
  };

  // 필드 렌더링
  const renderField = (categoryKey: string) => {
    const fieldName = fieldNames[categoryKey];
    const currentValue = formData[fieldName] || '';
    const displayName = getDisplayName(categoryKey, currentValue);
    const label = categoryLabels[categoryKey];
    
    return (
      <View key={categoryKey} style={styles.fieldContainer}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TouchableOpacity
          style={styles.selectButton}
          onPress={() => openSelectModal(categoryKey)}
        >
          <Text style={[
            styles.selectButtonText,
            !currentValue && styles.placeholderText
          ]}>
            {displayName}
          </Text>
          <Text style={styles.selectArrow}>▼</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // 옵션 항목 렌더링
  const renderOptionItem = ({ item }: { item: any }) => {
    const optionValue = item.code || 
                       item.value || 
                       item.id || 
                       item.location_code ||
                       item.job_code ||
                       item.education_code ||
                       item.income_code ||
                       item.status_code ||
                       item.children_code ||
                       item.religion_code ||
                       item.smoking_code ||
                       item.drinking_code ||
                       item.height_code ||
                       item.weight_code ||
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ec4899" />
        <Text style={styles.loadingText}>설정 옵션 로딩 중...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>세부 설정</Text>
        <Text style={styles.subtitle}>
          선택한 조건들의 세부사항을 설정해주세요.
        </Text>
      </View>

      <View style={styles.fieldsContainer}>
        {selectedCategories.map(renderField)}
      </View>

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
              keyExtractor={(item, index) => String(item.code || item.id || index)}
              style={styles.optionsList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 16,
    lineHeight: 24,
  },
  fieldsContainer: {
    flex: 1,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  selectButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectButtonText: {
    color: '#fff',
    fontSize: 16,
    flex: 1,
  },
  placeholderText: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  selectArrow: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#1e1b4b',
    borderRadius: 20,
    width: '90%',
    maxHeight: '70%',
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
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  optionsList: {
    maxHeight: 400,
  },
  optionItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  optionItemText: {
    color: '#fff',
    fontSize: 16,
  },
}); 