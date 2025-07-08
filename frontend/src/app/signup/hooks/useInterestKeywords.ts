'use client'
import { useState, useEffect } from 'react';
import { getIdealPriorityTypes } from '../api/masterData';

// API 응답 타입 정의
interface PriorityType {
  priority_code: string;
  display_name: string;
  is_active: boolean;
  sort_order: number;
}

// 키워드 아이템 타입 정의
interface KeywordItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  apiField: string; // API에서 사용할 필드명 (AGE, LOCATION, etc.)
  sortOrder: number;
}

export const useInterestKeywords = () => {
  const [keywordOptions, setKeywordOptions] = useState<KeywordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // priority_code에 따른 아이콘과 색상 매핑
  const getKeywordStyle = (priorityCode: string) => {
    const styleMap: Record<string, { icon: string; color: string; id: string }> = {
      'AGE': { icon: '👤', color: 'from-blue-500 to-blue-600', id: 'age' },
      'height_ranges': { icon: '📏', color: 'from-purple-500 to-purple-600', id: 'height' },
      'weight_ranges': { icon: '⚖️', color: 'from-green-500 to-green-600', id: 'weight' },
      'location_types': { icon: '📍', color: 'from-pink-500 to-pink-600', id: 'location' },
      'children_status_types': { icon: '👶', color: 'from-orange-500 to-orange-600', id: 'has_children' },
      'income_levels': { icon: '💰', color: 'from-yellow-500 to-yellow-600', id: 'income' },
      'marital_status_types': { icon: '💒', color: 'from-red-500 to-red-600', id: 'maritalStatus' },
      'religion_types': { icon: '🙏', color: 'from-indigo-500 to-indigo-600', id: 'religion' },
      'education_levels': { icon: '🎓', color: 'from-teal-500 to-teal-600', id: 'education' },
      'job_categories': { icon: '💼', color: 'from-cyan-500 to-cyan-600', id: 'job' },
      'smoking_types': { icon: '🚭', color: 'from-gray-500 to-gray-600', id: 'smoking' },
      'drinking_types': { icon: '🍷', color: 'from-purple-500 to-purple-600', id: 'drinking' },
    };

    return styleMap[priorityCode] || { 
      icon: '💕', 
      color: 'from-pink-500 to-pink-600', 
      id: priorityCode.toLowerCase() 
    };
  };

  useEffect(() => {
    const fetchKeywordOptions = async () => {
      try {
        setLoading(true);
        const priorityData = await getIdealPriorityTypes() as PriorityType[];
        
        // API 데이터를 KeywordItem 형태로 변환
        const mappedKeywords: KeywordItem[] = priorityData
          .filter(item => item.is_active)
          .sort((a, b) => a.sort_order - b.sort_order)
          .map(item => {
            const style = getKeywordStyle(item.priority_code);
            return {
              id: style.id,
              label: item.display_name,
              icon: style.icon,
              color: style.color,
              apiField: item.priority_code,
              sortOrder: item.sort_order
            };
          });

        setKeywordOptions(mappedKeywords);
        setError(null);
      } catch (err) {
        console.error('키워드 옵션 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 키워드 옵션 사용
        const fallbackKeywords: KeywordItem[] = [
          { id: 'age', label: '나이', icon: '👤', color: 'from-blue-500 to-blue-600', apiField: 'AGE', sortOrder: 1 },
          { id: 'height', label: '키', icon: '📏', color: 'from-purple-500 to-purple-600', apiField: 'height_ranges', sortOrder: 2 },
          { id: 'location', label: '지역', icon: '📍', color: 'from-pink-500 to-pink-600', apiField: 'location_types', sortOrder: 4 },
          { id: 'job', label: '직업', icon: '💼', color: 'from-cyan-500 to-cyan-600', apiField: 'job_categories', sortOrder: 10 },
        ];
        setKeywordOptions(fallbackKeywords);
      } finally {
        setLoading(false);
      }
    };

    fetchKeywordOptions();
  }, []);

  // 선택된 키워드들을 user_ideal_preferences 형태로 변환하는 함수
  const convertToUserIdealPreferences = (selectedKeywords: string[], formData: Record<string, unknown>) => {
    const preferences: Record<string, string> = {};
    
    selectedKeywords.forEach((keywordId, index) => {
      const keyword = keywordOptions.find(k => k.id === keywordId);
      if (keyword) {
        const priorityNum = index + 1;
        preferences[`priority_${priorityNum}`] = keyword.apiField;
        
        // 실제 선택된 값을 user_ideal_preferences에 저장
        // 이 값들은 나중에 이상형 상세 선택 단계에서 설정됨
        const selectedValue = formData[`ideal_${keywordId}_value`] as string;
        preferences[`priority_${priorityNum}_value`] = selectedValue || '';
      }
    });
    
    return preferences;
  };

  return {
    keywordOptions,
    loading,
    error,
    convertToUserIdealPreferences,
  };
}; 