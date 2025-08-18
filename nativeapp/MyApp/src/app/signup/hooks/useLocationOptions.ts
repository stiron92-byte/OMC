// src/app/signup/hooks/useLocationOptions.ts - 거주지 옵션 관리 (2단계)
import { useState, useEffect } from 'react';
import { getLocation, getSubLocation } from '../services/signupApi';

interface LocationOption {
  display: string;
  value: string;
  code: string;
  location_id?: string;
}

interface LocationData {
  locationOptions: Record<string, LocationOption[]>;
  primaryLocations: LocationOption[];
  isLoading: boolean;
  error: Error | null;
  getSubLocations: (parentId: string) => Promise<LocationOption[]>;
}

// API 응답 데이터 타입 정의
interface PrimaryLocationResponse {
  location_id: string;
  location_code: string;
  display_name: string;
  sort_order: number;
  is_active: boolean;
}

interface SubLocationResponse {
  location_id: string;
  location_code: string;
  display_name: string;
  parent_location_id: string;
  sort_order: number;
  is_active: boolean;
}

export const useLocationOptions = (): LocationData => {
  const [locationOptions, setLocationOptions] = useState<Record<string, LocationOption[]>>({});
  const [primaryLocations, setPrimaryLocations] = useState<LocationOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // 하위 지역 로드 함수
  const getSubLocations = async (parentId: string): Promise<LocationOption[]> => {
    try {
      console.log(`🌍 하위 지역 로딩 시작... (parent_id: ${parentId})`);
      
      const subLocationData = await getSubLocation(parentId);
      
      console.log(`🌍 하위 지역 API 응답 (${parentId}):`, subLocationData);

      // 하위 지역 데이터 변환
      const transformedSubLocations: LocationOption[] = (subLocationData as SubLocationResponse[])
        .filter((item: SubLocationResponse) => item.is_active)
        .sort((a: SubLocationResponse, b: SubLocationResponse) => a.sort_order - b.sort_order)
        .map((item: SubLocationResponse) => ({
          display: item.display_name,
          value: item.location_code,
          code: item.location_code,
          location_id: item.location_id
        }));

      console.log(`🌍 변환된 하위 지역 옵션 (${parentId}):`, transformedSubLocations);

      // 캐시에 저장
      setLocationOptions(prev => ({
        ...prev,
        [parentId]: transformedSubLocations
      }));

      return transformedSubLocations;
      
    } catch (err) {
      console.error(`하위 지역 정보 로딩 실패 (${parentId}):`, err);
      throw err;
    }
  };

  useEffect(() => {
    const loadPrimaryLocations = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('🌍 1차 지역 정보 로딩 시작...');

        const primaryLocationData = await getLocation();
        
        console.log('🌍 1차 지역 API 응답:', primaryLocationData);

        // 1차 지역 데이터 변환
        const transformedPrimaryLocations: LocationOption[] = (primaryLocationData as PrimaryLocationResponse[])
          .filter((item: PrimaryLocationResponse) => item.is_active)
          .sort((a: PrimaryLocationResponse, b: PrimaryLocationResponse) => a.sort_order - b.sort_order)
          .map((item: PrimaryLocationResponse) => ({
            display: item.display_name,
            value: item.location_code,
            code: item.location_code,
            location_id: item.location_id
          }));

        setPrimaryLocations(transformedPrimaryLocations);
        
        console.log('🌍 변환된 1차 지역 옵션:', transformedPrimaryLocations);

      } catch (err) {
        console.error('1차 지역 정보 로딩 실패:', err);
        setError(err as Error);
        
        // 에러 발생 시 기본 옵션 제공
        setPrimaryLocations([
          { display: '서울특별시', value: 'L01', code: 'L01', location_id: '1' },
          { display: '부산광역시', value: 'L02', code: 'L02', location_id: '2' },
          { display: '대구광역시', value: 'L03', code: 'L03', location_id: '3' },
          { display: '인천광역시', value: 'L04', code: 'L04', location_id: '4' },
          { display: '광주광역시', value: 'L05', code: 'L05', location_id: '5' },
          { display: '대전광역시', value: 'L06', code: 'L06', location_id: '6' },
          { display: '울산광역시', value: 'L07', code: 'L07', location_id: '7' },
          { display: '세종특별자치시', value: 'L08', code: 'L08', location_id: '8' },
          { display: '경기도', value: 'L09', code: 'L09', location_id: '9' }
        ]);
        
        // 기본 하위 지역도 설정
        setLocationOptions({
          '1': [{ display: '강남구', value: 'L01_01', code: 'L01_01' }],
          '2': [{ display: '해운대구', value: 'L02_01', code: 'L02_01' }],
          '9': [{ display: '수원시', value: 'L09_01', code: 'L09_01' }]
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadPrimaryLocations();
  }, []);

  return {
    locationOptions,
    primaryLocations,
    isLoading,
    error,
    getSubLocations
  };
}; 