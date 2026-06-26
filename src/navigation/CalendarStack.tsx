import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import CalendarScreen    from '../screens/CalendarScreen';
import EventDetailScreen from '../screens/EventDetailScreen';
import AddEventScreen    from '../screens/AddEventScreen';

const Stack = createStackNavigator();

export default function CalendarStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CalendarScreen" component={CalendarScreen} />
      <Stack.Screen name="EventDetail"    component={EventDetailScreen} />
      <Stack.Screen
        name="AddEvent"
        component={AddEventScreen}
        options={{ ...TransitionPresets.ModalSlideFromBottomIOS }}
      />
    </Stack.Navigator>
  );
}
