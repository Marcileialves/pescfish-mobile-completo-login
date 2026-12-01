import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../src/components/Screen';
import { useAuth } from '../../src/context/AuthContext';

export default function TabLayout() {
  const { token, carregandoAuth } = useAuth();
  if (carregandoAuth) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!token) return <Redirect href="/login" />;
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: '#829194',
      tabBarStyle: { height: 64, paddingTop: 7, paddingBottom: 7 },
      tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Suporte', tabBarIcon: ({ color, size }) => <Ionicons name="headset-outline" color={color} size={size} /> }} />
      <Tabs.Screen name="marcas" options={{ title: 'Marcas', tabBarIcon: ({ color, size }) => <Ionicons name="pricetag-outline" color={color} size={size} /> }} />
    </Tabs>
  );
}
