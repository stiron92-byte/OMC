import { useState } from 'react';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { useMatchingStore } from '../store/useMatchingStore';

export const useMatchingResult = (router: AppRouterInstance, matchId: string) => {
  const [showProfile, setShowProfile] = useState(false);
  const { getMatchedProfile } = useMatchingStore();

  // 매칭된 상대방 정보 가져오기 (실제로는 API에서 matchId로 가져올 데이터)
  const matchedProfile = getMatchedProfile(matchId);

  const handleProfileView = () => {
    setShowProfile(true);
  };

  const handleAccept = () => {
    console.log('매칭 수락!');
    // 채팅방으로 이동하거나 다른 액션
    router.push('/chat/' + matchId);
  };

  const handleReject = () => {
    // 매칭 페이지로 돌아가기
    router.push('/matching');
  };

  return {
    showProfile,
    matchedProfile,
    handleProfileView,
    handleAccept,
    handleReject
  };
};