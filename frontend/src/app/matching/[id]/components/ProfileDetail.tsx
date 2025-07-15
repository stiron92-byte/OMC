import React from 'react';
import { MatchedProfile } from '../store/useMatchingStore';
import { UserType } from './MatchingSuccess';
import ProfileImage from './ProfileImage';
import BasicInfo from './BasicInfo';
import LifestyleInfo from './LifestyleInfo';
import Introduction from './Introduction';
import ActionButtons from './ActionButtons';

interface ProfileDetailProps {
  profile: MatchedProfile;
  onAccept: () => void;
  onReject: () => void;
  showActions?: boolean;
  userType?: UserType;
}

const ProfileDetail: React.FC<ProfileDetailProps> = ({
  profile,
  onAccept,
  onReject,
  showActions = true,
  userType = 'requester'
}) => {
  return (
    <>
      {/* Profile Content */}
      <div className={`flex-1 p-6 relative z-10 ${showActions ? 'pb-24' : 'pb-6'}`}>
        <ProfileImage 
          image={profile.images[0]}
          name={profile.name}
          compatibility={profile.compatibility}
        />
        
        <BasicInfo profile={profile} />
        <LifestyleInfo profile={profile} userType={userType} />
        <Introduction introduction={profile.introduction} userType={userType} />
      </div>

      {/* Action Buttons - 조건부 렌더링 */}
      {showActions && (
        <ActionButtons onAccept={onAccept} onReject={onReject} />
      )}
    </>
  );
};

export default ProfileDetail;