# PescFish Mobile — Atividade de API REST

Aplicativo individual feito com React Native, Expo, Expo Router e Axios. Possui duas telas e implementa GET, POST, PUT e DELETE em cada recurso.

## Recursos utilizados

- Tela 1: `/suporte`
- Tela 2: `/marcas`
- Navegação: Expo Router (abas)
- Requisições HTTP: Axios
- API: `http://apipescfish.dev.vilhena.ifro.edu.br`

## Como executar

1. Instale Node.js LTS e Expo Go no celular.
2. Extraia o ZIP e abra a pasta `pescfish-mobile` no VS Code.
3. No terminal, execute:

   ```bash
   npm install
   ```

4. Inicie o Expo:

   ```bash
   npx expo start
   ```

5. Leia o QR Code com o Expo Go. Computador e celular devem estar conectados à rede.

## Endereço da API

O endereço padrão está em `src/services/api.js`. Para alterá-lo, crie um arquivo `.env` na raiz:

```env
EXPO_PUBLIC_API_URL=http://apipescfish.dev.vilhena.ifro.edu.br
```

Depois reinicie o Expo limpando o cache: `npx expo start -c`.

## Autenticação automática

O aplicativo possui uma tela de login que utiliza `POST /login` com e-mail e senha. Quando o login é aceito, a API devolve o JWT e os dados básicos do usuário.

- O token é guardado no dispositivo com `expo-secure-store`.
- Ao abrir o aplicativo, ele recupera a sessão e chama `POST /verificar-token` para conferir se o token continua válido.
- O mesmo token é compartilhado pelas telas e enviado automaticamente como `Authorization: Bearer TOKEN`.
- O botão **Sair da conta** apaga a sessão armazenada.
- O backend gera tokens com validade de 24 horas; depois desse prazo, será necessário entrar novamente.

Permissões da API:
- Suporte: POST exige autenticação; PUT e DELETE exigem também perfil administrador.
- Marcas: POST, PUT e DELETE exigem autenticação e perfil administrador.

A senha é enviada somente para a rota de login; o aplicativo armazena o token, não a senha.

## Observação importante sobre o POST de suporte

No backend analisado, a rota `POST /suporte` valida `titulo_suporte` e `email_suporte`, mas a função de banco insere `cliente_idcliente`, `titulo`, `descricao` e `data_suporte`. Por isso o aplicativo envia os dois campos validados pela rota e os campos esperados pela função SQL. O e-mail é enviado com valor padrão `atividade@pescfish.com` porque a tabela `suporte` analisada não possui coluna de e-mail.

## Operações implementadas

| Tela | GET | POST | PUT | DELETE |
|---|---|---|---|---|
| Suporte | Listar solicitações | Cadastrar | Editar | Excluir |
| Marcas | Listar marcas | Cadastrar | Editar | Excluir |

## Estrutura

```text
pescfish-mobile/
├── app/
│   ├── _layout.js
│   ├── index.js
│   ├── login.js
│   └── (tabs)/
│       ├── _layout.js
│       ├── index.js
│       └── marcas.js
├── src/
│   ├── components/Screen.js
│   ├── context/AuthContext.js
│   └── services/api.js
├── app.json
├── babel.config.js
└── package.json
```

## Observações para apresentação

As ações protegidas só funcionarão se você informar um JWT válido e com as permissões necessárias. O aplicativo foi preparado para consumir a API remota indicada no arquivo `urls_servidor.txt` do backend enviado. A disponibilidade do servidor e as permissões da conta precisam ser confirmadas durante o teste.
