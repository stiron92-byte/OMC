// src/app/call/end/components/ActionButtons.tsx
'use client'
import React from 'react';
import { Phone, MessageCircle, Users } from 'lucide-react';

interface ActionButtonsProps {
  onRecall: () => void;
  onToggleReview: () => void;
  onOneOnOneMatch: () => void;
}

const buttons = [
  {
    id: 'recall',
    icon: Phone,
    text: '재통화 신청',
    bgColor: 'from-green-500 to-emerald-500',
    action: 'onRecall'
  },
  {
    id: 'review',
    icon: MessageCircle,
    text: '후기 남기기',
    bgColor: 'from-purple-500 to-pink-500',
    action: 'onToggleReview'
  },
  {
    id: 'match',
    icon: Users,
    text: '1:1 매칭 신청',
    bgColor: 'from-indigo-500 to-purple-500',
    action: 'onOneOnOneMatch'
  }
];

export const ActionButtons = ({ onRecall, onToggleReview, onOneOnOneMatch }: ActionButtonsProps) => {
  const handlers = {
    onRecall,
    onToggleReview,
    onOneOnOneMatch
  };

  return (
    <div className="space-y-4 mb-8 animate-slide-up">
      {buttons.map((button) => (
        <button
          key={button.id}
          onClick={handlers[button.action]}
          className={`w-full bg-gradient-to-r ${button.bgColor} text-white py-4 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200`}
        >
          <button.icon className="w-5 h-5" />
          <span>{button.text}</span>
        </button>
      ))}
    </div>
  );
};