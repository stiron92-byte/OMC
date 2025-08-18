import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FAQ } from '../types';

interface FAQItemProps {
  faq: FAQ;
}

export const FAQItem: React.FC<FAQItemProps> = ({ faq }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.header} onPress={toggleExpanded}>
        <View style={styles.questionContainer}>
          <Text style={styles.questionIcon}>Q</Text>
          <Text style={styles.questionText}>{faq.title}</Text>
        </View>
        <Text style={[styles.expandIcon, isExpanded && styles.expandIconOpen]}>
          {isExpanded ? '−' : '+'}
        </Text>
      </TouchableOpacity>
      
      {isExpanded && (
        <View style={styles.answerContainer}>
          <Text style={styles.answerIcon}>A</Text>
          <Text style={styles.answerText}>{faq.content}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  questionContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  questionIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#a5b4fc',
    marginRight: 12,
    marginTop: 2,
  },
  questionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    lineHeight: 22,
  },
  expandIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#a5b4fc',
    marginLeft: 12,
  },
  expandIconOpen: {
    color: '#ffffff',
  },
  answerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  answerIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fbbf24',
    marginRight: 12,
    marginTop: 2,
  },
  answerText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 20,
  },
}); 