// components/TabBarNavigation.tsx
'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useTabItems } from '@/hooks/useTabItems';
import TabBar from './TabBar';

export default function TabBarNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const tabItems = useTabItems();
  
  // 현재 경로에 맞는 활성 탭 찾기
  const getActiveTab = () => {
    // 정확한 경로 매칭 우선
    const exactMatch = tabItems.find(item => item.path === pathname);
    if (exactMatch) return exactMatch.id;
    
    // 부분 매칭 (예: /profile/edit -> profile)
    const partialMatch = tabItems.find(item => 
      item.path !== '/' && pathname.startsWith(item.path)
    );
    if (partialMatch) return partialMatch.id;
    
    // 탭바에 없는 페이지일 때는 아무 탭도 활성화하지 않음
    return '';
  };

  const activeTab = getActiveTab();

  const handleTabChange = (id: string) => {
    console.log('탭 변경:', id);
    const tab = tabItems.find(item => item.id === id);
    if (tab && tab.path) {
      router.push(tab.path);
    }
  };

  return (
    <TabBar 
      tabItems={tabItems} 
      activeTab={activeTab} 
      setActiveTab={handleTabChange} 
    />
  );
}