import React from 'react';
import { MatchedProfile } from '../store/useMatchingStore';
import ProfileImage from './ProfileImage';
import BasicInfo from './BasicInfo';
import LifestyleInfo from './LifestyleInfo';
import Introduction from './Introduction';
import ActionButtons from './ActionButtons';

interface ProfileDetailProps {
  profile: MatchedProfile;
  onAccept: () => void;
  onReject: () => void;
}

const ProfileDetail: React.FC<ProfileDetailProps> = ({
  profile,
  onAccept,
  onReject
}) => {
  return (
    <>
      {/* Profile Content */}
      <div className="flex-1 p-6 relative z-10 pb-24">
        <ProfileImage 
          image={profile.images[0]}
          name={profile.name}
          compatibility={profile.compatibility}
        />
        
        <BasicInfo profile={profile} />
        <LifestyleInfo profile={profile} />
        <Introduction introduction={profile.introduction} />
      </div>

      {/* Action Buttons */}
      <ActionButtons onAccept={onAccept} onReject={onReject} />
    </>
  );
};

export default ProfileDetail;