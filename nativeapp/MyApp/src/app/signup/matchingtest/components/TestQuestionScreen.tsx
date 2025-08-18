// src/app/signup/matchingtest/components/TestQuestionScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';

interface Option {
  id: string;
  text: string;
  desc?: string;
  score: number;
}

interface Question {
  id: string;
  question: string;
  icon: string;
  purpose?: string;
  options: Option[];
}

interface TestQuestionScreenProps {
  question: Question;
  progress: number;
  currentStep: number;
  totalSteps: number;
  onAnswer: (questionId: string, optionId: string) => void;
  onPrevStep: () => void;
  canGoPrev: boolean;
}

export const TestQuestionScreen = ({
  question,
  progress,
  currentStep,
  totalSteps,
  onAnswer,
  onPrevStep,
  canGoPrev
}: TestQuestionScreenProps) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1b4b" />
      <View style={styles.gradient}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={onPrevStep}
            disabled={!canGoPrev}
            style={[styles.backButton, !canGoPrev && styles.backButtonDisabled]}
          >
            <Text style={[styles.backButtonText, !canGoPrev && styles.backButtonTextDisabled]}>
              ← 이전
            </Text>
          </TouchableOpacity>
          
          <Text style={styles.stepText}>
            {currentStep + 1} / {totalSteps}
          </Text>
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBackground}>
              <View 
                style={[styles.progressBar, { width: `${progress}%` }]}
              />
            </View>
          </View>

          {/* Question */}
          <View style={styles.questionContainer}>
            <View style={styles.questionHeader}>
              <Text style={styles.questionIcon}>{question.icon}</Text>
              <Text style={styles.questionText}>
                {question.question}
              </Text>
              {question.purpose && (
                <Text style={styles.purposeText}>
                  측정 목적: {question.purpose}
                </Text>
              )}
            </View>

            {/* Options */}
            <View style={styles.optionsContainer}>
              {question.options.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  onPress={() => onAnswer(question.id, option.id)}
                  style={styles.optionButton}
                  activeOpacity={0.7}
                >
                  <View style={styles.optionContent}>
                    <Text style={styles.optionText}>{option.text}</Text>
                    {option.desc && (
                      <Text style={styles.optionDesc}>
                        {option.desc}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  gradient: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  backButtonTextDisabled: {
    color: 'rgba(255, 255, 255, 0.3)',
  },
  stepText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressBackground: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#EC4899',
    borderRadius: 4,
  },
  questionContainer: {
    flex: 1,
  },
  questionHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  questionIcon: {
    fontSize: 80,
    marginBottom: 24,
  },
  questionText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 16,
  },
  purposeText: {
    fontSize: 14,
    color: '#D1D5DB',
    textAlign: 'center',
  },
  optionsContainer: {
    gap: 16,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  optionContent: {
    alignItems: 'flex-start',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
    marginBottom: 4,
    lineHeight: 22,
  },
  optionDesc: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
  },
}); 