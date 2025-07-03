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
}

export const LocationStep = ({ 
  formData, 
  locationOptions, 
  locationCodes, 
  fetchSubLocations, 
  isLoading,
  onInputChange, 
  onNextStep 
}: LocationStepProps) => {
  
  // 코드에서 display_name을 찾는 함수
  const getLocationDisplayName = (locationCode: string) => {
    return Object.keys(locationCodes).find(name => locationCodes[name] === locationCode) || locationCode;
  };
  
  // 메인 지역 선택 핸들러
  const handleMainLocationSelect = async (location: string) => {
    const locationCode = locationCodes[location];
    onInputChange('location', locationCode); // 코드로 저장
    onInputChange('locationDetail', ''); // 하위 지역 초기화
    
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
      {!formData.location && (
        <div className="space-y-3">
          <p className="text-center text-gray-300 mb-4">시/도를 선택해주세요</p>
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
      
      {formData.location && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-300">{getLocationDisplayName(formData.location)}의 어느 지역인가요?</p>
            <button
              onClick={() => {
                onInputChange('location', '');
                onInputChange('locationDetail', '');
              }}
              className="text-sm text-pink-400 hover:text-pink-300"
            >
              시/도 변경
            </button>
          </div>
          
          {/* 하위 지역 로딩 중 */}
          {locationOptions[getLocationDisplayName(formData.location)]?.length === 0 && (
            <div className="text-center py-4">
              <div className="text-gray-300">하위 지역을 불러오는 중...</div>
            </div>
          )}
          
          {/* 하위 지역 목록 */}
          {locationOptions[getLocationDisplayName(formData.location)]?.map((district) => (
            <button
              key={district}
              onClick={() => {
                onInputChange('locationDetail', district);
                setTimeout(() => onNextStep(), 300);
              }}
              className={`w-full p-4 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border ${
                formData.locationDetail === district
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