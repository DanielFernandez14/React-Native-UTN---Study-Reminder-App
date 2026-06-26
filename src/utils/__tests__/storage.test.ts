import AsyncStorage from '@react-native-async-storage/async-storage';
import { addEvent, getEvents, deleteEvent, updateEvent } from '../storage';
import { StudyEvent } from '../../types/event';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

const USER_ID = 'user-test-1';

const mock: StudyEvent = {
  id: 'ev-001', title: 'Parcial Cálculo I', subject: 'Cálculo I',
  category: 'exam', date: '2025-11-15', time: '14:00',
  note: '', done: false, createdAt: 1000,
  reminderOffset: null, notificationId: null,
};

describe('storage', () => {
  beforeEach(async () => { await AsyncStorage.clear(); });

  it('agrega y recupera un evento', async () => {
    await addEvent(USER_ID, mock);
    const events = await getEvents(USER_ID);
    expect(events).toHaveLength(1);
    expect(events[0].id).toBe('ev-001');
  });

  it('actualiza un evento', async () => {
    await addEvent(USER_ID, mock);
    await updateEvent(USER_ID, { ...mock, title: 'Actualizado' });
    expect((await getEvents(USER_ID))[0].title).toBe('Actualizado');
  });

  it('elimina un evento', async () => {
    await addEvent(USER_ID, mock);
    await deleteEvent(USER_ID, 'ev-001');
    expect(await getEvents(USER_ID)).toHaveLength(0);
  });

  it('aísla eventos entre usuarios distintos', async () => {
    await addEvent(USER_ID, mock);
    const otherUserEvents = await getEvents('otro-usuario');
    expect(otherUserEvents).toHaveLength(0);
  });
});
