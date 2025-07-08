// src/app/signup/hooks/useLocationOptions.ts
'use client'
import { useState, useEffect } from 'react';
import { getLocation, getSubLocation } from '../api/masterData';

// API 응답 타입 정의
interface LocationItem {
  display_name: string;
  is_active: boolean;
  location_code: string;
  sort_order: number;
}

export const useLocationOptions = () => {
  const [locationOptions, setLocationOptions] = useState<Record<string, string[]>>({});
  const [locationCodes, setLocationCodes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 백업용 하드코딩 데이터 (API 실패 시 사용)
  const fallbackLocationOptions = {
    '서울': ['강남구', '강동구', '강북구', '강서구', '관악구', '광진구', '구로구', '금천구', '노원구', '도봉구'],
    '경기': ['수원시', '고양시', '용인시', '성남시', '부천시', '화성시', '안산시', '안양시', '평택시', '시흥시'],
    '인천': ['중구', '동구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서구'],
    '부산': ['중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구'],
    '대구': ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구'],
    '대전': ['동구', '중구', '서구', '유성구', '대덕구'],
    '광주': ['동구', '서구', '남구', '북구', '광산구'],
    '울산': ['중구', '남구', '동구', '북구'],
    '제주': ['제주시', '서귀포시']
  };

  // 하위 지역 데이터를 가져오는 함수
  const fetchSubLocations = async (regionCode: string, displayName: string) => {
    try {
      console.log(`🏘️ ${displayName}(${regionCode})의 하위 지역 데이터 로딩 시작...`);
      
      const subLocations = await getSubLocation(regionCode);
      console.log(`✅ ${displayName} 하위 지역 데이터:`, subLocations);
      
      if (Array.isArray(subLocations)) {
        const subLocationNames = subLocations
          .filter((sub: LocationItem) => sub.is_active) // 활성화된 지역만
          .sort((a: LocationItem, b: LocationItem) => a.sort_order - b.sort_order) // 정렬 순서대로
          .map((sub: LocationItem) => sub.display_name);
        
        // 기존 locationOptions 업데이트
        setLocationOptions(prev => ({
          ...prev,
          [displayName]: subLocationNames
        }));
        
        return subLocationNames;
      }
      
      return [];
    } catch (error) {
      console.error(`❌ ${displayName} 하위 지역 데이터 로딩 실패:`, error);
      return [];
    }
  };

  useEffect(() => {
    const fetchLocationData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        console.log('🌍 지역 옵션 데이터 로딩 시작...');
        
        // API에서 메인 지역 데이터 가져오기
        const mainLocations = await getLocation();
        console.log('mainLocations', mainLocations);
        
        if (Array.isArray(mainLocations)) {
          // 활성화된 지역만 필터링하고 정렬
          const activeLocations = mainLocations
            .filter((location: LocationItem) => location.is_active)
            .sort((a: LocationItem, b: LocationItem) => a.sort_order - b.sort_order);
          
          console.log('✅ 활성화된 지역 데이터:', activeLocations);
          
          // locationOptions와 locationCodes 매핑 생성
          const locationMap: Record<string, string[]> = {};
          const codeMap: Record<string, string> = {};
          
          activeLocations.forEach((location: LocationItem) => {
            const displayName = location.display_name;
            const regionCode = location.location_code;
            
            // 일단 메인 지역만 처리 (하위 지역은 빈 배열로 시작)
            locationMap[displayName] = [];
            codeMap[displayName] = regionCode;
          });
          
          console.log('🗺️ 지역 매핑 완료:', { locationMap, codeMap });
          
          setLocationOptions(locationMap);
          setLocationCodes(codeMap);
          
        } else {
          console.warn('⚠️ API 응답이 배열이 아님:', mainLocations);
          setLocationOptions(fallbackLocationOptions);
        }
        
      } catch (error) {
        console.error('❌ 지역 옵션 데이터 로딩 실패:', error);
        setError(error instanceof Error ? error.message : '지역 데이터를 불러오는데 실패했습니다.');
        
        // API 실패 시 백업 데이터 사용
        console.log('🔄 백업 지역 데이터 사용');
        setLocationOptions(fallbackLocationOptions);
        
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocationData();
  }, []);

  return {
    locationOptions,
    locationCodes,
    isLoading,
    error,
    fetchSubLocations, // 하위 지역 데이터를 가져오는 함수 제공
  };
};