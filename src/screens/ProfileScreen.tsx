import React, { useState, useCallback } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, type AlertButton } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../navigation/types';
import Icon from '../components/Icon';
import SectionLabel from '../components/SectionLabel';
import { useUser } from '../store/UserContext';
import { pickFromGallery, takePhoto, deleteAvatarFile } from '../utils/avatar';
import { getEvents } from '../utils/storage';
import { StudyEvent, CATEGORY_META, CATEGORY_OPTIONS, EventCategory } from '../types/event';
import { Colors, Typography, Spacing, Radius, Shadow, withAlpha } from '../theme';
import { APP_VERSION } from '../constants';

export default function ProfileScreen() {
  const { user, updateUserName, updateAvatar } = useUser();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const userId = user?.id ?? '';

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.userName ?? '');
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(0);
  const [counts, setCounts] = useState<Record<EventCategory, number>>({ exam: 0, assignment: 0, class: 0, reminder: 0 });

  useFocusEffect(
    useCallback(() => {
      getEvents(userId).then((events: StudyEvent[]) => {
        setTotal(events.length);
        setDone(events.filter((e) => e.done).length);
        const c = { exam: 0, assignment: 0, class: 0, reminder: 0 } as Record<EventCategory, number>;
        events.forEach((e) => { c[e.category] = (c[e.category] ?? 0) + 1; });
        setCounts(c);
      });
    }, [userId])
  );

  const handleSaveName = async () => {
    if (!nameInput.trim()) { Alert.alert('Nombre vacío', 'Ingresá un nombre válido.'); return; }
    try {
      await updateUserName(nameInput);
      setEditing(false);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar el nombre. Intentá de nuevo.');
    }
  };

  const handlePickGallery = async () => {
    const newUri = await pickFromGallery();
    if (!newUri) return;
    const oldUri = user?.avatarUri;
    try {
      await updateAvatar(newUri);
      if (oldUri) deleteAvatarFile(oldUri);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar la foto. Intentá de nuevo.');
    }
  };

  const handleTakePhoto = async () => {
    const newUri = await takePhoto();
    if (!newUri) return;
    const oldUri = user?.avatarUri;
    try {
      await updateAvatar(newUri);
      if (oldUri) deleteAvatarFile(oldUri);
    } catch {
      Alert.alert('Error', 'No se pudo actualizar la foto. Intentá de nuevo.');
    }
  };

  const handleRemoveAvatar = async () => {
    const oldUri = user?.avatarUri;
    try {
      await updateAvatar(null);
      if (oldUri) deleteAvatarFile(oldUri);
    } catch {
      Alert.alert('Error', 'No se pudo quitar la foto. Intentá de nuevo.');
    }
  };

  const handleAvatarPress = () => {
    const buttons: AlertButton[] = [
      { text: 'Tomar foto',        onPress: handleTakePhoto },
      { text: 'Elegir de galería', onPress: handlePickGallery },
      ...(user?.avatarUri ? [{ text: 'Quitar foto', style: 'destructive' as const, onPress: handleRemoveAvatar }] : []),
      { text: 'Cancelar', style: 'cancel' as const },
    ];
    Alert.alert('Foto de perfil', undefined, buttons);
  };

  const initial = user?.userName?.[0]?.toUpperCase() ?? '?';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={[styles.hero, { paddingTop: insets.top + Spacing.md }]}>
        <TouchableOpacity
          onPress={handleAvatarPress}
          activeOpacity={0.8}
          accessibilityLabel="Cambiar foto de perfil"
          accessibilityRole="button"
        >
          {user?.avatarUri ? (
            <Image source={{ uri: user.avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{user?.userName ?? ''}</Text>
        <Text style={styles.subtitle}>Study Reminder</Text>
      </View>

      <View style={styles.statsRow}>
        {[
          { label: 'Total',       value: total,       color: Colors.primary },
          { label: 'Completados', value: done,         color: Colors.success },
          { label: 'Pendientes',  value: total - done, color: Colors.warning },
        ].map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={[styles.statNum, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <SectionLabel marginTop={Spacing.md} marginHorizontal={Spacing.lg}>Tu nombre</SectionLabel>
      <View style={styles.nameCard}>
        {editing ? (
          <>
            <TextInput
              style={styles.nameInput}
              value={nameInput}
              onChangeText={setNameInput}
              maxLength={30}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSaveName}
            />
            <TouchableOpacity onPress={handleSaveName} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Guardar nombre" accessibilityRole="button">
              <Icon name="checkmark-circle" size={26} color={Colors.success} />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.nameValue}>{user?.userName ?? ''}</Text>
            <TouchableOpacity onPress={() => { setNameInput(user?.userName ?? ''); setEditing(true); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityLabel="Editar nombre" accessibilityRole="button">
              <Icon name="pencil" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </>
        )}
      </View>

      <SectionLabel marginTop={Spacing.md} marginHorizontal={Spacing.lg}>Por categoría</SectionLabel>
      <View style={styles.catGrid}>
        {CATEGORY_OPTIONS.map((cat) => {
          const meta = CATEGORY_META[cat];
          return (
            <View key={cat} style={styles.catCell}>
              <View style={[styles.catIconWrap, { backgroundColor: withAlpha(meta.color, '18') }]}>
                <Icon name={`${meta.icon}-outline`} size={14} color={meta.color} />
              </View>
              <Text style={styles.catLabel} numberOfLines={1}>{meta.label}</Text>
              <Text style={styles.catCount}>{counts[cat]}</Text>
            </View>
          );
        })}
      </View>

      <SectionLabel marginTop={Spacing.md} marginHorizontal={Spacing.lg}>Acerca de</SectionLabel>
      <View style={styles.aboutCard}>
        <TouchableOpacity
          style={styles.aboutRow}
          onPress={() => navigation.navigate('Tour', { isGate: false })}
          activeOpacity={0.7}
          accessibilityLabel="Ver tutorial de nuevo"
          accessibilityRole="button"
        >
          <Text style={styles.aboutLabel}>Ver tutorial de nuevo</Text>
          <Icon name="chevron-forward" size={18} color={Colors.textSecondary} />
        </TouchableOpacity>
        <View style={styles.aboutDivider} />
        <View style={styles.aboutRow}>
          <Text style={styles.aboutLabel}>Versión</Text>
          <Text style={styles.aboutValue}>{APP_VERSION}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content:   { paddingBottom: Spacing.lg },
  hero: {
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingBottom: Spacing.xxl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  avatar: {
    width: 64, height: 64, borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xs, ...Shadow.card,
  },
  avatarImage: {
    width: 64, height: 64, borderRadius: 32,
    marginBottom: Spacing.xs, ...Shadow.card,
  },
  avatarText:{ color: Colors.white, fontSize: 26, fontWeight: '700' },
  name:      { ...Typography.h2, color: Colors.white },
  subtitle:  { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  statsRow:  { flexDirection: 'row', marginHorizontal: Spacing.lg, marginTop: -Spacing.lg, gap: Spacing.sm },
  statCard:  { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.lg, paddingVertical: Spacing.sm, alignItems: 'center', ...Shadow.card },
  statNum:   { ...Typography.h1, fontSize: 26 },
  statLabel: { ...Typography.tiny, marginTop: 4 },
  nameCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, borderRadius: Radius.lg, padding: Spacing.md, ...Shadow.card },
  nameValue: { ...Typography.body, fontWeight: '600', flex: 1 },
  nameInput: { ...Typography.body, fontWeight: '600', flex: 1, padding: 0, marginRight: Spacing.sm },
  catGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginHorizontal: Spacing.lg },
  catCell:     { flexBasis: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, ...Shadow.card },
  catIconWrap: { width: 28, height: 28, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.sm },
  catLabel:  { ...Typography.small, flex: 1, fontWeight: '500', color: Colors.text },
  catCount:  { ...Typography.h3, color: Colors.textSecondary },
  aboutCard:    { backgroundColor: Colors.surface, marginHorizontal: Spacing.lg, borderRadius: Radius.lg, ...Shadow.card, overflow: 'hidden' },
  aboutRow:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md },
  aboutDivider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginHorizontal: Spacing.md },
  aboutLabel:   { ...Typography.body },
  aboutValue:   { ...Typography.body, color: Colors.textSecondary },
});
