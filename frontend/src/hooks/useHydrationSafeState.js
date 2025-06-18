// hooks/useHydrationSafeState.js - 하이드레이션 안전 상태 훅
"use client";
import { useEffect, useState } from 'react';

export function useHydrationSafeState(serverState, clientState) {
  const [state, setState] = useState(serverState);

  useEffect(() => {
    setState(clientState);
  }, [clientState]);

  return state;
}