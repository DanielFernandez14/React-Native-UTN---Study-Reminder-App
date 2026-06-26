import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import { useUser } from '../store/UserContext';
import { Colors, Typography, Spacing, Radius, Shadow } from '../theme';

export default function OnboardingScreen() {
  const { completeOnboarding } = useUser();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');

  const handleContinue = async () => {
    if (!name.trim()) {
      Alert.alert('Falta tu nombre', 'Ingresá un nombre para continuar.');
      return;
    }
    try {
      await completeOnboarding(name);
    } catch {
      Alert.alert('Error', 'No se pudo guardar tu nombre. Intentá de nuevo.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <View style={styles.iconCircle}>
          <Icon name="calendar" size={40} color={Colors.white} />
        </View>
        <Text style={styles.title}>Bienvenido</Text>
        <Text style={styles.subtitle}>Antes de comenzar, decinos cómo te llamás.</Text>

        <TextInput
          style={styles.input}
          placeholder="Tu nombre"
          placeholderTextColor={Colors.textMuted}
          value={name}
          onChangeText={setName}
          autoFocus
          maxLength={30}
          returnKeyType="done"
          onSubmitEditing={handleContinue}
        />

        <TouchableOpacity style={styles.button} onPress={handleContinue} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Continuar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  inner:     { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.xl },
  iconCircle: {
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    alignSelf: 'center', marginBottom: Spacing.xl,
    ...Shadow.floating,
  },
  title:    { ...Typography.h1, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.xl, lineHeight: 22 },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.md + 2,
    fontSize: 16, color: Colors.text,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  button: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
    ...Shadow.floating,
  },
  buttonText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
