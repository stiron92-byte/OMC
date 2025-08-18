// src/app/signup/components/steps/JobStep.tsx - 직업 선택 스텝 (2단계)
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useJobOptions } from '../../hooks/useJobOptions';

interface JobOption {
  display: string;
  value: string;
  code: string;
  job_id?: string;
}

interface JobStepProps {
  stepData: {
    field?: string | number;
    primaryOptions?: JobOption[];
    isIdealMode?: boolean;
    [key: string]: unknown;
  };
  formData: Record<string, unknown>;
  onInputChange: (field: string, value: unknown) => void;
  onNextStep: () => void;
  forceValidateField: (field: string) => Promise<boolean>;
  isStepComplete: boolean;
  onNextStepForSelect?: () => void;
}

export const JobStep = ({
  stepData,
  formData,
  onInputChange,
  onNextStep,
  forceValidateField,
  isStepComplete,
  onNextStepForSelect
}: JobStepProps) => {
  const field = String(stepData.field);
  // 이상형 모드일 때는 이상형 필드만 참조 (개인정보와 별개)
  const value = (() => {
    if (stepData.isIdealMode) {
      // 이상형 모드: 해당 이상형 필드에서만 값 가져오기
      return formData[field] as string || '';
    } else {
      // 개인정보 모드: 기존 값 유지
      return formData[field] as string || '';
    }
  })();
  const primaryOptions = useMemo(() => stepData.primaryOptions || [], [stepData.primaryOptions]);
  
  console.log(`🔍 JobStep ${field} (이상형모드: ${stepData.isIdealMode})`, {
    value,
    formDataValue: formData[field],
    isIdealMode: stepData.isIdealMode
  });
  
  const { getSubJobs, jobOptions } = useJobOptions();
  
  const [selectedPrimary, setSelectedPrimary] = useState<JobOption | null>(null);
  const [subOptions, setSubOptions] = useState<JobOption[]>([]);
  const [isLoadingSubOptions, setIsLoadingSubOptions] = useState(false);
  const [showSubOptions, setShowSubOptions] = useState(false);
  
  // 자동 완료 실행 방지를 위한 ref
  const autoCompleteExecutedRef = useRef(false);

  // 함수 참조를 ref로 관리
  const onInputChangeRef = useRef(onInputChange);
  const onNextStepRef = useRef(onNextStep);
  const onNextStepForSelectRef = useRef(onNextStepForSelect);
  const fieldRef = useRef(field);
  const isIdealModeRef = useRef(stepData.isIdealMode);

  // ref 업데이트
  useEffect(() => {
    onInputChangeRef.current = onInputChange;
    onNextStepRef.current = onNextStep;
    onNextStepForSelectRef.current = onNextStepForSelect;
    fieldRef.current = field;
    isIdealModeRef.current = stepData.isIdealMode;
  });

  const loadSubOptions = useCallback(async (parentId: string) => {
    try {
      setIsLoadingSubOptions(true);
      
      // 캐시된 데이터가 있으면 사용
      if (jobOptions[parentId]) {
        setSubOptions(jobOptions[parentId]);
        return;
      }
      
      // API 호출
      const subJobs = await getSubJobs(parentId);
      setSubOptions(subJobs);
      
    } catch (error) {
      console.error('하위 직업 로딩 실패:', error);
      setSubOptions([]);
    } finally {
      setIsLoadingSubOptions(false);
    }
  }, [getSubJobs, jobOptions]);

  // 기존 값에서 1차/2차 직업 복원
  useEffect(() => {
    if (value && primaryOptions.length > 0) {
      // 기존 선택된 값이 있으면 복원
      const parts = value.split('_'); // 예: "J01_01" -> ["J01", "01"]
      if (parts.length >= 2) {
        const primaryCode = parts[0];
        const foundPrimary = primaryOptions.find(opt => opt.code === primaryCode);
        if (foundPrimary) {
          setSelectedPrimary(foundPrimary);
          setShowSubOptions(true);
          // 하위 옵션도 로드
          loadSubOptions(foundPrimary.job_id || foundPrimary.code);
        }
      }
    }
  }, [value, primaryOptions, loadSubOptions]);

  const handlePrimarySelect = async (option: JobOption) => {
    console.log('🔍 1차 직업 선택:', option);
    
    setSelectedPrimary(option);
    setShowSubOptions(false);
    setSubOptions([]);
    autoCompleteExecutedRef.current = false; // 리셋
    
    // formData에 1차 선택 저장
    if (isIdealModeRef.current && fieldRef.current === 'ideal_job_value') {
      onInputChangeRef.current('ideal_job_value', option.code);
    } else if (!isIdealModeRef.current && fieldRef.current === 'job') {
      onInputChangeRef.current('job', option.code);
    }
    
    try {
      // 하위 직업 로드
      await loadSubOptions(option.job_id || option.code);
    } catch (error) {
      console.error('❌ 하위 직업 로딩 실패:', error);
      // 에러 발생 시 1차 선택으로 완료
      if (!autoCompleteExecutedRef.current) {
        autoCompleteExecutedRef.current = true;
        const finalValue = option.display;
        if (isIdealModeRef.current && fieldRef.current === 'ideal_job_value') {
          onInputChangeRef.current('ideal_job_detail', finalValue);
        } else if (!isIdealModeRef.current && fieldRef.current === 'job') {
          onInputChangeRef.current('jobDetail', finalValue);
        }
        
        setTimeout(() => {
          console.log('🎯 에러로 인한 1차 직업 선택 완료 - 다음 단계로 이동');
          onNextStepForSelectRef.current ? onNextStepForSelectRef.current() : onNextStepRef.current();
        }, 100);
      }
    }
  };

  // subOptions 변경 감지하여 세부선택 없는 경우 자동 완료
  useEffect(() => {
    if (selectedPrimary && !isLoadingSubOptions && !autoCompleteExecutedRef.current) {
      if (subOptions.length === 0 && !showSubOptions) {
        // 세부선택이 없는 경우: 1차 선택값을 최종 값으로 설정하고 자동 완료
        console.log('🎯 세부선택 없음 - 1차 직업 선택으로 자동 완료:', selectedPrimary.display);
        autoCompleteExecutedRef.current = true;
        
        const finalValue = selectedPrimary.display;
        if (isIdealModeRef.current && fieldRef.current === 'ideal_job_value') {
          onInputChangeRef.current('ideal_job_detail', finalValue);
        } else if (!isIdealModeRef.current && fieldRef.current === 'job') {
          onInputChangeRef.current('jobDetail', finalValue);
        }
        
        // 자동으로 다음 단계로 이동
        setTimeout(() => {
          console.log('🎯 세부선택 없음으로 인한 자동 완료 - 다음 단계로 이동');
          onNextStepForSelectRef.current ? onNextStepForSelectRef.current() : onNextStepRef.current();
        }, 100);
      } else if (subOptions.length > 0) {
        // 세부선택이 있는 경우
        setShowSubOptions(true);
      }
    }
  }, [selectedPrimary, isLoadingSubOptions, subOptions.length, showSubOptions]);

  const handleSubSelect = async (option: JobOption) => {
    console.log('🔍 2차 직업 선택:', option);
    
    // 최종 직업 코드 (secondary 코드만 사용 - API 요구사항에 맞춤)
    const finalValue = option.code;
    
    console.log('🔍 isIdealMode:', isIdealModeRef.current);
    console.log('🔍 field:', fieldRef.current);
    console.log('🔍 selectedPrimary:', selectedPrimary);
    console.log('🔍 선택된 하위 직업:', option);
    console.log('🔍 finalValue (최종 직업 코드):', finalValue);
    
    onInputChangeRef.current(fieldRef.current, finalValue);
    console.log('🔍 field 값 설정 완료:', fieldRef.current, '=', finalValue);
    
    // 모드에 따라 detail 필드 설정
    if (isIdealModeRef.current && fieldRef.current === 'ideal_job_value') {
      // 이상형 모드
      onInputChangeRef.current('ideal_job_detail', finalValue);
      console.log('🎯 이상형 직업 세부 정보 설정:', finalValue);
    } else if (!isIdealModeRef.current && fieldRef.current === 'job') {
      // 일반 모드 (본인 정보)
      onInputChangeRef.current('jobDetail', finalValue);
      console.log('💼 본인 직업 세부 정보 설정:', finalValue);
    }
    
    // 상태 업데이트 후 다음 단계로 이동
    setTimeout(() => {
      console.log('🎯 2차 직업 선택 완료 - 다음 단계로 이동');
      onNextStepForSelectRef.current ? onNextStepForSelectRef.current() : onNextStepRef.current();
    }, 100);
  };

  const handleContinue = async () => {
    const isValid = await forceValidateField(field);
    if (isValid && isStepComplete) {
      onNextStep();
    }
  };

  return (
    <View style={styles.container}>
      {!showSubOptions ? (
        <>
          {/* 1차 직업군 선택 */}
          <Text style={styles.subtitle}>직업군을 선택해주세요</Text>
          {primaryOptions.length > 6 && (
            <Text style={styles.scrollHint}>스크롤하여 더 많은 옵션을 확인하세요</Text>
          )}
          <View style={styles.scrollWrapper}>
            <ScrollView 
              style={styles.optionsContainer} 
              showsVerticalScrollIndicator={true}
              indicatorStyle="white"
            >
              {primaryOptions.map((option) => (
                <TouchableOpacity
                  key={option.code}
                  style={[
                    styles.optionButton,
                    selectedPrimary?.code === option.code && styles.optionButtonSelected
                  ]}
                  onPress={() => handlePrimarySelect(option)}
                >
                  <Text style={[
                    styles.optionText,
                    selectedPrimary?.code === option.code && styles.optionTextSelected
                  ]}>
                    {option.display}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {/* 스크롤 가능함을 알려주는 그라데이션 */}
            <View style={styles.scrollGradientTop} pointerEvents="none" />
            <View style={styles.scrollGradientBottom} pointerEvents="none" />
          </View>
        </>
      ) : (
        <>
          {/* 2차 직업 선택 */}
          <View style={styles.breadcrumbContainer}>
            <TouchableOpacity
              style={styles.breadcrumbButton}
              onPress={() => {
                console.log('🔙 JobStep: 1차 선택으로 돌아가기 버튼 클릭됨');
                setShowSubOptions(false);
                setSelectedPrimary(null);
                setSubOptions([]);
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Text style={styles.breadcrumbText}>← {selectedPrimary?.display}</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.subtitle}>세부 직업을 선택해주세요</Text>
          
          {isLoadingSubOptions ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>세부 직업을 불러오는 중...</Text>
            </View>
          ) : (
            <>
              {subOptions.length > 6 && (
                <Text style={styles.scrollHint}>스크롤하여 더 많은 옵션을 확인하세요</Text>
              )}
              <View style={styles.scrollWrapper}>
                <ScrollView 
                  style={styles.optionsContainer} 
                  showsVerticalScrollIndicator={true}
                  indicatorStyle="white"
                >
                  {subOptions.map((option) => {
                    const currentValue = `${selectedPrimary?.code}_${option.code}`;
                    const isSelected = value === currentValue;
                    
                    return (
                      <TouchableOpacity
                        key={option.code}
                        style={[
                          styles.optionButton,
                          isSelected && styles.optionButtonSelected
                        ]}
                        onPress={() => handleSubSelect(option)}
                      >
                        <Text style={[
                          styles.optionText,
                          isSelected && styles.optionTextSelected
                        ]}>
                          {option.display}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
                {/* 스크롤 가능함을 알려주는 그라데이션 */}
                <View style={styles.scrollGradientTop} pointerEvents="none" />
                <View style={styles.scrollGradientBottom} pointerEvents="none" />
              </View>
            </>
          )}
        </>
      )}

      {/* Continue button */}
      {value && (
        <TouchableOpacity
          style={[
            styles.continueButton,
            isStepComplete ? styles.continueButtonEnabled : styles.continueButtonDisabled
          ]}
          onPress={handleContinue}
          disabled={!isStepComplete}
        >
          <Text style={styles.continueButtonText}>계속</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    flex: 1,
    minHeight: 300, // Reduced from 400 for better layout
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16, // Reduced margin
  },
  breadcrumbContainer: {
    marginBottom: 8, // Reduced margin
  },
  breadcrumbButton: {
    alignSelf: 'flex-start',
  },
  breadcrumbText: {
    color: '#F472B6',
    fontSize: 16,
    fontWeight: '600',
  },
  optionsContainer: {
    maxHeight: 350, // Increased to show more options
    marginBottom: 16, // Reduced margin
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingVertical: 14, // Slightly reduced padding
    paddingHorizontal: 20,
    marginBottom: 8, // Reduced margin between options
    alignItems: 'center',
  },
  optionButtonSelected: {
    backgroundColor: 'rgba(244, 114, 182, 0.2)',
    borderColor: '#F472B6',
  },
  optionText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#F472B6',
    fontWeight: '600',
  },
  loadingContainer: {
    paddingVertical: 30, // Reduced padding
    alignItems: 'center',
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
  },
  continueButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16, // Reduced margin
  },
  continueButtonEnabled: {
    backgroundColor: '#F472B6',
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollHint: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  scrollWrapper: {
    position: 'relative',
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  scrollGradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: 'transparent',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  scrollGradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
    backgroundColor: 'transparent',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
}); 