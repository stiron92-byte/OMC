// src/app/call/end/hooks/usePartnerInfo.ts
'use client'

export const usePartnerInfo = () => {
  // 실제로는 URL 파라미터나 상태에서 가져올 데이터
  const partnerInfo = {
    name: '지현',
    age: 28,
    location: '서울 서초구',
    avatar: '/img/senior_woman.png'
  };

  return partnerInfo;
};