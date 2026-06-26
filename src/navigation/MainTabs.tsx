import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import HomeStack      from './HomeStack';
import CalendarStack  from './CalendarStack';
import ProfileScreen  from '../screens/ProfileScreen';
import MethodsScreen  from '../screens/MethodsScreen';
import { Colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const bottomPad = insets.bottom > 0 ? insets.bottom : 8;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   Colors.primary,
        tabBarInactiveTintColor: Colors.textTertiary,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.dividerSoft,
          borderTopWidth: 1,
          height: 58 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 8,
          elevation: 0,
        },
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIconStyle: { marginBottom: -2 },
        tabBarIcon: ({ focused, color }) => {
          const icons: Record<string, [string, string]> = {
            Events:   ['list',     'list-outline'],
            Calendar: ['calendar', 'calendar-outline'],
            Methods:  ['timer',    'timer-outline'],
            Profile:  ['person',   'person-outline'],
          };
          const [a, i] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];
          return <Icon name={focused ? a : i} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Events"   component={HomeStack}     options={{ tabBarLabel: 'Eventos' }} />
      <Tab.Screen name="Calendar" component={CalendarStack} options={{ tabBarLabel: 'Calendario' }} />
      <Tab.Screen name="Methods"  component={MethodsScreen} options={{ tabBarLabel: 'Métodos' }} />
      <Tab.Screen name="Profile"  component={ProfileScreen} options={{ tabBarLabel: 'Perfil' }} />
    </Tab.Navigator>
  );
}
