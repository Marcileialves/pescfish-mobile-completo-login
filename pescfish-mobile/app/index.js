import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { colors } from '../src/components/Screen';

export default function Index() {
  const { token, carregandoAuth } = useAuth();
  if (carregandoAuth) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.primary} /></View>;
  return <Redirect href={token ? '/(tabs)' : '/login'} />;
}
