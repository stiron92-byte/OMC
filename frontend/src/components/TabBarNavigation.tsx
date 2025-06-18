import { useRouter, usePathname } from 'next/navigation';
import TabBar from './TabBar';

interface TabItem {
  id: string;
  icon: React.ComponentType<any>;
  label: string;
  path: string;
}

interface TabBarNavigationProps {
  tabItems: TabItem[];
}

export default function TabBarNavigation({ tabItems }: TabBarNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const activeTab = tabItems.find(item => item.path === pathname)?.id || tabItems[0].id;
  const handleTabChange = (id: string) => {
    const tab = tabItems.find(item => item.id === id);
    if (tab && tab.path) router.push(tab.path);
  };
  return <TabBar tabItems={tabItems} activeTab={activeTab} setActiveTab={handleTabChange} />;
} 