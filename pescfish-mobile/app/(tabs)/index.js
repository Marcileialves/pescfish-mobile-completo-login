import { useCallback, useEffect, useState } from 'react';
import { Alert, ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Screen, { colors, styles } from '../../src/components/Screen';
import api, { headersComToken, mensagemErro } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';

const vazio = { cliente_idcliente: '1', titulo: '', descricao: '', email: '' };

function Campo({ label, value, onChangeText, placeholder, multiline = false, secureTextEntry = false, keyboardType }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9AA8AA"
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        style={[styles.input, multiline && { minHeight: 90, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

export default function SuporteScreen() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(vazio);
  const { token, sair } = useAuth();
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const response = await api.get('/suporte');
      setLista(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      if (error.response?.status === 404) setLista([]);
      else Alert.alert('Erro ao carregar suporte', mensagemErro(error));
    } finally { setCarregando(false); }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const atualizarCampo = (campo, valor) => setForm((atual) => ({ ...atual, [campo]: valor }));

  function prepararEdicao(item) {
    setEditando(item.idsuporte);
    setForm({
      cliente_idcliente: String(item.cliente_idcliente ?? '1'),
      titulo: item.titulo ?? '',
      descricao: item.descricao ?? '',
      email: '',
    });
  }

  function limpar() { setForm(vazio); setEditando(null); }

  async function salvar() {
    if (!form.cliente_idcliente.trim() || !form.titulo.trim() || !form.descricao.trim()) {
      Alert.alert('Campos obrigatórios', 'Preencha o ID do cliente, o título e a descrição.');
      return;
    }
    setSalvando(true);
    const dados = {
      cliente_idcliente: Number(form.cliente_idcliente),
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim(),
      data_suporte: new Date().toISOString(),
    };
    try {
      if (editando) {
        await api.put(`/suporte/${editando}`, dados, { headers: headersComToken(token) });
        Alert.alert('Sucesso', 'Solicitação atualizada.');
      } else {
        // A rota valida estes dois campos, enquanto a função SQL usa os três campos abaixo.
        await api.post('/suporte', {
          ...dados,
          titulo_suporte: form.titulo.trim(),
          email_suporte: form.email.trim() || 'atividade@pescfish.com',
        }, { headers: headersComToken(token) });
        Alert.alert('Sucesso', 'Solicitação cadastrada.');
      }
      limpar();
      await carregar();
    } catch (error) { Alert.alert('Não foi possível salvar', mensagemErro(error)); }
    finally { setSalvando(false); }
  }

  function excluir(id) {
    Alert.alert('Excluir solicitação', `Deseja excluir o suporte #${id}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        try {
          await api.delete(`/suporte/${id}`, { headers: headersComToken(token) });
          Alert.alert('Sucesso', 'Solicitação excluída.');
          if (editando === id) limpar();
          carregar();
        } catch (error) { Alert.alert('Não foi possível excluir', mensagemErro(error)); }
      } },
    ]);
  }

  return (
    <Screen title="Central de Suporte" subtitle="Cadastro, consulta, atualização e exclusão de solicitações usando a API REST do PescFish." onLogout={sair}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sessão autenticada</Text>
        <Text style={styles.notice}>Seu token é obtido automaticamente no login e enviado nas operações protegidas. PUT e DELETE exigem administrador.</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={[styles.sectionTitle, styles.grow]}>{editando ? `Editar suporte #${editando}` : 'Nova solicitação'}</Text>
          {editando ? <TouchableOpacity onPress={limpar}><Text style={{ color: colors.danger, fontWeight: '800' }}>Cancelar</Text></TouchableOpacity> : null}
        </View>
        <Campo label="ID do cliente" value={form.cliente_idcliente} onChangeText={(v) => atualizarCampo('cliente_idcliente', v.replace(/[^0-9]/g, ''))} placeholder="Ex.: 1" keyboardType="numeric" />
        <Campo label="Título" value={form.titulo} onChangeText={(v) => atualizarCampo('titulo', v)} placeholder="Ex.: Dúvida sobre meu pedido" />
        <Campo label="Descrição" value={form.descricao} onChangeText={(v) => atualizarCampo('descricao', v)} placeholder="Descreva o que aconteceu..." multiline />
        <TouchableOpacity style={[styles.button, salvando && { opacity: 0.6 }]} onPress={salvar} disabled={salvando}>
          {salvando ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{editando ? 'Salvar alterações (PUT)' : 'Cadastrar solicitação (POST)'}</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={[styles.sectionTitle, styles.grow]}>Solicitações cadastradas</Text>
          <TouchableOpacity style={styles.buttonSecondary} onPress={carregar}><Text style={styles.buttonSecondaryText}>Atualizar (GET)</Text></TouchableOpacity>
        </View>
        {carregando ? <ActivityIndicator color={colors.primary} /> : lista.length === 0 ? <Text style={styles.small}>Nenhuma solicitação retornada pela API.</Text> : lista.map((item) => (
          <View key={String(item.idsuporte)} style={styles.card}>
            <View style={styles.row}>
              <Text style={[styles.cardTitle, styles.grow]}>#{item.idsuporte} — {item.titulo || 'Sem título'}</Text>
              <Text style={styles.badge}>Suporte</Text>
            </View>
            <Text style={styles.small}>Cliente: {item.cliente_idcliente ?? 'Não informado'}</Text>
            <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19 }}>{item.descricao || 'Sem descrição.'}</Text>
            <Text style={styles.small}>Data: {item.data_suporte ? String(item.data_suporte).slice(0, 10) : 'Não informada'}</Text>
            <View style={styles.row}>
              <TouchableOpacity style={[styles.buttonSecondary, styles.grow]} onPress={() => prepararEdicao(item)}><Text style={styles.buttonSecondaryText}>Editar (PUT)</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.buttonDanger, styles.grow]} onPress={() => excluir(item.idsuporte)}><Text style={styles.buttonDangerText}>Excluir (DELETE)</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
