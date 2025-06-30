// src/components/ClientWrapper.tsx
"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// AppInitializer를 동적으로 로드 (SSR 방지)
const AppInitializer = dynamic(
  () => import("@/app/AppInitializer"),
  { ssr: false }
);

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <>{children}</>;
  }

  return (
    <>
      <AppInitializer />
      {children}
    </>
  );
}