"use client";
import { useEffect } from "react";
import { useAuthActions } from "@/store/slices/useAuthStore";

export default function AppInitializer() {
  const { checkAuth, extendSession } = useAuthActions();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    const handleUserActivity = () => {
      extendSession();
    };
    
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
    
    events.forEach((event) => {
      document.addEventListener(event, handleUserActivity, true);
    });
    
    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleUserActivity, true);
      });
    };
  }, [extendSession]);

  return null;
}