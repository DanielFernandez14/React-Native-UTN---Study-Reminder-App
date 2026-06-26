export type EventCategory = 'exam' | 'assignment' | 'class' | 'reminder';

export type StudyEvent = {
  id: string;
  title: string;
  subject: string;
  category: EventCategory;
  date: string;
  time: string;
  note: string;
  done: boolean;
  createdAt: number;
  reminderOffset: number | null;
  notificationId: string | null;
};

export const CATEGORY_META: Record<EventCategory, { label: string; color: string; icon: string }> = {
  exam:       { label: 'Examen',       color: '#EF4444', icon: 'school' },
  assignment: { label: 'Entrega / TP', color: '#F59E0B', icon: 'clipboard' },
  class:      { label: 'Clase',        color: '#3B82F6', icon: 'book' },
  reminder:   { label: 'Recordatorio', color: '#8B5CF6', icon: 'notifications' },
};

export const CATEGORY_OPTIONS: EventCategory[] = ['exam', 'assignment', 'class', 'reminder'];
