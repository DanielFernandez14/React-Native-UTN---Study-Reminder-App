import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Vibration,
} from 'react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import Icon from '../components/Icon';
import ScreenHeader from '../components/ScreenHeader';
import SectionLabel from '../components/SectionLabel';
import { fireImmediateNotification } from '../utils/notifications';
import { Colors, Typography, Spacing, Radius, Shadow, scale, mscale, withAlpha } from '../theme';

type Phase = 'work' | 'shortBreak' | 'longBreak';
type Status = 'idle' | 'running' | 'paused';

const PHASE_LABELS: Record<Phase, string> = {
  work: 'Trabajo',
  shortBreak: 'Descanso corto',
  longBreak: 'Descanso largo',
};

const PHASE_COLORS: Record<Phase, string> = {
  work: Colors.primary,
  shortBreak: Colors.success,
  longBreak: Colors.warning,
};

const PHASE_NEXT_NOTIFICATION: Record<Phase, { title: string; body: string }> = {
  work:       { title: '¡Tiempo de concentración!', body: 'Empezá tu bloque de trabajo.' },
  shortBreak: { title: '¡Buen trabajo!',            body: 'Tomá un descanso corto.' },
  longBreak:  { title: '¡Excelente sesión!',        body: 'Tomá un descanso largo, te lo ganaste.' },
};

const DEFAULT_DURATIONS: Record<Phase, number> = { work: 25, shortBreak: 5, longBreak: 15 };
const PHASE_MAX: Record<Phase, number> = { work: 120, shortBreak: 60, longBreak: 60 };
const PHASE_MIN = 1;
const PHASE_ORDER: Phase[] = ['work', 'shortBreak', 'longBreak'];
const CIRCLE_SIZE = scale(220);

function formatTime(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function resolveNextPhase(finished: Phase, pomodorosAfter: number): Phase {
  if (finished === 'work') return pomodorosAfter % 4 === 0 ? 'longBreak' : 'shortBreak';
  return 'work';
}

export default function MethodsScreen() {
  const navigation = useNavigation<NavigationProp<Record<string, undefined>>>();

  const [phase, setPhase] = useState<Phase>('work');
  const [status, setStatus] = useState<Status>('idle');
  const [remaining, setRemaining] = useState(DEFAULT_DURATIONS.work * 60 * 1000);
  const [pomodorosCompleted, setPomodorosCompleted] = useState(0);
  const [durations, setDurations] = useState<Record<Phase, number>>(DEFAULT_DURATIONS);
  const [draftValues, setDraftValues] = useState<Record<Phase, string>>({
    work:       String(DEFAULT_DURATIONS.work),
    shortBreak: String(DEFAULT_DURATIONS.shortBreak),
    longBreak:  String(DEFAULT_DURATIONS.longBreak),
  });

  // Refs — read inside interval to avoid stale closures
  const phaseRef = useRef<Phase>('work');
  const statusRef = useRef<Status>('idle');
  const pomodorosRef = useRef(0);
  const durationsRef = useRef<Record<Phase, number>>(DEFAULT_DURATIONS);
  const targetTimeRef = useRef(0);
  const pausedRemainingRef = useRef(DEFAULT_DURATIONS.work * 60 * 1000);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => { pomodorosRef.current = pomodorosCompleted; }, [pomodorosCompleted]);
  useEffect(() => { durationsRef.current = durations; }, [durations]);

  // Timer — recalculates remaining from absolute timestamp each tick
  useEffect(() => {
    if (status !== 'running') return;

    const id = setInterval(() => {
      const left = targetTimeRef.current - Date.now();
      if (left <= 0) {
        const finishedPhase = phaseRef.current;
        const count = pomodorosRef.current;
        const nextCount = finishedPhase === 'work' ? count + 1 : count;
        const nextPhase = resolveNextPhase(finishedPhase, nextCount);

        Vibration.vibrate([0, 400, 200, 400]);
        fireImmediateNotification(
          PHASE_NEXT_NOTIFICATION[nextPhase].title,
          PHASE_NEXT_NOTIFICATION[nextPhase].body,
        );

        const nextMs = durationsRef.current[nextPhase] * 60 * 1000;
        phaseRef.current = nextPhase;
        pomodorosRef.current = nextCount;
        pausedRemainingRef.current = nextMs;

        setPomodorosCompleted(nextCount);
        setPhase(nextPhase);
        setRemaining(nextMs);
        setStatus('idle');
      } else {
        setRemaining(left);
      }
    }, 500);

    return () => clearInterval(id);
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStart = () => {
    targetTimeRef.current = Date.now() + pausedRemainingRef.current;
    setStatus('running');
  };

  const handlePause = () => {
    pausedRemainingRef.current = Math.max(0, targetTimeRef.current - Date.now());
    setStatus('paused');
  };

  const handleReset = () => {
    const ms = durationsRef.current[phaseRef.current] * 60 * 1000;
    pausedRemainingRef.current = ms;
    setStatus('idle');
    setRemaining(ms);
  };

  const handleSkip = () => {
    const count = pomodorosRef.current;
    const currentPhase = phaseRef.current;
    const nextCount = currentPhase === 'work' ? count + 1 : count;
    const nextPhase = resolveNextPhase(currentPhase, nextCount);

    const nextMs = durationsRef.current[nextPhase] * 60 * 1000;
    phaseRef.current = nextPhase;
    pomodorosRef.current = nextCount;
    pausedRemainingRef.current = nextMs;
    setPomodorosCompleted(nextCount);
    setPhase(nextPhase);
    setRemaining(nextMs);
    setStatus('idle');
  };

  const handleSelectPhase = (p: Phase) => {
    if (statusRef.current === 'running') return;
    const ms = durationsRef.current[p] * 60 * 1000;
    phaseRef.current = p;
    pausedRemainingRef.current = ms;
    setPhase(p);
    setStatus('idle');
    setRemaining(ms);
  };

  const handleChangeDuration = (p: Phase, delta: number) => {
    const next = Math.min(PHASE_MAX[p], Math.max(PHASE_MIN, durationsRef.current[p] + delta));
    if (next === durationsRef.current[p]) return;
    const updated = { ...durationsRef.current, [p]: next };
    durationsRef.current = updated;
    setDurations(updated);
    setDraftValues((prev) => ({ ...prev, [p]: String(next) }));
    if (p === phaseRef.current && (statusRef.current === 'idle' || statusRef.current === 'paused')) {
      const ms = next * 60 * 1000;
      pausedRemainingRef.current = ms;
      setRemaining(ms);
    }
  };

  const handleDraftChange = (p: Phase, text: string) => {
    setDraftValues((prev) => ({ ...prev, [p]: text }));
  };

  const handleDraftBlur = (p: Phase) => {
    const trimmed = draftValues[p].trim();
    const parsed = /^\d+$/.test(trimmed) ? Number(trimmed) : NaN;
    if (Number.isFinite(parsed) && parsed >= PHASE_MIN && parsed <= PHASE_MAX[p]) {
      const updated = { ...durationsRef.current, [p]: parsed };
      durationsRef.current = updated;
      setDurations(updated);
      setDraftValues((prev) => ({ ...prev, [p]: String(parsed) }));
      if (p === phaseRef.current && (statusRef.current === 'idle' || statusRef.current === 'paused')) {
        const ms = parsed * 60 * 1000;
        pausedRemainingRef.current = ms;
        setRemaining(ms);
      }
    } else {
      setDraftValues((prev) => ({ ...prev, [p]: String(durationsRef.current[p]) }));
    }
  };

  const color = PHASE_COLORS[phase];
  const isRunning = status === 'running';
  const currentCyclePos = pomodorosCompleted % 4;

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
        title="Métodos"
        subtitle="Técnica Pomodoro"
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Phase selector */}
        <View style={styles.phaseRow}>
          {PHASE_ORDER.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.phaseBtn, phase === p && { backgroundColor: PHASE_COLORS[p], borderColor: PHASE_COLORS[p] }]}
              onPress={() => handleSelectPhase(p)}
              activeOpacity={0.7}
            >
              <Text style={[styles.phaseBtnText, phase === p && styles.phaseBtnTextActive]}>
                {PHASE_LABELS[p]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Timer circle */}
        <View style={styles.circleWrap}>
          <View style={[
            styles.circle,
            {
              width: CIRCLE_SIZE,
              height: CIRCLE_SIZE,
              borderRadius: CIRCLE_SIZE / 2,
              borderColor: color,
              backgroundColor: withAlpha(color, '18'),
            },
          ]}>
            <Text style={[styles.timerText, { color }]}>{formatTime(remaining)}</Text>
            <Text style={[styles.phaseLabel, { color }]}>{PHASE_LABELS[phase].toUpperCase()}</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={handleReset}
            activeOpacity={0.7}
            accessibilityLabel="Reiniciar"
            accessibilityRole="button"
          >
            <Icon name="refresh" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mainBtn, { backgroundColor: color }]}
            onPress={isRunning ? handlePause : handleStart}
            activeOpacity={0.8}
            accessibilityLabel={isRunning ? 'Pausar' : 'Iniciar'}
            accessibilityRole="button"
          >
            <Icon name={isRunning ? 'pause' : 'play'} size={scale(28)} color={Colors.white} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlBtn}
            onPress={handleSkip}
            activeOpacity={0.7}
            accessibilityLabel="Saltar fase"
            accessibilityRole="button"
          >
            <Icon name="skip-forward" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Pomodoro counter */}
        <View style={styles.counterRow}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.pomDot, i < currentCyclePos && styles.pomDotFilled]} />
          ))}
          <Text style={styles.counterText}>
            {pomodorosCompleted} pomodoro{pomodorosCompleted !== 1 ? 's' : ''} completado{pomodorosCompleted !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Duration config */}
        <SectionLabel marginTop={Spacing.xl} marginHorizontal={Spacing.lg}>Duración</SectionLabel>
        <View style={styles.configCard}>
          {PHASE_ORDER.map((p, i) => (
            <React.Fragment key={p}>
              <View style={styles.configRow}>
                <View style={[styles.configDot, { backgroundColor: PHASE_COLORS[p] }]} />
                <Text style={styles.configLabel}>{PHASE_LABELS[p]}</Text>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={[styles.stepBtn, isRunning && styles.stepBtnDisabled]}
                    onPress={() => handleChangeDuration(p, -1)}
                    activeOpacity={0.7}
                    disabled={isRunning}
                    accessibilityLabel={`Reducir ${PHASE_LABELS[p]}`}
                    accessibilityRole="button"
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.stepInput, isRunning && styles.stepInputDisabled]}
                    value={draftValues[p]}
                    onChangeText={(t) => handleDraftChange(p, t)}
                    onBlur={() => handleDraftBlur(p)}
                    onSubmitEditing={() => handleDraftBlur(p)}
                    keyboardType="numeric"
                    maxLength={3}
                    selectTextOnFocus
                    editable={!isRunning}
                    accessibilityLabel={`Duración ${PHASE_LABELS[p]}`}
                    accessibilityRole="spinbutton"
                  />
                  <TouchableOpacity
                    style={[styles.stepBtn, isRunning && styles.stepBtnDisabled]}
                    onPress={() => handleChangeDuration(p, +1)}
                    activeOpacity={0.7}
                    disabled={isRunning}
                    accessibilityLabel={`Aumentar ${PHASE_LABELS[p]}`}
                    accessibilityRole="button"
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.configUnit} numberOfLines={1}>min</Text>
              </View>
              {i < PHASE_ORDER.length - 1 && <View style={styles.configDivider} />}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  scroll:    { paddingBottom: scale(40) },

  phaseRow:          { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginHorizontal: Spacing.lg, marginTop: Spacing.lg },
  phaseBtn:          { borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs + 2, backgroundColor: Colors.surface },
  phaseBtnText:      { fontSize: mscale(13), fontWeight: '500', color: Colors.textSub },
  phaseBtnTextActive:{ color: Colors.white },

  circleWrap: { alignItems: 'center', marginTop: Spacing.xl, marginBottom: Spacing.lg },
  circle:     { borderWidth: 5, alignItems: 'center', justifyContent: 'center' },
  timerText:  { fontSize: mscale(56), fontWeight: '700', letterSpacing: -2 },
  phaseLabel: { fontSize: mscale(11), fontWeight: '700', letterSpacing: 1.5, marginTop: 4, opacity: 0.7 },

  controls:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xl, marginBottom: Spacing.lg },
  controlBtn: { width: scale(48), height: scale(48), borderRadius: Radius.full, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', ...Shadow.card },
  mainBtn:    { width: scale(72), height: scale(72), borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', ...Shadow.floating },

  counterRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginBottom: Spacing.lg },
  pomDot:      { width: scale(10), height: scale(10), borderRadius: Radius.full, backgroundColor: Colors.border },
  pomDotFilled:{ backgroundColor: Colors.primary },
  counterText: { ...Typography.small, marginLeft: Spacing.xs },

  configCard:    { marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md, ...Shadow.card },
  configRow:     { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xs },
  configDot:     { width: 8, height: 8, borderRadius: Radius.full },
  configLabel:   { ...Typography.body, flex: 1 },
  configUnit:    { ...Typography.small, color: Colors.textSecondary, width: scale(30), flexShrink: 0 },
  stepper:       { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flexShrink: 0 },
  stepBtn:       { width: scale(32), height: scale(32), borderRadius: Radius.md, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  stepBtnText:   { fontSize: mscale(18), fontWeight: '600', color: Colors.text, textAlign: 'center' },
  stepValue:     { ...Typography.body, fontWeight: '700', minWidth: scale(28), textAlign: 'center' },
  stepInput:        { ...Typography.body, fontWeight: '700', minWidth: scale(36), textAlign: 'center', color: Colors.text, padding: 0, paddingVertical: 2, borderBottomWidth: 1.5, borderBottomColor: Colors.primaryLight },
  stepInputDisabled:{ borderBottomColor: Colors.border },
  stepBtnDisabled:  { opacity: 0.35 },
  configDivider: { height: 1, backgroundColor: Colors.dividerSoft, marginVertical: Spacing.xs },
});
