import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import Icon from './Icon';
import { StudyEvent, CATEGORY_META } from '../types/event';
import { formatDisplayDate } from '../utils/date';
import { Colors, Typography, Spacing, Radius, Shadow, withAlpha } from '../theme';

type Props = {
  event: StudyEvent;
  index?: number;
  onPress: (event: StudyEvent) => void;
  onToggleDone: (event: StudyEvent) => void;
};

export default function EventCard({ event, index = 0, onPress, onToggleDone }: Props) {
  const meta = CATEGORY_META[event.category];

  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 50, 300)).springify().damping(16)}>
      <TouchableOpacity
        style={[styles.card, event.done && styles.cardDone]}
        onPress={() => onPress(event)}
        activeOpacity={0.7}
      >
        <TouchableOpacity
          style={[styles.check, event.done && { backgroundColor: meta.color, borderColor: meta.color }]}
          onPress={() => onToggleDone(event)}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          accessibilityLabel={event.done ? 'Marcar como pendiente' : 'Marcar como completado'}
          accessibilityRole="button"
        >
          {event.done && (
            <Animated.View entering={FadeIn.duration(150)}>
              <Icon name="checkmark" size={15} color={Colors.white} />
            </Animated.View>
          )}
        </TouchableOpacity>

        <View style={styles.body}>
          <View style={styles.row}>
            <View style={[styles.badge, { backgroundColor: withAlpha(meta.color, '18') }]}>
              <Icon name={`${meta.icon}-outline`} size={12} color={meta.color} />
              <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
            </View>
            <Text style={styles.meta}>{formatDisplayDate(event.date)} · {event.time}</Text>
          </View>
          <Text style={[styles.title, event.done && styles.titleDone]} numberOfLines={1}>
            {event.title}
          </Text>
          {event.subject ? <Text style={styles.subject} numberOfLines={1}>{event.subject}</Text> : null}
        </View>

        <View style={[styles.accent, { backgroundColor: meta.color }]} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md + 2,
    marginBottom: Spacing.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadow.card,
  },
  cardDone:  { opacity: 0.6 },
  check: {
    width: 26, height: 26, borderRadius: Radius.full,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.md,
  },
  body:      { flex: 1 },
  row:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  badge:     { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.full, paddingHorizontal: 9, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  meta:      { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },
  title:     { ...Typography.h3, fontSize: 15 },
  titleDone: { textDecorationLine: 'line-through', color: Colors.textTertiary },
  subject:   { fontSize: 13, color: Colors.textSecondary, marginTop: 3 },
  accent: {
    width: 4,
    position: 'absolute',
    left: 0, top: 0, bottom: 0,
    borderTopLeftRadius: Radius.lg,
    borderBottomLeftRadius: Radius.lg,
  },
});
