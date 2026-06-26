import React from 'react';
import {
  Check, CheckCircle2, GraduationCap, Clipboard, BookOpen, Bell,
  LayoutGrid, List, Calendar, CalendarX2, User, Menu, Search, X,
  XCircle, Plus, ArrowLeft, Pencil, Clock, RotateCcw, Trash2, Info,
  Circle, Timer, Play, Pause, SkipForward, ChevronRight,
  type LucideIcon,
} from 'lucide-react-native';

const MAP: Record<string, LucideIcon> = {
  'checkmark': Check,
  'checkmark-circle': CheckCircle2,
  'school': GraduationCap,
  'clipboard': Clipboard,
  'book': BookOpen,
  'notifications': Bell,
  'apps': LayoutGrid,
  'list': List,
  'calendar': Calendar,
  'calendar-clear': CalendarX2,
  'person': User,
  'menu': Menu,
  'search': Search,
  'close': X,
  'close-circle': XCircle,
  'add': Plus,
  'arrow-back': ArrowLeft,
  'create': Pencil,
  'pencil': Pencil,
  'time': Clock,
  'timer': Timer,
  'refresh': RotateCcw,
  'trash': Trash2,
  'information-circle': Info,
  'ellipse': Circle,
  'play': Play,
  'pause': Pause,
  'skip-forward': SkipForward,
  'chevron-forward': ChevronRight,
};

export type IconName = keyof typeof MAP;

type Props = {
  name: string;
  size?: number;
  color?: string;
};

export default function Icon({ name, size = 24, color = '#000' }: Props) {
  const key = name.replace(/-outline$/, '');
  const Cmp = MAP[key];
  if (!Cmp) {
    if (__DEV__) console.warn(`[Icon] nombre no mapeado: "${name}"`);
    return null;
  }
  return <Cmp size={size} color={color} />;
}
