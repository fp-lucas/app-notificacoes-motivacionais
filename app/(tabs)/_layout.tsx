import * as Notifications from 'expo-notifications';
import { Tabs, router } from 'expo-router';
import React, { useContext, useEffect } from 'react';
import { Platform, Text } from 'react-native';
import { ThemeContext } from '../ThemeContext';

export default function TabLayout() {
  const { theme, isThemeLoaded } = useContext(ThemeContext);

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const telaAlvo = response.notification.request.content.data?.screen;
      if (telaAlvo) router.navigate(telaAlvo);
    });
    return () => subscription.remove();
  }, []);

  if (!isThemeLoaded) return null;

  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { 
          backgroundColor: theme.card, 
          borderTopColor: theme.border,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          height: Platform.OS === 'ios' ? 80 : 60
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.subText,
      }}>
      
      <Tabs.Screen name="lembretes" options={{ title: 'Lembretes', tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>📌</Text> }} />
      <Tabs.Screen name="index" options={{ title: 'Foco', tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>🏠</Text> }} />
      <Tabs.Screen name="settings" options={{ title: 'Configurações', tabBarIcon: ({color}) => <Text style={{fontSize: 20, color}}>⚙️</Text> }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}