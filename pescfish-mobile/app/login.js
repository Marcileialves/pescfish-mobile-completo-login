import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import Screen, { colors, styles } from '../src/components/Screen';
import { mensagemErro } from '../src/services/api';

export default function LoginScreen() {
  const { entrar } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function fazerLogin() {
    if (!email.trim() || !senha) {
      Alert.alert('Campos obrigatórios', 'Informe seu e-mail e sua senha.');
      return;
    }
    setEnviando(true);
    try {
      await entrar(email, senha);
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Não foi possível entrar', error.response ? mensagemErro(error) : (error.message || 'Verifique sua conexão e tente novamente.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen title="Entrar no PescFish" subtitle="Faça login com sua conta para que o aplicativo obtenha e guarde seu token de acesso automaticamente.">
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Acessar sua conta</Text>
          <View>
            <Text style={styles.label}>E-mail</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="seuemail@email.com" placeholderTextColor="#9AA8AA" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={styles.input} editable={!enviando} />
          </View>
          <View>
            <Text style={styles.label}>Senha</Text>
            <TextInput value={senha} onChangeText={setSenha} placeholder="Digite sua senha" placeholderTextColor="#9AA8AA" secureTextEntry autoCapitalize="none" style={styles.input} editable={!enviando} onSubmitEditing={fazerLogin} />
          </View>
          <TouchableOpacity style={[styles.button, enviando && { opacity: 0.65 }]} onPress={fazerLogin} disabled={enviando}>
            {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Entrar</Text>}
          </TouchableOpacity>
          <Text style={styles.notice}>O token JWT é recebido da rota POST /login e armazenado com segurança no dispositivo. Você não precisará copiá-lo novamente enquanto a sessão estiver válida.</Text>
        </View>
        <Text style={styles.small}>A API informa validade de 24 horas para o token. Quando ele expirar, será necessário fazer login novamente.</Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}
