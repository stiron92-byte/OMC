'use client'
import { useState, useEffect } from 'react';
import { 
  getHeightRanges, 
  getWeightRanges, 
  getLocation,
  getChildrenStatusTypes,
  getIncomeLevels,
  getMaritalStatusTypes,
  getReligionTypes,
  getEducationLevels,
  getSmokingTypes,
  getDrinkingTypes,
  getJobCategories
} from '../api/masterData';

interface ApiDataItem {
  display_name: string;
  code?: string;
  value?: string;
  is_active?: boolean;
  sort_order?: number;
}

interface IdealStepData {
  [keywordId: string]: {
    loading: boolean;
    error: Error | null;
    options: string[];
  };
}

export const useIdealStepData = (selectedKeywords: string[], priorityCodeMap: Record<string, string>, shouldFetch: boolean = false) => {
  const [data, setData] = useState<IdealStepData>({});

  // priority_code에 따른 API 함수 매핑
  const getApiFunction = (priorityCode: string) => {
    const apiMap: Record<string, () => Promise<unknown>> = {
      'height_ranges': getHeightRanges,
      'weight_ranges': getWeightRanges,
      'location_types': getLocation,
      'children_status_types': getChildrenStatusTypes,
      'income_levels': getIncomeLevels,
      'marital_status_types': getMaritalStatusTypes,
      'religion_types': getReligionTypes,
      'education_levels': getEducationLevels,
      'smoking_types': getSmokingTypes,
      'drinking_types': getDrinkingTypes,
      'job_categories': getJobCategories
    };

    return apiMap[priorityCode];
  };

  // 나이 옵션 생성 (API가 없으므로 하드코딩)
  const getAgeOptions = () => [
    '20-25세',
    '26-30세',
    '31-35세',
    '36-40세',
    '41-45세',
    '46-50세',
    '51-55세',
    '56-60세',
    '60세 이상',
    '나이 상관없음'
  ];

  useEffect(() => {
    const fetchDataForKeywords = async () => {
      const newData: IdealStepData = {};

      for (const keywordId of selectedKeywords) {
        const priorityCode = priorityCodeMap[keywordId];
        
        if (!priorityCode) {
          console.warn(`⚠️ 키워드 ${keywordId}에 대한 priority_code를 찾을 수 없습니다.`);
          continue;
        }

        // 초기 로딩 상태 설정
        newData[keywordId] = {
          loading: true,
          error: null,
          options: []
        };

        try {
          let options: string[] = [];

          if (priorityCode === 'AGE') {
            // 나이는 API가 없으므로 하드코딩된 옵션 사용
            options = getAgeOptions();
          } else {
            // 다른 경우는 API 호출
            const apiFunction = getApiFunction(priorityCode);
            
            if (apiFunction) {
              const apiData = await apiFunction() as ApiDataItem[];
              
              // API 응답을 옵션 배열로 변환
              options = apiData
                .filter(item => item.is_active !== false) // is_active가 false가 아닌 것들만
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)) // sort_order로 정렬
                .map(item => item.display_name);
            } else {
              console.warn(`⚠️ priority_code ${priorityCode}에 대한 API 함수를 찾을 수 없습니다.`);
              options = ['선택 불가'];
            }
          }

          newData[keywordId] = {
            loading: false,
            error: null,
            options
          };

        } catch (error) {
          console.error(`❌ ${priorityCode} API 호출 실패:`, error);
          newData[keywordId] = {
            loading: false,
            error: error as Error,
            options: ['데이터 로딩 실패']
          };
        }
      }

      setData(newData);
    };

    // shouldFetch가 true이고 키워드가 있을 때만 API 호출
    if (shouldFetch && selectedKeywords.length > 0) {
      console.log('🚀 API 호출 시작:', selectedKeywords);
      fetchDataForKeywords();
    } else {
      // shouldFetch가 false면 데이터 초기화
      setData({});
    }
  }, [selectedKeywords, priorityCodeMap, shouldFetch]);

  return data;
}; 