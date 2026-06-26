import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useNavigation, useRoute, type RouteProp, type NavigationProp } from '@react-navigation/native';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import SectionLabel from '../components/SectionLabel';
import { getEvents, addEvent, updateEvent } from '../utils/storage';
import { generateId } from '../utils/id';
import {
  todayStr, formatDisplayDate, isRealDate,
  parseIsoToDate, dateToIso, parseTimeStr, isoTimeFromDate,
} from '../utils/date';
import { StudyEvent, EventCategory, CATEGORY_META, CATEGORY_OPTIONS } from '../types/event';
import { REMINDER_OPTIONS, scheduleEventNotification, cancelEventNotification } from '../utils/notifications';
import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';
import { useUser } from '../store/UserContext';

type RouteParams = { eventId?: string; initialDate?: string };
type ReminderUnit = 'min' | 'horas' | 'días';

const PRESET_OFFSETS = new Set<number | null>([null, 10, 60, 1440]);
const UNIT_MULTIPLIERS: Record<ReminderUnit, number> = { min: 1, horas: 60, días: 1440 };
const MAX_REMINDER_MINUTES = 10080; // 7 days

const isValidTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

function decomposeMinutes(min: number): { amount: string; unit: ReminderUnit } {
  if (min % 1440 === 0) return { amount: String(min / 1440), unit: 'días' };
  if (min % 60 === 0)   return { amount: String(min / 60),   unit: 'horas' };
  return { amount: String(min), unit: 'min' };
}

function toMinutes(amount: string, unit: ReminderUnit): number | null {
  const trimmed = amount.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n <= 0) return null;
  const result = n * UNIT_MULTIPLIERS[unit];
  if (result > MAX_REMINDER_MINUTES) return null;
  return result;
}

export default function AddEventScreen() {
  const navigation = useNavigation<NavigationProp<{ AddEvent: RouteParams }>>();
  const route      = useRoute<RouteProp<{ AddEvent: RouteParams }, 'AddEvent'>>();
  const { user }   = useUser();
  const userId     = user?.id ?? '';
  const eventId     = route.params?.eventId;
  const initialDate = route.params?.initialDate;
  const isEdit      = Boolean(eventId);

  const [title,          setTitle]          = useState('');
  const [subject,        setSubject]        = useState('');
  const [category,       setCategory]       = useState<EventCategory>('reminder');
  const [dateStr,        setDateStr]        = useState((!isEdit && initialDate) ? initialDate : todayStr());
  const [time,           setTime]           = useState('09:00');
  const [note,           setNote]           = useState('');
  const [reminderOffset, setReminderOffset] = useState<number | null>(null);
  const [loading,        setLoading]        = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [customActive, setCustomActive] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [customUnit,   setCustomUnit]   = useState<ReminderUnit>('min');

  // Prevents the live-sync effect from overwriting reminderOffset on initial edit load
  const customLoadedRef = useRef(false);

  useEffect(() => {
    if (!eventId) return;
    customLoadedRef.current = false;
    getEvents(userId).then((all) => {
      const found = all.find((e) => e.id === eventId);
      if (found) {
        setTitle(found.title);
        setSubject(found.subject);
        setCategory(found.category);
        setDateStr(found.date);
        setTime(found.time);
        setNote(found.note);
        setReminderOffset(found.reminderOffset);
        if (found.reminderOffset !== null && !PRESET_OFFSETS.has(found.reminderOffset)) {
          const { amount, unit } = decomposeMinutes(found.reminderOffset);
          setCustomAmount(amount);
          setCustomUnit(unit);
          setCustomActive(true);
          customLoadedRef.current = true;
        }
      }
    });
  }, [eventId, userId]);

  // Keeps reminderOffset in sync with custom fields while customActive.
  // Skips on initial edit load (ref guard) and skips invalid input (keeps last valid value).
  useEffect(() => {
    if (!customActive) return;
    if (customLoadedRef.current) {
      customLoadedRef.current = false;
      return;
    }
    const computed = toMinutes(customAmount, customUnit);
    if (computed !== null) {
      setReminderOffset(computed);
    }
  }, [customActive, customAmount, customUnit]);

  const onDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (event.type !== 'set' || !selected) return;
    setDateStr(dateToIso(selected));
  };

  const onTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (event.type !== 'set' || !selected) return;
    setTime(isoTimeFromDate(selected));
  };

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert('Título requerido', 'Ingresá un título.'); return; }
    if (!isRealDate(dateStr)) { Alert.alert('Fecha inválida', 'Revisá la fecha.'); return; }
    if (!isValidTime(time)) { Alert.alert('Hora inválida', 'Hora en formato inválido.'); return; }
    if (customActive && toMinutes(customAmount, customUnit) === null) {
      Alert.alert('Recordatorio inválido', 'Ingresá un número entero entre 1 y 10080 (7 días).');
      return;
    }

    setLoading(true);
    try {
      if (isEdit && eventId) {
        const all = await getEvents(userId);
        const orig = all.find((e) => e.id === eventId);
        if (orig) {
          if (orig.notificationId) await cancelEventNotification(orig.notificationId);
          const updated: StudyEvent = { ...orig, title: title.trim(), subject: subject.trim(), category, date: dateStr, time, note: note.trim(), reminderOffset };
          const notificationId = await scheduleEventNotification(updated);
          await updateEvent(userId, { ...updated, notificationId });
        }
      } else {
        const draft: StudyEvent = { id: generateId(), title: title.trim(), subject: subject.trim(), category, date: dateStr, time, note: note.trim(), done: false, createdAt: Date.now(), reminderOffset, notificationId: null };
        const notificationId = await scheduleEventNotification(draft);
        await addEvent(userId, { ...draft, notificationId });
      }
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'No se pudo guardar el evento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader
        left={<TouchableOpacity onPress={() => navigation.goBack()} accessibilityLabel="Cerrar" accessibilityRole="button"><Icon name="close" size={26} color={Colors.white} /></TouchableOpacity>}
        title={isEdit ? 'Editar evento' : 'Nuevo evento'}
        right={loading ? <ActivityIndicator color={Colors.white} /> : <TouchableOpacity onPress={handleSave}><Text style={styles.saveBtn}>Guardar</Text></TouchableOpacity>}
        paddingBottom={Spacing.md}
        paddingHorizontal={Spacing.md}
      />

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <SectionLabel>Detalle</SectionLabel>
        <View style={styles.card}>
          <TextInput style={styles.input} placeholder="Título (ej: Parcial Análisis II)" placeholderTextColor={Colors.textMuted} value={title} onChangeText={setTitle} maxLength={80} />
          <View style={styles.cardDivider} />
          <TextInput style={styles.input} placeholder="Materia (ej: Programación III)" placeholderTextColor={Colors.textMuted} value={subject} onChangeText={setSubject} maxLength={60} />
        </View>

        <SectionLabel>Categoría</SectionLabel>
        <View style={styles.categoryRow}>
          {CATEGORY_OPTIONS.map((cat) => {
            const meta = CATEGORY_META[cat];
            const active = category === cat;
            const iconName = active ? meta.icon : `${meta.icon}-outline`;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryBtn, active && { backgroundColor: meta.color, borderColor: meta.color }]}
                onPress={() => setCategory(cat)}
                activeOpacity={0.7}
              >
                <Icon name={iconName} size={15} color={active ? Colors.white : meta.color} />
                <Text style={[styles.categoryText, active && { color: Colors.white }]}>{meta.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <SectionLabel>Cuándo</SectionLabel>
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.pickerRow}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
            accessibilityLabel="Seleccionar fecha"
            accessibilityRole="button"
          >
            <Text style={styles.pickerLabel}>Fecha</Text>
            <View style={styles.pickerRight}>
              <Text style={styles.pickerValue}>{formatDisplayDate(dateStr)}</Text>
              <Icon name="chevron-forward" size={16} color={Colors.textSecondary} />
            </View>
          </TouchableOpacity>
          <View style={styles.cardDivider} />
          <TouchableOpacity
            style={styles.pickerRow}
            onPress={() => setShowTimePicker(true)}
            activeOpacity={0.7}
            accessibilityLabel="Seleccionar hora"
            accessibilityRole="button"
          >
            <Text style={styles.pickerLabel}>Hora</Text>
            <View style={styles.pickerRight}>
              <Text style={styles.pickerValue}>{time}</Text>
              <Icon name="chevron-forward" size={16} color={Colors.textSecondary} />
            </View>
          </TouchableOpacity>
        </View>

        <SectionLabel>Notas</SectionLabel>
        <View style={styles.card}>
          <TextInput style={[styles.input, styles.textarea]} placeholder="Temas a estudiar, aula, docente..." placeholderTextColor={Colors.textMuted} value={note} onChangeText={setNote} multiline maxLength={300} />
        </View>

        <SectionLabel>Recordatorio</SectionLabel>
        <View style={styles.reminderRow}>
          {REMINDER_OPTIONS.map((opt) => {
            const active = !customActive && reminderOffset === opt.value;
            return (
              <TouchableOpacity
                key={String(opt.value)}
                style={[styles.reminderBtn, active && styles.reminderBtnActive]}
                onPress={() => { setCustomActive(false); setReminderOffset(opt.value); }}
                activeOpacity={0.7}
              >
                <Text style={[styles.reminderText, active && styles.reminderTextActive]}>{opt.label}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[styles.reminderBtn, customActive && styles.reminderBtnActive]}
            onPress={() => setCustomActive(true)}
            activeOpacity={0.7}
          >
            <Text style={[styles.reminderText, customActive && styles.reminderTextActive]}>Personalizado</Text>
          </TouchableOpacity>
        </View>

        {customActive && (
          <View style={styles.customCard}>
            <TextInput
              style={styles.customInput}
              value={customAmount}
              onChangeText={setCustomAmount}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={Colors.textMuted}
              maxLength={5}
            />
            <View style={styles.unitRow}>
              {(['min', 'horas', 'días'] as ReminderUnit[]).map((u) => (
                <TouchableOpacity
                  key={u}
                  style={[styles.unitBtn, customUnit === u && styles.unitBtnActive]}
                  onPress={() => setCustomUnit(u)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.unitText, customUnit === u && styles.unitTextActive]}>{u}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={parseIsoToDate(dateStr)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onDateChange}
        />
      )}
      {showTimePicker && (
        <DateTimePicker
          value={parseTimeStr(time)}
          mode="time"
          is24Hour
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onTimeChange}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.bg },
  saveBtn:     { color: Colors.white, fontSize: 16, fontWeight: '700' },
  form:        { paddingHorizontal: Spacing.lg, paddingBottom: 80 },
  card:        { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, ...Shadow.card },
  cardDivider: { height: 1, backgroundColor: Colors.dividerSoft, marginVertical: Spacing.sm },
  input:       { fontSize: 15, color: Colors.text, paddingVertical: 6 },
  textarea:    { height: 80, textAlignVertical: 'top' },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  categoryBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, backgroundColor: Colors.surface },
  categoryText:{ fontSize: 13, fontWeight: '500', color: Colors.textSub },
  pickerRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.xs },
  pickerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  pickerLabel: { ...Typography.body, color: Colors.text },
  pickerValue: { fontSize: 15, color: Colors.primary, fontWeight: '500' },
  reminderRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  reminderBtn:      { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, backgroundColor: Colors.surface },
  reminderBtnActive:{ borderColor: Colors.primary, backgroundColor: Colors.primary },
  reminderText:     { fontSize: 13, fontWeight: '500', color: Colors.textSub },
  reminderTextActive:{ color: Colors.white },
  customCard:     { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm, backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, ...Shadow.card },
  customInput:    { fontSize: 22, fontWeight: '700', color: Colors.primary, minWidth: 50, textAlign: 'center' },
  unitRow:        { flexDirection: 'row', gap: Spacing.xs, flex: 1 },
  unitBtn:        { flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md, paddingVertical: Spacing.xs + 2, alignItems: 'center', backgroundColor: Colors.bg },
  unitBtnActive:  { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  unitText:       { fontSize: 13, fontWeight: '500', color: Colors.textSub },
  unitTextActive: { color: Colors.primary, fontWeight: '700' },
});
