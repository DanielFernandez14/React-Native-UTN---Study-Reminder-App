import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { Colors, Radius, Shadow, scale } from '../theme';

type Props = {
  onPress: () => void;
  icon?: string;
  iconSize?: number;
  activeOpacity?: number;
  accessibilityLabel?: string;
};

export default function Fab({ onPress, icon = 'add', iconSize = 26, activeOpacity, accessibilityLabel = 'Nuevo evento' }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <TouchableOpacity
      style={[styles.fab, { bottom: insets.bottom + scale(20) }]}
      onPress={onPress}
      activeOpacity={activeOpacity}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      <Icon name={icon} size={iconSize} color={Colors.white} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.floating,
  },
});
