import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useUser } from '../store/UserContext';
import OnboardingScreen from '../screens/OnboardingScreen';
import TourScreen from '../screens/TourScreen';
import DrawerNavigator from './DrawerNavigator';
import { Colors } from '../theme';
import type { RootStackParamList } from './types';

const RootStack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { onboarded, tourSeen, isLoading } = useUser();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!onboarded
        ? <OnboardingScreen />
        : <RootStack.Navigator
            initialRouteName={tourSeen ? 'Drawer' : 'Tour'}
            screenOptions={{ headerShown: false }}
          >
            <RootStack.Screen name="Drawer" component={DrawerNavigator} />
            <RootStack.Screen
              name="Tour"
              component={TourScreen}
              initialParams={{ isGate: true }}
            />
          </RootStack.Navigator>
      }
    </NavigationContainer>
  );
}
