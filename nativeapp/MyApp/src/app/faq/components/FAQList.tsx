import React from 'react';
import { View, StyleSheet } from 'react-native';
import { FAQItem } from './FAQItem';
import { FAQ } from '../types';

interface FAQListProps {
  faqs: FAQ[];
}

export const FAQList: React.FC<FAQListProps> = ({ faqs }) => {
  return (
    <View style={styles.container}>
      {faqs.map((faq) => (
        <FAQItem key={faq.faq_id} faq={faq} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
}); 