// components/TabBar.tsx (기존 코드를 약간 개선)
import React from 'react';

interface TabItem {
  id: string;
  icon: React.ComponentType<any>;
  label: string;
  path: string;
}

interface TabBarProps {
  tabItems: TabItem[];
  activeTab: string;
  setActiveTab: (id: string) => void;
}

const TabBar: React.FC<TabBarProps> = ({ tabItems, activeTab, setActiveTab }) => (
  <nav className="fixed bottom-0 left-0 right-0 bg-white/10 backdrop-blur-md border-t border-white/20 px-4 py-3 z-50">
    <div className="flex justify-around max-w-md mx-auto">
      {tabItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              console.log('TabBar click:', item.id, '-> path:', item.path);
              setActiveTab(item.id);
            }}
            className={`flex flex-col items-center py-2 px-3 rounded-xl transition-all duration-200 min-w-0 ${
              isActive 
                ? 'bg-white/20 text-white scale-105' 
                : 'text-white/60 hover:text-white/80 hover:scale-105'
            }`}
          >
            <Icon className={`w-5 h-5 mb-1 transition-colors duration-200 ${
              isActive ? 'text-white' : ''
            }`} />
            <span className={`text-xs font-medium transition-colors duration-200 truncate max-w-full ${
              isActive ? 'text-white' : ''
            }`}>
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  </nav>
);

export default TabBar;