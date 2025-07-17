// src/app/mypage/components/HeartModal.tsx
'use client'
import React from 'react';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  name: string;
  age: number;
  location: string;
  job: string;
  profileImage: string;
  hearts: number;
  interestReceived: number;
  isVerified: boolean;
  registrationProgress: number;
}

interface HeartModalProps {
  show: boolean;
  userInfo: UserProfile | null;
  onClose: () => void;
}

const heartPackages = [
  {
    id: 'small',
    amount: 5,
    price: '₩9,900',
    label: '가장 인기',
    bgColor: 'border-purple-400/30',
    textColor: 'text-purple-400'
  },
  {
    id: 'medium',
    amount: 10,
    price: '₩17,900',
    bgColor: '',
    textColor: 'text-green-400'
  },
  {
    id: 'large',
    amount: 20,
    price: '₩32,900',
    bgColor: '',
    textColor: 'text-yellow-400'
  }
];

export const HeartModal = ({ show, userInfo, onClose }: HeartModalProps) => {
  const router = useRouter();

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-full mx-auto flex items-center justify-center mb-4">
            <Heart className="w-8 h-8 text-white" fill="currentColor" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">하트 구매</h3>
          <p className="text-white/70 text-sm">실제 만남 후 하트 1개가 차감됩니다</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-medium">현재 보유</span>
              <span className="text-pink-400 font-bold">{userInfo?.hearts || 0}개</span>
            </div>
            <p className="text-white/60 text-sm">실제 만남이 성사된 후에만 차감됩니다</p>
          </div>

          <div className="space-y-3">
            {heartPackages.map((pkg) => (
              <div 
                key={pkg.id}
                className={`bg-white/10 rounded-2xl p-4 ${pkg.bgColor}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-medium block">하트 {pkg.amount}개</span>
                    {pkg.label && (
                      <span className="text-white/60 text-sm">{pkg.label}</span>
                    )}
                  </div>
                  <span className={`font-bold ${pkg.textColor}`}>{pkg.price}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => router.push('/payment')}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transform hover:scale-[1.02] transition-all duration-200"
          >
            하트 구매하기
          </button>
          <button
            onClick={onClose}
            className="w-full bg-gray-600/60 text-gray-300 py-3 rounded-2xl font-semibold hover:bg-gray-600/80 transition-all duration-200"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};