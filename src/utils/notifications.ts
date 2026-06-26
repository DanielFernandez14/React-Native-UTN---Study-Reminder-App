import * as Notifications from 'expo-notifications';
import { Platform, Alert } from 'react-native';
import { StudyEvent, CATEGORY_META } from '../types/event';

export const REMINDER_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Sin recordatorio', value: null },
  { label: '10 min antes',     value: 10 },
  { label: '1 hora antes',     value: 60 },
  { label: '1 día antes',      value: 1440 },
];

export async function configureNotifications(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'StudyReminder',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#5B4FE9',
    });
  }
}

export async function scheduleEventNotification(event: StudyEvent): Promise<string | null> {
  if (event.reminderOffset === null || event.reminderOffset <= 0) return null;

  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      Alert.alert(
        'Permisos denegados',
        'Activá las notificaciones en Configuración para recibir recordatorios.',
      );
      return null;
    }

    const [year, month, day] = event.date.split('-').map(Number);
    const [hours, minutes] = event.time.split(':').map(Number);
    const eventDate = new Date(year, month - 1, day, hours, minutes, 0, 0);
    const triggerDate = new Date(eventDate.getTime() - event.reminderOffset * 60 * 1000);

    if (triggerDate <= new Date()) return null;

    const meta = CATEGORY_META[event.category];
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: event.title,
        body: `${event.subject} · ${meta.label}`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: 'default',
      },
    });

    return id;
  } catch {
    return null;
  }
}

export function formatReminderOffset(offset: number | null): string {
  if (offset === null || offset <= 0) return 'Sin recordatorio';
  if (offset % 1440 === 0) {
    const d = offset / 1440;
    return `${d} día${d !== 1 ? 's' : ''} antes`;
  }
  if (offset % 60 === 0) {
    const h = offset / 60;
    return `${h} hora${h !== 1 ? 's' : ''} antes`;
  }
  return `${offset} min antes`;
}

export async function cancelEventNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // ignore — notification may have already fired or been cancelled
  }
}

export async function fireImmediateNotification(title: string, body: string): Promise<void> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        repeats: false,
        channelId: 'default',
      },
    });
  } catch {
    // silent — pomodoro notification is best-effort
  }
}
