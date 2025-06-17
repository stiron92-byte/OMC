import React, { useState, useEffect } from 'react';
import { Menu, X, User, Settings, MessageCircle, Shield, LogOut } from 'lucide-react';

// 아이콘 any 타입 래퍼
const MenuIcon: any = Menu;
const XIcon: any = X;
const UserIcon: any = User;
const SettingsIcon: any = Settings;
const MessageCircleIcon: any = MessageCircle;
const ShieldIcon: any = Shield;
const LogOutIcon: any = LogOut;

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // 메뉴가 열려있을 때 body 스크롤 방지
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const menuItems = [
    { icon: UserIcon, label: '마이 프로필', href: '/profile' },
    { icon: MessageCircleIcon, label: '채팅', href: '/chat' },
    { icon: SettingsIcon, label: '설정', href: '/settings' },
    { icon: ShieldIcon, label: '개인정보 보호', href: '/privacy' },
    { icon: LogOutIcon, label: '로그인', href: '/login', isLogout: true }
  ];

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      {/* Header */}
      <header className="flex justify-between items-center p-6 relative z-10">
        <div />
        <button onClick={toggleMenu} className="p-2">
          <MenuIcon className="w-6 h-6 text-white/80 hover:text-white transition-colors" />
        </button>
      </header>

      {/* 오버레이 */}
      <div 
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
          isMenuOpen ? 'opacity-60' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMenu}
      />

      {/* 사이드 메뉴 */}
      <div className={`fixed top-0 right-0 h-full w-80 shadow-2xl transform transition-transform duration-300 ease-out z-50 bg-gradient-to-br from-slate-800 via-gray-800 to-gray-900 ${
        isMenuOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        {/* 메뉴 헤더 */}
        <div className="p-6 border-b border-gray-600/30 bg-gradient-to-r from-slate-800/80 to-gray-800/80 relative backdrop-blur-sm">
          {/* X 버튼 */}
          <button
            onClick={closeMenu}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-all duration-200"
          >
            <XIcon className="w-5 h-5 text-gray-300 hover:text-white" />
          </button>
          <div className="flex items-center space-x-3 pr-10">
            <div className="w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">안녕하세요!</h2>
              <p className="text-sm text-gray-300">멋진 하루 보내세요 💕</p>
            </div>
          </div>
        </div>

        {/* 메뉴 아이템들 */}
        <nav className="p-4">
          <ul className="space-y-3">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const isLogout = item.isLogout;
              return (
                <li key={index}>
                  <button
                    onClick={() => {
                      // 여기에 실제 네비게이션 로직 추가
                      console.log(`Navigate to ${item.href}`);
                      closeMenu();
                    }}
                    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl shadow-sm border transition-all duration-200 text-left
                      active:scale-95 focus:outline-none
                      ${isLogout
                        ? 'bg-gray-800/60 border-red-900/30 text-red-400 hover:bg-gradient-to-r hover:from-red-900/30 hover:to-red-800/30 hover:text-red-300 backdrop-blur-sm'
                        : 'bg-gradient-to-r from-slate-700/60 to-gray-700/60 border-indigo-800/30 text-indigo-300 hover:from-indigo-800/40 hover:to-purple-800/40 hover:text-indigo-200 backdrop-blur-sm'}
                    `}
                  >
                    <span className={`flex items-center justify-center rounded-xl w-10 h-10 shadow-sm
                      ${isLogout
                        ? 'bg-gradient-to-r from-red-600/80 to-red-700/80 text-red-200'
                        : 'bg-gradient-to-r from-indigo-600/80 to-purple-600/80 text-white'}
                    `}>
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="font-semibold text-base tracking-tight flex-1">
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* 메뉴 푸터 */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-600/30 bg-gray-900/60 backdrop-blur-sm">
          <p className="text-xs text-gray-400 text-center">
            LoveApp v1.0 <br />
            © 2024 All rights reserved
          </p>
        </div>
      </div>
    </>
  );
};

export default Header;