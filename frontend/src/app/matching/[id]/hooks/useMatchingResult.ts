import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { useMatchingStore } from '../store/useMatchingStore';

export const useMatchingResult = (router: AppRouterInstance, matchId: string) => {
  const { getMatchedProfile } = useMatchingStore();

  // 매칭된 상대방 정보 가져오기 (실제로는 API에서 matchId로 가져올 데이터)
  const matchedProfile = getMatchedProfile(matchId);

  const handleAccept = () => {
    console.log('매칭 수락!');
    // 매칭 상세 페이지로 이동
    router.push('/matching/' + matchId);
  };

  const handleReject = () => {
    console.log('매칭 거절!');
    // 매칭 페이지로 돌아가기
    router.push('/matching');
  };

  return {
    matchedProfile,
    handleAccept,
    handleReject
  };
};