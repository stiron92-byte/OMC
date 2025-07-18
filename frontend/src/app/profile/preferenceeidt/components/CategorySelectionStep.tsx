import React from 'react';
import { Check } from 'lucide-react';

interface CategoryOption {
  key: string;
  label: string;
  icon: string;
  fieldName: string;
}

interface CategorySelectionStepProps {
  selectedCategories: string[];
  onCategoryToggle: (categoryKey: string) => void;
  maxSelections?: number;
}

export const CategorySelectionStep: React.FC<CategorySelectionStepProps> = ({
  selectedCategories,
  onCategoryToggle,
  maxSelections = 3
}) => {
  const categories: CategoryOption[] = [
    {
      key: 'height',
      label: '키',
      icon: '📏',
      fieldName: 'ideal_height_value'
    },
    {
      key: 'weight', 
      label: '몸무게',
      icon: '⚖️',
      fieldName: 'ideal_weight_value'
    },
    {
      key: 'location',
      label: '지역',
      icon: '📍',
      fieldName: 'ideal_location_value'
    },
    {
      key: 'children',
      label: '자녀 여부',
      icon: '👶',
      fieldName: 'ideal_has_children_value'
    },
    {
      key: 'income',
      label: '소득',
      icon: '💰',
      fieldName: 'ideal_income_value'
    },
    {
      key: 'job',
      label: '직업',
      icon: '💼',
      fieldName: 'ideal_job_value'
    },
    {
      key: 'education',
      label: '학력',
      icon: '🎓',
      fieldName: 'ideal_education_value'
    },
    {
      key: 'marital',
      label: '결혼 상태',
      icon: '💒',
      fieldName: 'ideal_maritalStatus_value'
    },
    {
      key: 'religion',
      label: '종교',
      icon: '🙏',
      fieldName: 'ideal_religion_value'
    },
    {
      key: 'smoking',
      label: '흡연',
      icon: '🚭',
      fieldName: 'ideal_smoking_value'
    },
    {
      key: 'drinking',
      label: '음주',
      icon: '🍷',
      fieldName: 'ideal_drinking_value'
    }
  ];

  const handleCategoryClick = (categoryKey: string) => {
    const isSelected = selectedCategories.includes(categoryKey);
    
    // 이미 선택된 경우 -> 선택 해제
    if (isSelected) {
      onCategoryToggle(categoryKey);
      return;
    }
    
    // 최대 선택 개수 확인
    if (selectedCategories.length >= maxSelections) {
      alert(`최대 ${maxSelections}개까지만 선택할 수 있습니다.`);
      return;
    }
    
    // 새로 선택
    onCategoryToggle(categoryKey);
  };

  return (
    <div className="px-6 space-y-4">
      {/* 안내 메시지 */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 mb-6">
        <h3 className="text-white font-semibold mb-2">💕 관심있는 조건을 선택해주세요</h3>
        <p className="text-white/80 text-sm">
          최대 {maxSelections}개까지 선택 가능합니다. ({selectedCategories.length}/{maxSelections})
        </p>
      </div>

      {/* 카테고리 그리드 */}
      <div className="grid grid-cols-2 gap-4">
        {categories.map((category) => {
          const isSelected = selectedCategories.includes(category.key);
          const isDisabled = !isSelected && selectedCategories.length >= maxSelections;
          
          return (
            <button
              key={category.key}
              onClick={() => handleCategoryClick(category.key)}
              disabled={isDisabled}
              className={`
                relative p-4 rounded-2xl border transition-all duration-200
                ${isSelected 
                  ? 'bg-pink-500/20 border-pink-400 backdrop-blur-md' 
                  : isDisabled
                  ? 'bg-white/5 border-white/10 backdrop-blur-md opacity-50 cursor-not-allowed'
                  : 'bg-white/10 border-white/20 backdrop-blur-md hover:bg-white/20'
                }
              `}
            >
              {/* 선택 체크 표시 */}
              {isSelected && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
              
              <div className="text-center">
                <div className="text-3xl mb-2">{category.icon}</div>
                <div className={`font-medium ${isSelected ? 'text-white' : 'text-white/80'}`}>
                  {category.label}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 선택된 카테고리 요약 */}
      {selectedCategories.length > 0 && (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 mt-6">
          <h4 className="text-white font-semibold mb-2">선택된 조건</h4>
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((categoryKey) => {
              const category = categories.find(c => c.key === categoryKey);
              return category ? (
                <div key={categoryKey} className="bg-pink-500/20 backdrop-blur-md rounded-full px-3 py-1 border border-pink-400/30">
                  <span className="text-white text-sm">
                    {category.icon} {category.label}
                  </span>
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}; 