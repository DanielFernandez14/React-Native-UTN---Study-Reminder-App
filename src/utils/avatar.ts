import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Alert } from 'react-native';

async function persistAvatar(cacheUri: string): Promise<string | null> {
  try {
    const dest = `${FileSystem.documentDirectory}avatar_${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: cacheUri, to: dest });
    return dest;
  } catch {
    Alert.alert('Error', 'No se pudo guardar la foto. Intentá de nuevo.');
    return null;
  }
}

export async function pickFromGallery(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Permiso denegado',
      'Para elegir una foto necesitás permitir el acceso a la galería en Configuración.',
    );
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });
  if (result.canceled) return null;
  return persistAvatar(result.assets[0].uri);
}

export async function takePhoto(): Promise<string | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Permiso denegado',
      'Para tomar una foto necesitás permitir el acceso a la cámara en Configuración.',
    );
    return null;
  }
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
  });
  if (result.canceled) return null;
  return persistAvatar(result.assets[0].uri);
}

export async function deleteAvatarFile(uri: string): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // best-effort — don't surface to user
  }
}
