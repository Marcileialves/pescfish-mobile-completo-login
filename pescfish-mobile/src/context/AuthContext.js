import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'pescfish.jwt';
const USER_KEY = 'pescfish.user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);

  useEffect(() => {
    let ativo = true;
    async function restaurarSessao() {
      const tokenSalvo = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
      const usuarioSalvo = await SecureStore.getItemAsync(USER_KEY).catch(() => null);
      if (!tokenSalvo) {
        if (ativo) setCarregandoAuth(false);
        return;
      }
      try {
        const resposta = await api.post('/verificar-token', { token: tokenSalvo });
        if (resposta.data?.valido && ativo) {
          setToken(tokenSalvo);
          setUsuario(usuarioSalvo ? JSON.parse(usuarioSalvo) : null);
        }
      } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 400) {
          await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
          await SecureStore.deleteItemAsync(USER_KEY).catch(() => {});
        } else if (ativo) {
          // Mantém a sessão guardada se a API estiver temporariamente indisponível.
          setToken(tokenSalvo);
          try { setUsuario(usuarioSalvo ? JSON.parse(usuarioSalvo) : null); } catch { setUsuario(null); }
        }
      } finally {
        if (ativo) setCarregandoAuth(false);
      }
    }
    restaurarSessao();
    return () => { ativo = false; };
  }, []);

  async function entrar(email, senha) {
    const resposta = await api.post('/login', { email: email.trim(), senha });
    const novoToken = resposta.data?.token;
    const novoUsuario = resposta.data?.usuario;
    if (!novoToken) throw new Error(resposta.data?.erro || 'A API não retornou um token.');
    await SecureStore.setItemAsync(TOKEN_KEY, novoToken);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(novoUsuario || {}));
    setToken(novoToken);
    setUsuario(novoUsuario || null);
    return novoUsuario;
  }

  async function sair() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    setToken(null);
    setUsuario(null);
  }

  const value = useMemo(() => ({ token, usuario, carregandoAuth, entrar, sair }), [token, usuario, carregandoAuth]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return context;
}
