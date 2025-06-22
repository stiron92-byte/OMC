// src/app/signup/matchingtest/components/TestQuestionScreen.tsx
'use client'
import React from 'react';
import { TestHeader } from './TestHeader';
import { BackgroundElements } from './BackgroundElements';

export const TestQuestionScreen = ({
  question,
  progress,
  currentStep,
  totalSteps,
  onAnswer,
  onPrevStep,
  canGoPrev
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col max-w-md mx-auto relative overflow-hidden">
      <BackgroundElements />

      <TestHeader 
        currentStep={currentStep}
        totalSteps={totalSteps}
        onPrevStep={onPrevStep}
        canGoPrev={canGoPrev}
      />

      <main className="flex-1 px-6 py-6 relative z-10">
        <div className="h-full flex flex-col">
          {/* Progress */}
          <div className="mb-8">
            <div className="w-full bg-white/20 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Question */}
          <div className="flex-1 flex flex-col justify-center">
            <div className="text-center mb-8 animate-fade-in">
              <div className="text-5xl mb-6">{question.icon}</div>
              <h2 className="text-3xl font-bold text-white mb-4 leading-tight whitespace-pre-line">
                {question.question}
              </h2>
              {question.purpose && (
                <p className="text-gray-300 text-sm mb-4">
                  측정 목적: {question.purpose}
                </p>
              )}
            </div>

            <div className="space-y-4 animate-slide-up">
              {question.options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => onAnswer(question.id, option.id)}
                  className="w-full p-5 text-left rounded-2xl transition-all duration-200 backdrop-blur-md border bg-white/10 hover:bg-white/20 text-white border-white/20 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="font-medium mb-1">{option.text}</div>
                  {option.desc && (
                    <div className="text-sm text-gray-300">
                      {option.desc}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};