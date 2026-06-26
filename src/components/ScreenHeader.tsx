import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, Radius, Typography } from '../theme';

type Props = {
  left: React.ReactNode;
  right?: React.ReactNode;
  title?: string;
  subtitle?: string;
  backgroundColor?: string;
  paddingBottom?: number;
  paddingHorizontal?: number;
  children?: React.ReactNode;
};

export default function ScreenHeader({
  left,
  right,
  title,
  subtitle,
  backgroundColor = Colors.primary,
  paddingBottom = Spacing.lg,
  paddingHorizontal = Spacing.lg,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const titleInRow = Boolean(title && right);

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + Spacing.md, backgroundColor, paddingBottom, paddingHorizontal },
      ]}
    >
      <View style={[styles.topRow, !titleInRow && Boolean(title) && styles.topRowSpaced]}>
        {left}
        {titleInRow && <Text style={styles.rowTitle}>{title}</Text>}
        {right}
      </View>
      {!titleInRow && title ? <Text style={styles.stackedTitle}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRowSpaced: {
    marginBottom: Spacing.md,
  },
  rowTitle: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
  stackedTitle: {
    ...Typography.h1,
    color: Colors.white,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
});
