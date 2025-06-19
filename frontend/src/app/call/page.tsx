// src/app/call/page.tsx - 88통화 메인
'use client'
import React from 'react';
import Header from '@/components/Header';
import TabBarNavigation from '@/components/TabBarNavigation';
import { CallHeader } from './components/CallHeader';
import { GenderProfiles } from './components/GenderProfiles';
import { FeatureList } from './components/FeatureList';
import { TimeDisplay } from './components/TimeDisplay';
import { EventButton } from './components/EventButton';
import { BackgroundElements } from './components/BackgroundElements';
import { useCallTimer } from './hooks/useCallTimer';
import { useCallNavigation } from './hooks/useCallNavigation';

const CallPage = () => {
  const {
    currentTime,
    isEventTime,
    timeToEvent,
    mounted
  } = useCallTimer();

  const { handleEventClick } = useCallNavigation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <Header />

      <div className="flex-1 flex flex-col justify-center p-6 relative z-10 pb-24">
        {/* Title Section */}
        <CallHeader />

        {/* Gender Photos */}
        <GenderProfiles />

        {/* Features */}
        <FeatureList />

        {/* Time Display & Event Button */}
        <div className="space-y-6 animate-slide-up">
          <TimeDisplay
            mounted={mounted}
            currentTime={currentTime}
            isEventTime={isEventTime}
            timeToEvent={timeToEvent}
          />

          <EventButton
            mounted={mounted}
            isEventTime={isEventTime}
            onEventClick={handleEventClick}
          />
        </div>
      </div>

      <TabBarNavigation />
    </div>
  );
};

export default CallPage;