import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { createDrawerNavigator, DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icon';
import MainTabs from './MainTabs';
import { Colors, Spacing, Radius, Shadow } from '../theme';
import { useUser } from '../store/UserContext';
import { APP_VERSION } from '../constants';

const Drawer = createDrawerNavigator();

type MenuItem = {
  label: string;
  icon: string;
  iconActive: string;
  tab: string;
};

const MENU_ITEMS: MenuItem[] = [
  { label: 'Mis eventos',  icon: 'list-outline',     iconActive: 'list',     tab: 'Events' },
  { label: 'Calendario',   icon: 'calendar-outline', iconActive: 'calendar', tab: 'Calendar' },
  { label: 'Métodos',      icon: 'timer-outline',    iconActive: 'timer',    tab: 'Methods' },
  { label: 'Perfil',       icon: 'person-outline',   iconActive: 'person',   tab: 'Profile' },
];

function DrawerContent(props: DrawerContentComponentProps) {
  const { user } = useUser();
  const insets = useSafeAreaInsets();
  const initial = user?.userName?.[0]?.toUpperCase() ?? '?';

  const tabState = props.state.routes[0]?.state;
  const activeIndex = tabState?.index ?? 0;
  const activeTab = (tabState?.routeNames?.[activeIndex] as string) ?? 'Events';

  const goTo = (tab: string) => {
    props.navigation.navigate('Tabs', { screen: tab });
    props.navigation.closeDrawer();
  };

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      {/* ── Header ── */}
      <TouchableOpacity
        style={[styles.header, { paddingTop: insets.top + Spacing.lg }]}
        onPress={() => goTo('Profile')}
        activeOpacity={0.85}
        accessibilityLabel="Ir a perfil"
        accessibilityRole="button"
      >
        <View style={styles.avatarRing}>
          {user?.avatarUri ? (
            <Image source={{ uri: user.avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>{user?.userName ?? ''}</Text>
        <Text style={styles.subtitle}>Study Reminder</Text>
      </TouchableOpacity>

      {/* ── Menu ── */}
      <DrawerContentScrollView
        {...props}
        scrollEnabled={false}
        contentContainerStyle={styles.menuContent}
      >
        <Text style={styles.sectionLabel}>MENÚ</Text>

        {MENU_ITEMS.map((item) => {
          const active = activeTab === item.tab;
          return (
            <TouchableOpacity
              key={item.tab}
              style={[styles.item, active && styles.itemActive]}
              onPress={() => goTo(item.tab)}
              activeOpacity={0.7}
            >
              {active && <View style={styles.itemAccent} />}
              <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                <Icon
                  name={active ? item.iconActive : item.icon}
                  size={19}
                  color={active ? Colors.primary : Colors.textSub}
                />
              </View>
              <Text style={[styles.itemLabel, active && styles.itemLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </DrawerContentScrollView>

      {/* ── Footer ── */}
      <View style={styles.footer}>
        <View style={styles.footerDivider} />
        <View style={styles.footerRow}>
          <Icon name="information-circle-outline" size={13} color={Colors.textMuted} />
          <Text style={styles.versionText}>  Versión {APP_VERSION}</Text>
        </View>
      </View>
    </View>
  );
}

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: 300, backgroundColor: Colors.surface },
      }}
    >
      <Drawer.Screen name="Tabs" component={MainTabs} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.surface,
  },

  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.primary,
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    ...Shadow.card,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  avatarText: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '700',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -0.3,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 3,
    fontWeight: '500',
    letterSpacing: 0.2,
  },

  menuContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1.2,
    marginLeft: 4,
    marginBottom: Spacing.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    marginBottom: 4,
    paddingVertical: 11,
    paddingHorizontal: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  itemActive: {
    backgroundColor: Colors.primaryLight,
  },
  itemAccent: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3.5,
    borderRadius: 99,
    backgroundColor: Colors.primary,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconWrapActive: {
    backgroundColor: 'rgba(91,79,233,0.14)',
  },
  itemLabel: {
    fontSize: 14.5,
    fontWeight: '500',
    color: Colors.textSecondary,
    flex: 1,
  },
  itemLabelActive: {
    color: Colors.primary,
    fontWeight: '700',
  },

  footer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  footerDivider: {
    height: 1,
    backgroundColor: Colors.dividerSoft,
    marginBottom: Spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionText: {
    fontSize: 11.5,
    color: Colors.textMuted,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});
