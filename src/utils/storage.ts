import AsyncStorage from '@react-native-async-storage/async-storage';
import { StudyEvent } from '../types/event';

function eventsKey(userId: string): string {
  return `sr_events_${userId}`;
}

export async function getEvents(userId: string): Promise<StudyEvent[]> {
  try {
    const raw = await AsyncStorage.getItem(eventsKey(userId));
    type StoredEvent = Omit<StudyEvent, 'reminderOffset' | 'notificationId'> & {
      reminderOffset?: number | null;
      notificationId?: string | null;
    };
    const stored = (raw ? JSON.parse(raw) : []) as StoredEvent[];
    return stored.map((e): StudyEvent => ({
      reminderOffset: null,
      notificationId: null,
      ...e,
    }));
  } catch {
    return [];
  }
}

export async function saveEvents(userId: string, events: StudyEvent[]): Promise<void> {
  try {
    await AsyncStorage.setItem(eventsKey(userId), JSON.stringify(events));
  } catch {
    throw new Error('No se pudo guardar en el almacenamiento.');
  }
}

export async function addEvent(userId: string, event: StudyEvent): Promise<void> {
  const events = await getEvents(userId);
  await saveEvents(userId, [...events, event]);
}

export async function updateEvent(userId: string, updated: StudyEvent): Promise<void> {
  const events = await getEvents(userId);
  const next = events.map((e) => (e.id === updated.id ? updated : e));
  await saveEvents(userId, next);
}

export async function deleteEvent(userId: string, id: string): Promise<void> {
  const events = await getEvents(userId);
  await saveEvents(userId, events.filter((e) => e.id !== id));
}
