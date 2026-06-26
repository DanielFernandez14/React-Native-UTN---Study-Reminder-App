import React, { useRef, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Dimensions, type NativeSyntheticEvent, type NativeScrollEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { StackScreenProps } from '@react-navigation/stack';
import Icon from '../components/Icon';
import { useUser } from '../store/UserContext';
import { Colors, Typography, Spacing, Radius, Shadow, scale, mscale, withAlpha } from '../theme';
import type { RootStackParamList } from '../navigation/types';

type Props = StackScreenProps<RootStackParamList, 'Tour'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type Slide = {
  icon: string;
  color: string;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    icon: 'list',
    color: Colors.primary,
    title: 'Eventos',
    description: 'Organizá tus exámenes, entregas y clases en un solo lugar.',
  },
  {
    icon: 'calendar',
    color: Colors.success,
    title: 'Calendario',
    description: 'Visualizá todo tu mes y agregá eventos por día.',
  },
  {
    icon: 'notifications',
    color: Colors.warning,
    title: 'Recordatorios',
    description: 'Recibí una notificación antes de cada evento importante.',
  },
  {
    icon: 'timer',
    color: Colors.primary,
    title: 'Métodos',
    description: 'Estudiá con la técnica Pomodoro y mantené el foco.',
  },
];

export default function TourScreen({ navigation, route }: Props) {
  const { completeTour } = useUser();
  const insets = useSafeAreaInsets();
  const flatRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const isGate = route.params?.isGate ?? true;
  const isLast = index === SLIDES.length - 1;

  const handleFinish = async () => {
    if (isGate) {
      await completeTour();
      navigation.replace('Drawer');
    } else {
      navigation.goBack();
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const handleNext = () => {
    if (isLast) {
      handleFinish();
      return;
    }
    const nextIndex = index + 1;
    flatRef.current?.scrollToOffset({ offset: nextIndex * SCREEN_WIDTH, animated: true });
    setIndex(nextIndex);
  };

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setIndex(newIndex);
  };

  const renderSlide = ({ item }: { item: Slide }) => (
    <View style={styles.slide}>
      <View style={[styles.iconCircle, { backgroundColor: item.color }]}>
        <Icon name={item.icon} size={scale(44)} color={Colors.white} />
      </View>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        ref={flatRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
        style={styles.list}
        getItemLayout={(_, i) => ({ length: SCREEN_WIDTH, offset: SCREEN_WIDTH * i, index: i })}
      />

      <View style={[styles.bottom, { paddingBottom: insets.bottom + Spacing.md }]}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            onPress={handleSkip}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="Saltar tutorial"
            accessibilityRole="button"
          >
            <Text style={styles.skipText}>Saltar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.85}
            accessibilityLabel={isLast ? 'Empezar' : 'Siguiente'}
            accessibilityRole="button"
          >
            <Text style={styles.nextText}>{isLast ? 'Empezar' : 'Siguiente'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  list:      { flex: 1 },

  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  iconCircle: {
    width: scale(100),
    height: scale(100),
    borderRadius: scale(50),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    ...Shadow.floating,
  },
  title: {
    ...Typography.h1,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: mscale(22),
    maxWidth: scale(280),
  },

  bottom: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    backgroundColor: Colors.bg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  dot: {
    width: scale(8),
    height: scale(8),
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: scale(22),
    backgroundColor: Colors.primary,
  },

  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skipText: {
    ...Typography.body,
    color: Colors.textSub,
    fontWeight: '500',
  },
  nextButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.xl,
    ...Shadow.floating,
  },
  nextText: {
    color: Colors.white,
    fontSize: mscale(15),
    fontWeight: '700',
  },
});
