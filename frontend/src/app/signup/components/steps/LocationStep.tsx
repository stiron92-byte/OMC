// src/app/signup/components/steps/LocationStep.tsx
'use client'
import React from 'react';

interface LocationStepProps {
  formData: {
    location?: string;
    locationDetail?: string;
    [key: string]: unknown;
  };
  locationOptions: Record<string, string[]>;
  locationCodes: Record<string, string>;
  fetchSubLocations: (regionCode: string, displayName: string) => Promise<string[]>;
  isLoading: boolean;
  onInputChange: (field: string, value: string) => void;
  onNextStep: () => void;
  isIdealMode?: boolean;
}

export const LocationStep = ({ 
  formData, 
  locationOptions, 
  locationCodes, 
  fetchSubLocations, 
  isLoading,
  onInputChange, 
  onNextStep,
  isIdealMode = false
}: LocationStepProps) => {
  console.log('locationOptions', locationOptions);
  
  // 이상형 모드일 때 사용할 필드명 결정
  const locationField = isIdealMode ? 'ideal_location_value' : 'location';
  const locationDetailField = isIdealMode ? 'ideal_location_detail' : 'locationDetail';
  
  // 현재 선택된 값 가져오기
  const currentLocation = formData[locationField] as string || '';
  const currentLocationDetail = formData[locationDetailField] as string || '';
  
  // 코드에서 display_name을 찾는 함수
  const getLocationDisplayName = (locationCode: string) => {
    return Object.keys(locationCodes).find(name => locationCodes[name] === locationCode) || locationCode;
  };
  
  // 메인 지역 선택 핸들러
  const handleMainLocationSelect = async (location: string) => {
    const locationCode = locationCodes[location];
    onInputChange(locationField, locationCode); // 코드로 저장
    onInputChange(locationDetailField, ''); // 하위 지역 초기화
    
    // 하위 지역 데이터 로딩
    await fetchSubLocations(locationCode, location);
  };

  // 로딩 중일 때 표시할 컴포넌트
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-white text-lg">지역 정보를 불러오는 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!currentLocation && (
        <div className="space-y-3">
          <p className="text-center text-gray-300 mb-4">
            {isIdealMode ? '선호하는 지역을 선택해주세요' : '시/도를 선택해주세요'}
          </p>
          {Object.keys(locationOptions).map((province) => (
            <button
              key={province}
              onClick={() => handleMainLocationSelect(province)}
              className="w-full p-4 text-left rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 backdrop-blur-md border border-white/20"
            >
              {province}
            </button>
          ))}
        </div>
      )}
      
      {currentLocation && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-300">
              {isIdealMode 
                ? `${getLocationDisplayName(currentLocation)}의 선호 지역은?`
                : `${getLocationDisplayName(currentLocation)}의 어느 지역인가요?`
              }
            </p>
            <button
              onClick={() => {
                onInputChange(locationField, '');
                onInputChange(locationDetailField, '');
              }}
              className="text-sm text-pink-400 hover:text-pink-300"
            >
              시/도 변경
            </button>
          </div>
          
          {/* 하위 지역 로딩 중 */}
          {locationOptions[getLocationDisplayName(currentLocation)]?.length === 0 && (
            <div className="text-center py-4">
              <div className="text-gray-300">하위 지역을 불러오는 중...</div>
            </div>
          )}
          
          {/* 하위 지역 목록 */}
          {locationOptions[getLocationDisplayName(currentLocation)]?.map((district) => (
            <button
              key={district}
              onClick={() => {
                onInputChange(locationDetailField, district);
                setTimeout(() => onNextStep(), 300);
              }}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                currentLocationDetail === district
                  ? 'bg-pink-600 text-white transform scale-[1.02] border-pink-500'
                  : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            >
              {district}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};