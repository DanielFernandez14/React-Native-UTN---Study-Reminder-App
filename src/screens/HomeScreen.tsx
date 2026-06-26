import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  StyleSheet, RefreshControl, ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useNavigation, DrawerActions } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import Icon from '../components/Icon';
import Fab from '../components/Fab';
import ScreenHeader from '../components/ScreenHeader';
import { getEvents, updateEvent } from '../utils/storage';
import { todayStr } from '../utils/date';
import { StudyEvent, EventCategory, CATEGORY_META } from '../types/event';
import EventCard from '../components/EventCard';
import { Colors, Typography, Spacing, Radius, scale } from '../theme';
import { useUser } from '../store/UserContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type HomeNavParams = {
  AddEvent: { eventId?: string } | undefined;
  EventDetail: { eventId: string };
};
type Filter = 'pending' | 'done';

function formatDateHeader(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Mañana';
  return d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
}

function groupByDate(events: StudyEvent[]): (string | StudyEvent)[] {
  const map: Record<string, StudyEvent[]> = {};
  events.forEach((e) => {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e);
  });
  const result: (string | StudyEvent)[] = [];
  Object.keys(map)
    .sort()
    .forEach((date) => {
      result.push(formatDateHeader(date));
      map[date].sort((a, b) => a.time.localeCompare(b.time)).forEach((e) => result.push(e));
    });
  return result;
}

function buildPendingSections(events: StudyEvent[]): (string | StudyEvent)[] {
  const today = todayStr();
  const overdue  = events.filter((e) => e.date < today).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const upcoming = events.filter((e) => e.date >= today);
  const result: (string | StudyEvent)[] = [];
  if (overdue.length > 0) {
    result.push('Atrasados');
    result.push(...overdue);
  }
  result.push(...groupByDate(upcoming));
  return result;
}

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'pending', label: 'Pendientes' },
  { key: 'done',    label: 'Completados' },
];

const CAT_FILTERS: { key: EventCategory | 'all'; icon: string; color: string }[] = [
  { key: 'all',        icon: 'apps',          color: Colors.primary },
  { key: 'exam',       icon: 'school',        color: CATEGORY_META.exam.color },
  { key: 'assignment', icon: 'clipboard',     color: CATEGORY_META.assignment.color },
  { key: 'class',      icon: 'book',          color: CATEGORY_META.class.color },
  { key: 'reminder',   icon: 'notifications', color: CATEGORY_META.reminder.color },
];

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp<HomeNavParams>>();
  const { user } = useUser();
  const userId = user?.id ?? '';
  const insets = useSafeAreaInsets();
  const fabPaddingBottom = insets.bottom + scale(20) + 56 + scale(16);

  const [events, setEvents]             = useState<StudyEvent[]>([]);
  const [filter, setFilter]             = useState<Filter>('pending');
  const [catFilter, setCatFilter]       = useState<EventCategory | 'all'>('all');
  const [search, setSearch]             = useState('');
  const [refreshing, setRefreshing]     = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const firstLoad = useRef(true);

  const load = useCallback(async () => {
    const data = await getEvents(userId);
    setEvents(data);
    if (firstLoad.current) {
      firstLoad.current = false;
      setInitialLoading(false);
    }
  }, [userId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const handleToggleDone = async (event: StudyEvent) => {
    await updateEvent(userId, { ...event, done: !event.done });
    await load();
  };

  const handlePress = (event: StudyEvent) => {
    navigation.navigate('EventDetail', { eventId: event.id });
  };

  const q = search.trim().toLowerCase();
  const filtered = events.filter((e) => {
    const statusOk = filter === 'pending' ? !e.done : e.done;
    const catOk    = catFilter === 'all' || e.category === catFilter;
    const searchOk = !q || e.title.toLowerCase().includes(q) || e.subject.toLowerCase().includes(q);
    return statusOk && catOk && searchOk;
  });
  const listData = filter === 'pending' ? buildPendingSections(filtered) : groupByDate(filtered);

  let cardIndex = 0;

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
        title={`Hola, ${user?.userName ?? ''}`}
        subtitle="Estos son tus eventos"
      >
        <View style={styles.searchBar}>
          <Icon name="search" size={18} color="rgba(255,255,255,0.85)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por título o materia"
            placeholderTextColor="rgba(255,255,255,0.75)"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityLabel="Limpiar búsqueda" accessibilityRole="button">
              <Icon name="close-circle" size={18} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
          )}
        </View>
      </ScreenHeader>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && styles.filterActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.catRow}>
        {CAT_FILTERS.map((c) => {
          const active = catFilter === c.key;
          const iconName = active ? c.icon : `${c.icon}-outline`;
          const label = c.key === 'all' ? 'Todas las categorías' : `Categoría: ${CATEGORY_META[c.key as EventCategory].label}`;
          return (
            <TouchableOpacity
              key={c.key}
              style={[styles.catBtn, active && { backgroundColor: c.color, borderColor: c.color }]}
              onPress={() => setCatFilter(c.key)}
              activeOpacity={0.7}
              accessibilityLabel={label}
              accessibilityRole="button"
            >
              <Icon name={iconName} size={18} color={active ? Colors.white : c.color} />
            </TouchableOpacity>
          );
        })}
      </View>

      {initialLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item, i) => (typeof item === 'string' ? `h${i}` : item.id)}
          contentContainerStyle={[styles.list, { paddingBottom: fabPaddingBottom }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          renderItem={({ item }) => {
            if (typeof item === 'string') {
              return (
                <Text style={[styles.sectionTitle, item === 'Atrasados' && styles.sectionTitleOverdue]}>
                  {item}
                </Text>
              );
            }
            const idx = cardIndex++;
            return <EventCard event={item} index={idx} onPress={handlePress} onToggleDone={handleToggleDone} />;
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIconWrap}>
                <Icon name={q ? 'search-outline' : 'calendar-clear-outline'} size={40} color={Colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>
                {q ? 'Sin resultados' : filter === 'pending' ? 'Todo al día' : 'Sin completados'}
              </Text>
              <Text style={styles.emptyText}>
                {q
                  ? 'Probá con otra búsqueda.'
                  : filter === 'pending'
                    ? 'No tenés eventos pendientes.\nAgregá uno con el botón +.'
                    : 'Todavía no completaste ningún evento.'}
              </Text>
            </View>
          }
        />
      )}

      <Fab onPress={() => navigation.navigate('AddEvent')} activeOpacity={0.85} accessibilityLabel="Nuevo evento" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: 10,
    marginTop: Spacing.md,
  },
  searchInput:  { flex: 1, color: Colors.white, fontSize: 14, padding: 0 },
  filterRow:    { flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, gap: Spacing.sm },
  filterBtn:    { paddingHorizontal: Spacing.md + 2, paddingVertical: Spacing.sm, borderRadius: Radius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  filterActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText:   { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  filterTextActive: { color: Colors.white },
  catRow:       { flexDirection: 'row', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.sm },
  catBtn:       { width: 40, height: 40, borderRadius: Radius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  loadingWrap:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list:         { paddingHorizontal: Spacing.lg },
  sectionTitle: { ...Typography.tiny, textTransform: 'uppercase', letterSpacing: 1, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  sectionTitleOverdue: { color: Colors.danger },
  empty:        { alignItems: 'center', paddingTop: 80 },
  emptyIconWrap:{ width: 80, height: 80, borderRadius: Radius.full, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  emptyTitle:   { ...Typography.h3, marginBottom: Spacing.xs },
  emptyText:    { ...Typography.body, color: Colors.textTertiary, textAlign: 'center', lineHeight: 22 },
});
