import React from 'react';
import { Sparkles } from 'lucide-react';

interface ProfileImageProps {
  image: string;
  name: string;
  compatibility: number;
}

const ProfileImage: React.FC<ProfileImageProps> = ({
  image,
  name,
  compatibility
}) => {
  return (
    <div className="relative mb-6">
      <img
        src={image}
        alt={name}
        className="w-full h-80 object-cover rounded-3xl shadow-xl"
      />
      {/* Compatibility Badge */}
      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 flex items-center space-x-1 border border-white/20">
        <Sparkles className="w-4 h-4 text-yellow-400" />
        <span className="text-sm font-bold text-white">{compatibility}% 일치</span>
      </div>
    </div>
  );
};

export default ProfileImage;