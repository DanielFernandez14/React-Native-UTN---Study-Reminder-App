import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from '../utils/id';

type LocalUser = { id: string; userName: string; avatarUri?: string };

type UserContextType = {
  user: LocalUser | null;
  isLoading: boolean;
  onboarded: boolean;
  tourSeen: boolean;
  completeOnboarding: (userName: string) => Promise<void>;
  completeTour: () => Promise<void>;
  updateUserName: (userName: string) => Promise<void>;
  updateAvatar: (uri: string | null) => Promise<void>;
};

const USER_KEY = 'sr_local_user';
const TOUR_KEY = 'sr_tour_seen';
const UserContext = createContext<UserContextType>({} as UserContextType);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [tourSeen, setTourSeen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(USER_KEY),
      AsyncStorage.getItem(TOUR_KEY),
    ])
      .then(([raw, tourRaw]) => {
        if (raw) {
          try {
            setUser(JSON.parse(raw));
          } catch {
            // corrupt data — treat as not onboarded
          }
        }
        setTourSeen(tourRaw === '1');
      })
      .catch(() => { /* storage unavailable */ })
      .finally(() => setIsLoading(false));
  }, []);

  const completeOnboarding = async (userName: string) => {
    const newUser = { id: generateId(), userName: userName.trim() };
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
      setUser(newUser);
    } catch {
      throw new Error('No se pudo guardar el usuario. Intentá de nuevo.');
    }
  };

  const updateUserName = async (userName: string) => {
    if (!user) return;
    const updated = { ...user, userName: userName.trim() };
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(updated));
      setUser(updated);
    } catch {
      throw new Error('No se pudo actualizar el nombre. Intentá de nuevo.');
    }
  };

  const updateAvatar = async (uri: string | null) => {
    if (!user) return;
    const updated: LocalUser = uri === null
      ? { id: user.id, userName: user.userName }
      : { ...user, avatarUri: uri };
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(updated));
      setUser(updated);
    } catch {
      throw new Error('No se pudo actualizar la foto. Intentá de nuevo.');
    }
  };

  const completeTour = async () => {
    try {
      await AsyncStorage.setItem(TOUR_KEY, '1');
      setTourSeen(true);
    } catch {
      // best-effort — non-critical
    }
  };

  return (
    <UserContext.Provider value={{ user, isLoading, onboarded: !!user, tourSeen, completeOnboarding, completeTour, updateUserName, updateAvatar }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
