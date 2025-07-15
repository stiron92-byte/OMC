// src/app/mypage/hooks/useUserProfile.ts
'use client'


export const useUserProfile = () => {

  // 실제로는 API에서 가져오거나 전역 상태에서 가져올 데이터
  const userInfo = {
    name: '지민',
    age: 28,
    location: '서울 강남구',
    job: 'UX 디자이너',
    profileImage: '/img/profile.jpg',
    hearts: 3, // 현재 보유 하트 (유료 구매)
    interestReceived: 12, // 받은 관심표시
    isVerified: true, // 인증 완료 여부
    registrationProgress: 100 // 회원가입 완료율
  };

  return userInfo;
};