'use client'
import React, { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import MatchingSuccess from './MatchingSuccess';
import ProfileDetail from './ProfileDetail';
import BackgroundElements from './BackgroundElements';
import { useMatchingResult } from '../hooks/useMatchingResult';

const MatchingResultContent = () => {
  const router = useRouter();
  const params = useParams();
  const matchId = params.id as string;

  const {
    showProfile,
    matchedProfile,
    handleProfileView,
    handleAccept,
    handleReject
  } = useMatchingResult(router, matchId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (showProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
        <ProfileDetail
          profile={matchedProfile}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />
      <MatchingSuccess onProfileView={handleProfileView} />
    </div>
  );
};

export default MatchingResultContent;