import React, { useState, useCallback, useMemo, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect, useNavigation, DrawerActions } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import Fab from '../components/Fab';
import ScreenHeader from '../components/ScreenHeader';
import { getEvents, updateEvent } from '../utils/storage';
import { todayStr, formatDisplayDate } from '../utils/date';
import { StudyEvent, CATEGORY_META } from '../types/event';
import EventCard from '../components/EventCard';
import { Colors, Typography, Spacing, Radius, Shadow, scale } from '../theme';
import { useUser } from '../store/UserContext';
import '../utils/calendarLocale';

type CalNavParams = {
  EventDetail: { eventId: string };
  AddEvent: { initialDate?: string } | undefined;
};
type Dot = { color: string };
type Mark = { dots: Dot[]; selected?: boolean; selectedColor?: string };

export default function CalendarScreen() {
  const navigation = useNavigation<NavigationProp<CalNavParams>>();
  const { user } = useUser();
  const userId = user?.id ?? '';
  const insets = useSafeAreaInsets();
  const fabPaddingBottom = insets.bottom + scale(20) + 56 + scale(16);

  const [events, setEvents] = useState<StudyEvent[]>([]);
  const [selected, setSelected] = useState(todayStr());
  const [initialLoading, setInitialLoading] = useState(true);
  const firstLoad = useRef(true);

  const [visibleMonth, setVisibleMonth] = useState(() => todayStr().slice(0, 7));

  const monthLabel = useMemo(() => {
    const [year, month] = visibleMonth.split('-');
    const d = new Date(Number(year), Number(month) - 1, 1);
    const str = d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
    return str.charAt(0).toUpperCase() + str.slice(1);
  }, [visibleMonth]);

  const load = useCallback(async () => {
    const data = await getEvents(userId);
    setEvents(data);
    if (firstLoad.current) {
      firstLoad.current = false;
      setInitialLoading(false);
    }
  }, [userId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleToggleDone = async (event: StudyEvent) => {
    await updateEvent(userId, { ...event, done: !event.done });
    await load();
  };

  const markedDates = useMemo(() => {
    const marks: Record<string, Mark> = {};
    events.forEach((e) => {
      if (!marks[e.date]) marks[e.date] = { dots: [] };
      const color = CATEGORY_META[e.category].color;
      if (marks[e.date].dots.length < 4 && !marks[e.date].dots.some((d) => d.color === color)) {
        marks[e.date].dots.push({ color });
      }
    });
    marks[selected] = {
      ...(marks[selected] || { dots: [] }),
      selected: true,
      selectedColor: Colors.primary,
    };
    return marks;
  }, [events, selected]);

  const dayEvents = useMemo(
    () => events
      .filter((e) => e.date === selected)
      .sort((a, b) => a.time.localeCompare(b.time)),
    [events, selected]
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        left={
          <TouchableOpacity
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Abrir menú"
            accessibilityRole="button"
          >
            <Icon name="menu" size={26} color={Colors.white} />
          </TouchableOpacity>
        }
        title="Calendario"
        subtitle={monthLabel}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: fabPaddingBottom }]}
      >
        <Calendar
          current={selected}
          onDayPress={(day: DateData) => setSelected(day.dateString)}
          onMonthChange={(month: DateData) => setVisibleMonth(`${month.year}-${String(month.month).padStart(2, '0')}`)}
          markedDates={markedDates}
          markingType="multi-dot"
          firstDay={1}
          enableSwipeMonths
          style={styles.calendar}
          theme={{
            backgroundColor: Colors.surface,
            calendarBackground: Colors.surface,
            textSectionTitleColor: Colors.textTertiary,
            selectedDayBackgroundColor: Colors.primary,
            selectedDayTextColor: Colors.white,
            todayTextColor: Colors.primary,
            dayTextColor: Colors.text,
            textDisabledColor: Colors.textMuted,
            arrowColor: Colors.primary,
            monthTextColor: Colors.text,
            textMonthFontWeight: '700',
            textDayFontWeight: '500',
            textDayHeaderFontWeight: '600',
          }}
        />

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>{formatDisplayDate(selected)}</Text>
          <Text style={styles.listCount}>{dayEvents.length} evento{dayEvents.length !== 1 ? 's' : ''}</Text>
        </View>

        {initialLoading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
        ) : dayEvents.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIconWrap}>
              <Icon name="calendar-outline" size={40} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Sin eventos</Text>
            <Text style={styles.emptyText}>No hay eventos para este día.{'\n'}Agregá uno con el botón +.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {dayEvents.map((item, index) => (
              <EventCard
                key={item.id}
                event={item}
                index={index}
                onPress={(e) => navigation.navigate('EventDetail', { eventId: e.id })}
                onToggleDone={handleToggleDone}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <Fab onPress={() => navigation.navigate('AddEvent', { initialDate: selected })} accessibilityLabel="Agregar evento" />
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.bg },
  scrollContent: {},
  calendar: {
    borderRadius: Radius.lg,
    paddingBottom: Spacing.sm,
    marginTop: Spacing.sm,
    ...Shadow.card,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  listTitle:    { ...Typography.h3 },
  listCount:    { ...Typography.small, color: Colors.textTertiary },
  list:         { paddingHorizontal: Spacing.lg },
  loader:       { marginTop: Spacing.xxl },
  empty:        { alignItems: 'center', paddingTop: 40 },
  emptyIconWrap:{ width: 80, height: 80, borderRadius: Radius.full, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  emptyTitle:   { ...Typography.h3, marginBottom: Spacing.xs },
  emptyText:    { ...Typography.body, color: Colors.textTertiary, textAlign: 'center', lineHeight: 22 },
});
