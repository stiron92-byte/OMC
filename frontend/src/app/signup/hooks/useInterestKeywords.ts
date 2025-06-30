'use client'
import { useState, useEffect } from 'react';

// 키워드 아이템 타입 정의
interface KeywordItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  apiField: string; // API에서 사용할 필드명 (AGE, LOCATION, etc.)
}

export const useInterestKeywords = () => {
  const [keywordOptions, setKeywordOptions] = useState<KeywordItem[]>([]);

  useEffect(() => {
    // 기존 API들을 조합해서 사용할 수 있는 키워드 옵션들
    const availableKeywords: KeywordItem[] = [
      { id: 'age', label: '나이', icon: '👤', color: 'from-blue-500 to-blue-600', apiField: 'AGE' },
      { id: 'height', label: '키', icon: '📏', color: 'from-purple-500 to-purple-600', apiField: 'HEIGHT' },
      { id: 'weight', label: '몸무게', icon: '⚖️', color: 'from-green-500 to-green-600', apiField: 'WEIGHT' },
      { id: 'location', label: '지역', icon: '📍', color: 'from-pink-500 to-pink-600', apiField: 'LOCATION' },
      { id: 'has_children', label: '자녀', icon: '👶', color: 'from-orange-500 to-orange-600', apiField: 'HAS_CHILDREN' },
      { id: 'income', label: '연소득', icon: '💰', color: 'from-yellow-500 to-yellow-600', apiField: 'INCOME' },
      { id: 'maritalStatus', label: '결혼 경험', icon: '💒', color: 'from-red-500 to-red-600', apiField: 'MARITAL_STATUS' },
      { id: 'religion', label: '종교', icon: '🙏', color: 'from-indigo-500 to-indigo-600', apiField: 'RELIGION' },
      { id: 'education', label: '학력', icon: '🎓', color: 'from-teal-500 to-teal-600', apiField: 'EDUCATION' },
      { id: 'job', label: '직업', icon: '💼', color: 'from-cyan-500 to-cyan-600', apiField: 'JOB' },
      { id: 'smoking', label: '흡연', icon: '🚭', color: 'from-gray-500 to-gray-600', apiField: 'SMOKING' },
      { id: 'drinking', label: '음주', icon: '🍷', color: 'from-purple-500 to-purple-600', apiField: 'DRINKING' },
      { id: 'hobby', label: '취미', icon: '🎮', color: 'from-orange-500 to-orange-600', apiField: 'HOBBY' },
    ];

    setKeywordOptions(availableKeywords);
  }, []);

  // 선택된 키워드들을 user_ideal_preferences 형태로 변환하는 함수
  const convertToUserIdealPreferences = (selectedKeywords: string[], formData: Record<string, unknown>) => {
    const preferences: Record<string, string> = {};
    
    selectedKeywords.forEach((keywordId, index) => {
      const keyword = keywordOptions.find(k => k.id === keywordId);
      if (keyword) {
        const priorityNum = index + 1;
        preferences[`priority_${priorityNum}`] = keyword.apiField;
        
        // formData에서 해당 값 가져오기
        let value = '';
        switch (keyword.apiField) {
          case 'AGE':
            // 나이는 범위로 설정 (예: 25-35)
            const age = formData.age as string;
            if (age) {
              // 주민번호 앞 6자리에서 나이 계산 후 범위 설정
              const currentYear = new Date().getFullYear();
              const birthYear = parseInt(age.substring(0, 2));
              const fullBirthYear = birthYear >= 50 ? 1900 + birthYear : 2000 + birthYear;
              const currentAge = currentYear - fullBirthYear;
              const minAge = Math.max(20, currentAge - 5);
              const maxAge = currentAge + 5;
              value = `${minAge}-${maxAge}`;
            }
            break;
          case 'HEIGHT':
            const height = formData.height as string;
            if (height) {
              // 키 범위 설정 (±5cm)
              const heightNum = parseInt(height);
              const minHeight = heightNum - 5;
              const maxHeight = heightNum + 5;
              value = `${minHeight}-${maxHeight}`;
            }
            break;
          case 'WEIGHT':
            const weight = formData.weight as string;
            if (weight) {
              // 몸무게 범위 설정 (±5kg)
              const weightNum = parseInt(weight);
              const minWeight = weightNum - 5;
              const maxWeight = weightNum + 5;
              value = `${minWeight}-${maxWeight}`;
            }
            break;
          case 'LOCATION':
            // 지역 코드 사용
            value = formData.locationDetail as string || formData.location as string || '';
            break;
          default:
            // 다른 필드들은 그대로 사용
            value = formData[keyword.id] as string || '';
            break;
        }
        
        preferences[`priority_${priorityNum}_value`] = value;
      }
    });
    
    return preferences;
  };

  return {
    keywordOptions,
    convertToUserIdealPreferences,
  };
}; 