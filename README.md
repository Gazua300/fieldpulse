# FieldPulse

FieldPulse é um aplicativo móvel para criar e gerenciar inspeções de campo. Armazena os registros de inspeção no SQLite e se conecta ao backend do FieldPulse para autenticação, acesso a inspeções por organização e compartilhamento de fotos entre dispositivos.

## Funcionalidades

- Cadastro de conta, login, encerramento de sessão e renovação automática do token de acesso
- Isolamento dos dados de cada organização
- Convites para adicionar membros a uma organização existente
- Criação de inspeções com título, descrição, coordenadas GPS e evidências fotográficas
- Captura de fotos com Expo Camera e de localização com Expo Location
- Persistência local em SQLite com Drizzle ORM
- Sincronização, com o backend, das inspeções da organização autenticada
- Envio de fotos de inspeção por requisições multipart
- Download de fotos remotas protegidas e armazenamento em cache local
- Exclusão de inspeções remotas para que também desapareçam dos outros dispositivos sincronizados
- Exibição das inspeções armazenadas em cache local quando não há sessão ou conexão com o backend

Os links de convite usam o esquema de URL `fieldpulse://` e foram feitos para abrir o aplicativo móvel instalado. Na tela de aceitação, é possível entrar com uma conta existente que recebeu o convite ou criar uma conta usando nome e senha.

## Tecnologias

- Expo SDK 57
- React Native 0.86
- Expo Router
- TypeScript
- SQLite com Drizzle ORM
- TanStack Query
- React Hook Form e Zod
- Expo Camera, Location, FileSystem e SecureStore
- Backend Fastify com PostgreSQL

## Requisitos

- Node.js e npm
- Expo Go ou um emulador
- Permissões de câmera e localização no Android/iOS
- Backend do FieldPulse em execução
- Endereço do backend acessível pela rede local ou por HTTPS a partir de cada dispositivo físico

## Instalação

```bash
npm install
```

Configure a URL do backend em `src/config/api.ts`:

```ts
export const API_URL = "http://YOUR_SERVER_IP:3000/api/v1"
```

A configuração atual de desenvolvimento usa HTTP sem criptografia para acessar um backend na rede local. A configuração resolvida do Expo permite tráfego HTTP sem criptografia no Android, mas essa opção precisa estar incluída no APK instalado. Recentemente, um APK Android rejeitou requisições à API de desenvolvimento por causa de uma política de rede que bloqueia HTTP sem criptografia; essa questão relacionada à compilação nativa ainda está sendo investigada. Recompile e reinstale o APK após alterações na configuração nativa. Em produção, use HTTPS em vez de habilitar tráfego HTTP sem criptografia.

Quando o backend estiver em execução com Docker Compose, o aplicativo móvel continuará usando a porta `3000`; em `src/config/api.ts`, basta informar o IP da rede local do host Docker:

```text
http://YOUR_SERVER_LAN_IP:3000/api/v1
```

O Docker não disponibiliza o backend por `localhost` para outros dispositivos físicos.

## Executar o aplicativo

```bash
npx expo start
```

Abra o aplicativo com o Expo Go ou inicie uma sessão de desenvolvimento específica para a plataforma:

```bash
npx expo start --android
npx expo start --ios
npx expo start --web
```

Os dispositivos físicos precisam conseguir acessar o host do backend. Para dispositivos que não estão sendo executados na mesma máquina, a URL do backend deve usar o endereço da rede local do computador host, e não `localhost`.

O aplicativo móvel não inclui a API nem o banco de dados PostgreSQL. Para testes locais, o backend e o banco de dados precisam estar em execução e acessíveis pela URL da API configurada. Um link de convite com esquema personalizado pode abrir o aplicativo instalado, mas não disponibiliza uma página web quando aberto em um navegador de computador.

## Autenticação e isolamento entre organizações

O aplicativo armazena os tokens de acesso e de atualização com segurança usando o Expo SecureStore. As requisições autenticadas enviam o token de acesso no cabeçalho `Authorization: Bearer <token>`.

Quando um token de acesso expira, o cliente da API usa automaticamente o token de atualização, armazena os novos tokens e tenta novamente a requisição.

Cada requisição de inspeção ou de foto protegida pertence à organização do usuário autenticado. Registros de outra organização não são retornados nem ficam acessíveis ao usuário atual.

## Armazenamento local e sincronização

- Os registros de inspeção são armazenados no SQLite.
- `remote_id` associa um registro local ao respectivo registro no PostgreSQL.
- A sincronização remota baixa as inspeções da organização atual.
- Registros removidos remotamente também são removidos do cache local do SQLite.
- Em caso de falha na sincronização, o aplicativo usa o cache local do SQLite.
- A tabela `sync_queue` registra as operações locais de criação, atualização e exclusão.

Ao criar uma inspeção, o aplicativo primeiro a salva localmente e, em seguida, tenta criá-la no backend e enviar sua foto. Se essa operação remota falhar, o registro local permanece disponível com status pendente. Atualmente, o aplicativo não reprocessa automaticamente as entradas pendentes de `sync_queue` quando a conexão retorna; ainda não foi implementada uma nova tentativa das operações pendentes que falharam. As atualizações locais também não são enviadas ao backend.

O tratamento das fotos varia conforme a origem:

- Fotos locais usam diretamente URIs `file://`.
- Fotos remotas usam URLs protegidas do backend e são baixadas para o cache do Expo com o token de acesso.
- A imagem exibida usa a URI local do arquivo baixado.

## Estrutura do projeto

```text
app/
  (tabs)/             Lista de inspeções e perfil
  inspection/         Nova inspeção e detalhes da inspeção
  invitation/         Aceitação de convite para organização
  login.tsx           Tela de login
  register.tsx        Cadastro e criação de organização

src/
  components/ui/      Componentes de interface reutilizáveis
  config/             Configuração da API
  database/           Conexão SQLite e esquema Drizzle
  features/
    auth/             Serviços de autenticação e armazenamento seguro
    inspections/      Hooks de inspeção e serviço de sincronização
  services/           Cliente compartilhado da API e resolução de URLs de recursos
```

## Arquivos importantes

- `src/config/api.ts`: configuração da URL do backend
- `src/services/apiClient.ts`: requisições à API, atualização de tokens e envio de fotos
- `src/database/schema.ts`: tabelas SQLite e fila de sincronização
- `src/features/inspections/services/inspectionService.ts`: cache local e sincronização remota
- `app/inspection/new.tsx`: captura de fotos e envio de inspeções
- `app/inspection/[id].tsx`: exibição e exclusão de fotos locais/remotas
- `app/invitation/accept.tsx`: aceitação de convite com uma conta existente ou início do cadastro por convite

## Validação

```bash
npx tsc --noEmit
```

O projeto não possui uma suíte automatizada de testes para o frontend. O script `lint` requer que o ESLint esteja instalado; se ele não estiver disponível no ambiente, `npx expo lint` falhará antes de analisar o código. Valide a câmera, a localização, o download remoto de fotos, a atualização de tokens, os links diretos de convite e o isolamento entre organizações em dispositivos reais.

## Limitações atuais

- A falha de HTTP sem criptografia do APK Android ao acessar a API de desenvolvimento local ainda está sendo investigada. A configuração resolvida do Expo permite esse tráfego, mas o manifesto nativo do APK instalado ainda não foi verificado de forma independente.
- O link direto de convite abriu o aplicativo quando iniciado diretamente pelo Android Debug Bridge. Ainda é necessário validar de ponta a ponta, no APK recompilado, a abertura do link a partir de um cliente de e-mail e a conclusão da requisição à API.
- A interface de convites do perfil é exibida apenas para `OWNER` e oferece os perfis `ADMIN`, `INSPECTOR` e `VIEWER`; o backend também verifica se somente `OWNER` pode criar convites.
- O backend registra os perfis das organizações, mas ainda não implementa permissões por perfil para operações de inspeção, listagem de membros ou alteração de perfis. Não considere `VIEWER` como somente leitura até que essas permissões existam na API.
- O projeto usa uma URL HTTP da rede local para desenvolvimento. Ela não é adequada para implantação nem para uso fora da rede local acessível; em produção, use uma API pública com HTTPS.
