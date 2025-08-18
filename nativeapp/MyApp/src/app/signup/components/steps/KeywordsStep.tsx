// src/app/signup/components/steps/KeywordsStep.tsx - 키워드 선택 스텝
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useInterestKeywords } from '../../hooks/useInterestKeywords';

interface KeywordsStepProps {
  stepData: {
    subtitle?: string;
    [key: string]: unknown;
  };
  formData: {
    idealKeywords?: string[];
    [key: string]: unknown;
  };
  onKeywordToggle: (keywordId: string) => void;
  onInputChange: (field: string, value: unknown) => void;
  onNextStep: () => void;
  forceValidateField?: (field: string) => Promise<boolean>;
  isStepComplete?: boolean;
  onNextStepForSelect?: () => void;
}

export const KeywordsStep = ({
  stepData,
  formData,
  onKeywordToggle,
  onInputChange,
  onNextStep,
  forceValidateField: _forceValidateField,
  isStepComplete: _isStepComplete,
  onNextStepForSelect: _onNextStepForSelect,
}: KeywordsStepProps) => {
  const { keywordOptions, loading, error } = useInterestKeywords();

  const idealKeywords = formData.idealKeywords || [];

  // 키워드 선택 변경 처리
  const handleKeywordToggle = (keywordId: string) => {
    const currentKeywords = formData.idealKeywords || [];
    const isRemoving = currentKeywords.includes(keywordId);

    // 최대 3개 제한 검사 (추가하려는 경우에만)
    if (!isRemoving && currentKeywords.length >= 3) {
      console.log('🚫 최대 3개까지만 선택 가능합니다');
      return; // 3개 이상 선택 시도 시 무시
    }

    onKeywordToggle(keywordId);

    // 키워드 선택 후 상태 확인
    const newKeywords = isRemoving
      ? currentKeywords.filter(id => id !== keywordId)
      : [...currentKeywords, keywordId];

    console.log('🎯 키워드 토글:', {
      keywordId,
      isRemoving,
      currentCount: currentKeywords.length,
      newCount: newKeywords.length,
      maxReached: newKeywords.length >= 3,
    });

    // 키워드가 있으면 선택 완료 상태로 설정 (1개 이상이면 세부선택 가능)
    if (newKeywords.length > 0) {
      console.log('🔍 키워드 선택 완료 상태 설정 (1개 이상 선택됨)');
      onInputChange('idealKeywordsCompleted', true);

      // 3개 선택 시에만 자동으로 다음 단계로 이동 (1-2개는 수동 이동)
      if (newKeywords.length === 3) {
        console.log('🎯 3개 키워드 선택 완료 - 자동으로 다음 단계 이동');
        setTimeout(() => {
          onNextStep();
        }, 500); // 0.5초 후 자동 이동
      }
    } else {
      // 키워드가 모두 제거되면 완료 상태 해제
      onInputChange('idealKeywordsCompleted', false);
    }
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>
          💝 이상형 키워드 정보를 불러오는 중...
        </Text>
      </View>
    );
  }

  // 에러 발생 시 표시할 컴포넌트
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>
          키워드 정보를 불러오는데 실패했습니다
        </Text>
        <Text style={styles.errorSubText}>기본 키워드로 진행됩니다</Text>
      </View>
    );
  }

  // 키워드 옵션이 없는 경우
  if (!keywordOptions || keywordOptions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>사용 가능한 키워드가 없습니다</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* 키워드 선택 상태 및 안내 메시지 - 상단으로 이동 */}
      {idealKeywords.length === 0 ? (
        <View style={styles.guideContainer}>
          <Text style={styles.guideText}>
            💡 관심 있는 조건을 1개만 선택해도 다음 단계로 진행할 수 있어요!
          </Text>
          <Text style={styles.guideSubText}>
            더 정확한 매칭을 원하시면 최대 3개까지 선택 가능합니다
          </Text>
        </View>
      ) : (
        <View style={styles.selectedCountContainer}>
          <Text style={styles.selectedCountText}>
            {idealKeywords.length}/3개 선택됨
          </Text>
          <Text style={styles.selectedGuideText}>
            {idealKeywords.length === 3
              ? '🎉 최대 선택 완료! 곧 자동으로 다음 단계로 이동됩니다'
              : idealKeywords.length === 1 
                ? '✨ 1개 선택 완료! 하단 "계속하기" 버튼으로 다음 단계로 진행하세요'
                : '👍 더 선택하시거나 하단 "계속하기" 버튼으로 다음 단계로 진행하세요'}
          </Text>
        </View>
      )}

      <View style={styles.keywordsGrid}>
        {keywordOptions.map(keyword => {
          const isSelected = idealKeywords.includes(keyword.id);
          // 3개 선택된 상태에서 추가 선택 비활성화 (이미 선택된 것은 해제 가능)
          const isDisabled = !isSelected && idealKeywords.length >= 3;

          return (
            <TouchableOpacity
              key={keyword.id}
              onPress={() => handleKeywordToggle(keyword.id)}
              disabled={isDisabled}
              style={[
                styles.keywordButton,
                isSelected && styles.keywordButtonSelected,
                isDisabled && styles.keywordButtonDisabled,
              ]}
            >
              <Text style={styles.keywordIcon}>{keyword.icon}</Text>
              <Text
                style={[
                  styles.keywordLabel,
                  isSelected && styles.keywordLabelSelected,
                  isDisabled && styles.keywordLabelDisabled,
                ]}
              >
                {keyword.label}
              </Text>
              {isSelected && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 계속하기 버튼 - 1개 이상 선택 시 활성화 */}
      {idealKeywords.length > 0 && idealKeywords.length < 3 && (
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => {
            console.log('🎯 KeywordsStep: 계속하기 버튼 클릭 - 세부 선택으로 이동');
            onNextStep();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>계속하기</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  contentContainer: {
    paddingBottom: 40,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  keywordsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  keywordButton: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 12,
    alignItems: 'center',
    position: 'relative',
  },
  keywordButtonSelected: {
    backgroundColor: 'rgba(244, 114, 182, 0.3)',
    borderColor: '#F472B6',
    transform: [{ scale: 1.02 }],
  },
  keywordButtonDisabled: {
    backgroundColor: 'rgba(128, 128, 128, 0.3)',
    borderColor: 'rgba(128, 128, 128, 0.5)',
    opacity: 0.5,
  },
  keywordIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  keywordLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  keywordLabelSelected: {
    color: 'white',
    fontWeight: '600',
  },
  keywordLabelDisabled: {
    color: 'rgba(128, 128, 128, 0.8)',
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    backgroundColor: '#F472B6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  completeButton: {
    backgroundColor: '#F472B6',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  completeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 18,
    textAlign: 'center',
  },
  guideContainer: {
    marginBottom: 24,
    padding: 20,
    backgroundColor: 'rgba(236, 72, 153, 0.15)',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(236, 72, 153, 0.3)',
  },
  guideText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  guideSubText: {
    color: '#F3F4F6',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  selectedCountContainer: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
  },
  selectedCountText: {
    color: '#60A5FA',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  selectedGuideText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  continueButton: {
    backgroundColor: '#EC4899',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#EC4899',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
