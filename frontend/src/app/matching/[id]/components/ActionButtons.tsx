import React from 'react';
import { Heart, X } from 'lucide-react';

interface ActionButtonsProps {
  onAccept: () => void;
  onReject: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({ onAccept, onReject }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-md border-t border-white/20 p-4 z-50">
      <div className="max-w-md mx-auto flex space-x-4">
        <button
          onClick={onReject}
          className="flex-1 bg-gray-700/80 hover:bg-gray-600/80 text-white py-4 rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 backdrop-blur-sm border border-gray-600/50"
        >
          <X className="w-5 h-5" />
          <span>거절</span>
        </button>
        <button
          onClick={onAccept}
          className="flex-1 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white py-4 rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg"
        >
          <Heart className="w-5 h-5" fill="currentColor" />
          <span>수락</span>
        </button>
      </div>
    </div>
  );
};

export default ActionButtons;