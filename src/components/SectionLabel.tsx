import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Typography, Spacing } from '../theme';

type Props = {
  children: string;
  marginTop?: number;
  marginHorizontal?: number;
};

export default function SectionLabel({ children, marginTop = Spacing.lg, marginHorizontal = 0 }: Props) {
  return (
    <Text style={[styles.label, { marginTop, marginHorizontal }]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    ...Typography.tiny,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
});
