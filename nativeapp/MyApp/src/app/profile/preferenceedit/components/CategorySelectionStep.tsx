// src/app/profile/preferenceedit/components/CategorySelectionStep.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface CategorySelectionStepProps {
  selectedCategories: string[];
  onCategoryToggle: (categoryKey: string) => void;
}

interface CategoryItem {
  key: string;
  label: string;
  description: string;
  icon: string;
}

const categories: CategoryItem[] = [
  {
    key: 'height',
    label: '신장',
    description: '원하는 키 범위',
    icon: '📏'
  },
  {
    key: 'weight',
    label: '체중',
    description: '원하는 체중 범위',
    icon: '⚖️'
  },
  {
    key: 'location',
    label: '지역',
    description: '거주 지역',
    icon: '📍'
  },
  {
    key: 'job',
    label: '직업',
    description: '직업 분야',
    icon: '💼'
  },
  {
    key: 'education',
    label: '학력',
    description: '최종 학력',
    icon: '🎓'
  },
  {
    key: 'income',
    label: '연소득',
    description: '소득 수준',
    icon: '💰'
  },
  {
    key: 'marital',
    label: '결혼경험',
    description: '결혼 이력',
    icon: '💑'
  },
  {
    key: 'children',
    label: '자녀여부',
    description: '자녀 유무',
    icon: '👶'
  },
  {
    key: 'religion',
    label: '종교',
    description: '종교 유형',
    icon: '⛪'
  },
  {
    key: 'smoking',
    label: '흡연',
    description: '흡연 여부',
    icon: '🚭'
  },
  {
    key: 'drinking',
    label: '음주',
    description: '음주 정도',
    icon: '🍷'
  }
];

export const CategorySelectionStep = ({ 
  selectedCategories, 
  onCategoryToggle 
}: CategorySelectionStepProps) => {
  
  const renderCategoryItem = (category: CategoryItem) => {
    const isSelected = selectedCategories.includes(category.key);
    
    return (
      <TouchableOpacity
        key={category.key}
        style={[
          styles.categoryItem,
          isSelected && styles.selectedCategoryItem
        ]}
        onPress={() => onCategoryToggle(category.key)}
      >
        <View style={styles.categoryIcon}>
          <Text style={styles.categoryIconText}>{category.icon}</Text>
        </View>
        
        <View style={styles.categoryInfo}>
          <Text style={[
            styles.categoryLabel,
            isSelected && styles.selectedCategoryLabel
          ]}>
            {category.label}
          </Text>
          <Text style={[
            styles.categoryDescription,
            isSelected && styles.selectedCategoryDescription
          ]}>
            {category.description}
          </Text>
        </View>
        
        <View style={[
          styles.checkbox,
          isSelected && styles.selectedCheckbox
        ]}>
          {isSelected && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>관심 조건 선택</Text>
        <Text style={styles.subtitle}>
          이상형에 대해 설정하고 싶은 조건들을 선택해주세요.{'\n'}
          선택한 조건에 대해서만 세부 설정이 가능합니다.
        </Text>
      </View>

      <View style={styles.categoriesContainer}>
        {categories.map(renderCategoryItem)}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          선택된 조건: {selectedCategories.length}개
        </Text>
        <Text style={styles.footerSubtext}>
          최소 1개 이상 선택해주세요
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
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
  categoriesContainer: {
    flex: 1,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCategoryItem: {
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    borderColor: '#ec4899',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  selectedCategoryLabel: {
    color: '#fff',
  },
  categoryDescription: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
  selectedCategoryDescription: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheckbox: {
    backgroundColor: '#ec4899',
    borderColor: '#ec4899',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  footerSubtext: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
}); 