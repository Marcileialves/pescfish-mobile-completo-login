import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Screen, { colors, styles } from '../../src/components/Screen';
import api, { headersComToken, mensagemErro } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';

export default function MarcasScreen() {
  const [lista, setLista] = useState([]);
  const [nome, setNome] = useState('');
  const [status, setStatus] = useState('1');
  const { token, sair } = useAuth();
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const response = await api.get('/marcas');
      setLista(Array.isArray(response.data) ? response.data : []);
    } catch (error) { Alert.alert('Erro ao carregar marcas', mensagemErro(error)); }
    finally { setCarregando(false); }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  function limpar() { setNome(''); setStatus('1'); setEditando(null); }
  function editar(item) { setEditando(item.idmarca); setNome(item.nome_marca ?? ''); setStatus(String(item.status_marca ?? 1)); }

  async function salvar() {
    if (!nome.trim()) { Alert.alert('Campo obrigatório', 'Informe o nome da marca.'); return; }
    setSalvando(true);
    const dados = { nome_marca: nome.trim(), status_marca: Number(status) ? 1 : 0 };
    try {
      if (editando) {
        await api.put(`/marcas/${editando}`, dados, { headers: headersComToken(token) });
        Alert.alert('Sucesso', 'Marca atualizada.');
      } else {
        await api.post('/marcas', dados, { headers: headersComToken(token) });
        Alert.alert('Sucesso', 'Marca cadastrada.');
      }
      limpar(); await carregar();
    } catch (error) { Alert.alert('Não foi possível salvar', mensagemErro(error)); }
    finally { setSalvando(false); }
  }

  function excluir(id) {
    Alert.alert('Excluir marca', `Deseja excluir a marca #${id}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: async () => {
        try { await api.delete(`/marcas/${id}`, { headers: headersComToken(token) }); Alert.alert('Sucesso', 'Marca excluída.'); carregar(); }
        catch (error) { Alert.alert('Não foi possível excluir', mensagemErro(error)); }
      } },
    ]);
  }

  return (
    <Screen title="Gerenciamento de Marcas" subtitle="Segundo recurso da atividade: CRUD completo de marcas, consumindo a rota /marcas." onLogout={sair}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sessão autenticada</Text>
        <Text style={styles.notice}>O token é compartilhado entre as telas e enviado automaticamente. POST, PUT e DELETE de marcas exigem administrador.</Text>
      </View>
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={[styles.sectionTitle, styles.grow]}>{editando ? `Editar marca #${editando}` : 'Nova marca'}</Text>
          {editando ? <TouchableOpacity onPress={limpar}><Text style={{ color: colors.danger, fontWeight: '800' }}>Cancelar</Text></TouchableOpacity> : null}
        </View>
        <Text style={styles.label}>Nome da marca</Text>
        <TextInput value={nome} onChangeText={setNome} placeholder="Ex.: Pesca Pro" placeholderTextColor="#9AA8AA" style={styles.input} />
        <Text style={styles.label}>Status (1 = ativo, 0 = inativo)</Text>
        <TextInput value={status} onChangeText={(v) => setStatus(v.replace(/[^01]/g, '').slice(0, 1))} keyboardType="numeric" placeholder="1" placeholderTextColor="#9AA8AA" style={styles.input} />
        <TouchableOpacity style={[styles.button, salvando && { opacity: 0.6 }]} onPress={salvar} disabled={salvando}>
          {salvando ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{editando ? 'Salvar alterações (PUT)' : 'Cadastrar marca (POST)'}</Text>}
        </TouchableOpacity>
      </View>
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={[styles.sectionTitle, styles.grow]}>Marcas cadastradas</Text>
          <TouchableOpacity style={styles.buttonSecondary} onPress={carregar}><Text style={styles.buttonSecondaryText}>Atualizar (GET)</Text></TouchableOpacity>
        </View>
        {carregando ? <ActivityIndicator color={colors.primary} /> : lista.length === 0 ? <Text style={styles.small}>Nenhuma marca retornada pela API.</Text> : lista.map((item) => (
          <View key={String(item.idmarca)} style={styles.card}>
            <View style={styles.row}>
              <Text style={[styles.cardTitle, styles.grow]}>#{item.idmarca} — {item.nome_marca}</Text>
              <Text style={styles.badge}>{Number(item.status_marca) === 1 ? 'Ativa' : 'Inativa'}</Text>
            </View>
            <View style={styles.row}>
              <TouchableOpacity style={[styles.buttonSecondary, styles.grow]} onPress={() => editar(item)}><Text style={styles.buttonSecondaryText}>Editar (PUT)</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.buttonDanger, styles.grow]} onPress={() => excluir(item.idmarca)}><Text style={styles.buttonDangerText}>Excluir (DELETE)</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
