import axios from 'axios';

// Pode ser substituída por EXPO_PUBLIC_API_URL no arquivo .env.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ||
"https://apipescfish.dev.vilhena.ifro.edu.br";

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

export function headersComToken(token) {
  return token?.trim()
    ? { Authorization: `Bearer ${token.trim()}` }
    : {};
}

export function mensagemErro(error) {
  if (error.response) {
    const detalhe = error.response.data?.erro || error.response.data?.mensagem;
    if (error.response.status === 401) return 'Token ausente, inválido ou expirado. Confira o JWT.';
    if (error.response.status === 403) return 'Acesso negado. Esta operação exige usuário administrador.';
    return detalhe || `Erro HTTP ${error.response.status}.`;
  }
  if (error.code === 'ECONNABORTED') return 'A API demorou para responder. Tente novamente.';
  return 'Não foi possível conectar à API. Verifique a internet e o endereço do servidor.';
}

export default api;
