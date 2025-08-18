// src/app/call/end/hooks/usePartnerInfo.ts
import { useState, useEffect } from 'react';

interface PartnerInfo {
  name: string;
  age: number;
  location: string;
  job: string;
  interests: string[];
  avatar: string;
}

export const usePartnerInfo = () => {
  const [partnerInfo, setPartnerInfo] = useState<PartnerInfo | null>(null);

  useEffect(() => {
    // 실제로는 API에서 상대방 정보를 가져올 예정
    // 현재는 더미 데이터 사용
    const dummyPartnerInfo: PartnerInfo = {
      name: '지현',
      age: 28,
      location: '서울 서초구',
      job: '디자이너',
      interests: ['영화감상', '카페투어', '요리'],
      avatar: '👩',
    };

    setPartnerInfo(dummyPartnerInfo);
    console.log('👤 상대방 정보 로드:', dummyPartnerInfo);
  }, []);

  return partnerInfo;
}; 