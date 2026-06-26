import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect, NavigationProp } from '@react-navigation/native';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import { getEvents, updateEvent, deleteEvent } from '../utils/storage';
import { cancelEventNotification, formatReminderOffset } from '../utils/notifications';
import { formatDisplayDate } from '../utils/date';
import { StudyEvent, CATEGORY_META } from '../types/event';
import { Colors, Typography, Spacing, Radius, Shadow, withAlpha } from '../theme';
import { useUser } from '../store/UserContext';

type Params = { eventId: string };

export default function EventDetailScreen() {
  const navigation = useNavigation<NavigationProp<{ AddEvent: { eventId?: string } }>>();
  const route = useRoute<RouteProp<{ EventDetail: Params }, 'EventDetail'>>();
  const { user } = useUser();
  const userId = user?.id ?? '';
  const eventId = route.params.eventId;

  const [event, setEvent] = useState<StudyEvent | null>(null);

  const load = useCallback(async () => {
    const all = await getEvents(userId);
    setEvent(all.find((e) => e.id === eventId) ?? null);
  }, [userId, eventId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!event) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: Colors.textSecondary }}>Evento no encontrado.</Text>
      </View>
    );
  }

  const meta = CATEGORY_META[event.category];

  const toggleDone = async () => {
    await updateEvent(userId, { ...event, done: !event.done });
    await load();
  };

  const handleDelete = () => {
    Alert.alert('¿Eliminar evento?', `"${event.title}"`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        if (event.notificationId) await cancelEventNotification(event.notificationId);
        await deleteEvent(userId, event.id);
        navigation.goBack();
      }},
    ]);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        backgroundColor={meta.color}
        paddingBottom={Spacing.xl + Spacing.md}
        left={<TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Volver" accessibilityRole="button"><Icon name="arrow-back" size={26} color={Colors.white} /></TouchableOpacity>}
        right={<TouchableOpacity onPress={() => navigation.navigate('AddEvent', { eventId: event.id })} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Editar evento" accessibilityRole="button"><Icon name="create-outline" size={24} color={Colors.white} /></TouchableOpacity>}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.categoryPill, { backgroundColor: withAlpha(meta.color, '18') }]}>
          <Icon name={`${meta.icon}-outline`} size={14} color={meta.color} />
          <Text style={[styles.categoryText, { color: meta.color }]}>{meta.label}</Text>
        </View>

        <Text style={styles.title}>{event.title}</Text>
        {event.subject ? <Text style={styles.subject}>{event.subject}</Text> : null}

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Icon name="calendar-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{formatDisplayDate(event.date)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Icon name="time-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{event.time} hs</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Icon name="notifications-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.infoText}>{formatReminderOffset(event.reminderOffset)}</Text>
          </View>
        </View>

        {event.note ? (
          <View style={styles.noteCard}>
            <Text style={styles.noteLabel}>Notas</Text>
            <Text style={styles.noteText}>{event.note}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.doneBtn, event.done ? styles.doneBtnActive : { backgroundColor: meta.color }]}
          onPress={toggleDone}
          activeOpacity={0.85}
        >
          <Icon name={event.done ? 'refresh' : 'checkmark-circle'} size={20} color={event.done ? meta.color : Colors.white} />
          <Text style={[styles.doneBtnText, event.done && { color: meta.color }]}>
            {event.done ? 'Marcar como pendiente' : 'Marcar como completado'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.7}>
          <Icon name="trash-outline" size={20} color={Colors.danger} />
          <Text style={styles.deleteText}>Eliminar evento</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, marginTop: -Spacing.lg },
  categoryPill: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 5, borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6, marginTop: Spacing.md, marginBottom: Spacing.md },
  categoryText: { fontSize: 12, fontWeight: '700' },
  title:    { ...Typography.h1, fontSize: 26, marginBottom: 4 },
  subject:  { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.lg },
  infoCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, marginTop: Spacing.md, ...Shadow.card },
  infoRow:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm },
  infoText: { ...Typography.body, fontWeight: '500' },
  divider:  { height: 1, backgroundColor: Colors.dividerSoft },
  noteCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, marginTop: Spacing.md, ...Shadow.card },
  noteLabel:{ ...Typography.tiny, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.xs },
  noteText: { ...Typography.body, lineHeight: 22 },
  doneBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, borderRadius: Radius.lg, paddingVertical: Spacing.md + 2, marginTop: Spacing.xl, ...Shadow.card },
  doneBtnActive: { backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border },
  doneBtnText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, marginTop: Spacing.sm },
  deleteText: { color: Colors.danger, fontSize: 15, fontWeight: '600' },
});
