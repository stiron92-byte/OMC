// components/HydrationBoundary.tsx - 하이드레이션 경계 컴포넌트
"use client";
import { useEffect, useState } from 'react';
import { useHasHydrated } from '@/store/slices/useAuthStore';

interface HydrationBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function HydrationBoundary({ 
  children, 
  fallback = <div>Loading...</div> 
}: HydrationBoundaryProps) {
  const hasHydrated = useHasHydrated();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !hasHydrated) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}