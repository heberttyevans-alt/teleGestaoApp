# TeleGestão Mobile

Aplicativo mobile do TeleGestão destinado principalmente aos técnicos de campo. Ele permite acompanhar as ordens de serviço disponibilizadas pela empresa, assumir atendimentos, atualizar o andamento do trabalho e consultar informações do próprio perfil.

O aplicativo é um cliente da API do projeto `teleGestaoBackend`: não acessa o banco de dados diretamente e não mantém dados de demonstração. As informações de clientes, usuários e ordens são persistidas pelo backend.

## Índice

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Requisitos](#requisitos)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Instalação em outra máquina](#instalação-em-outra-máquina)
- [Configurar o endereço da API](#configurar-o-endereço-da-api)
- [Executar o aplicativo](#executar-o-aplicativo)
- [Fluxo de autenticação e dados](#fluxo-de-autenticação-e-dados)
- [Telas e navegação](#telas-e-navegação)
- [Integração com a API](#integração-com-a-api)
- [Comandos disponíveis](#comandos-disponíveis)
- [Testes e verificação](#testes-e-verificação)
- [Desenvolvimento e manutenção](#desenvolvimento-e-manutenção)
- [Gerar uma versão de produção](#gerar-uma-versão-de-produção)
- [Solução de problemas](#solução-de-problemas)
- [Segurança e dados locais](#segurança-e-dados-locais)

## Funcionalidades

- Login de técnicos usando a conta cadastrada no backend.
- Início com resumo de ordens pendentes, em andamento e concluídas, além da próxima ordem disponível.
- Listagem de ordens separada por status: em aberto, em andamento e encerradas.
- Consulta dos detalhes de uma ordem, incluindo cliente, serviço, endereço e data/hora agendados.
- Ação para assumir uma ordem aberta e iniciar o atendimento.
- Ação para concluir um atendimento em andamento e reabrir uma ordem encerrada, conforme as permissões e regras do backend.
- Perfil do técnico com informações de contato, polo, veículo, matrícula e indicadores de desempenho fornecidos pela API.
- Atualização de disponibilidade: disponível, em atendimento ou em pausa.
- Preferência de notificações de novas ordens salva no perfil do servidor.
- Alteração da senha da conta autenticada.
- Foto do perfil escolhida na galeria ou tirada com a câmera, quando as permissões do aparelho são concedidas.
- Sincronização manual das informações de perfil e dashboard.
- Encerramento da sessão.

> A preferência de notificações é armazenada no perfil do usuário. O aplicativo atual não configura notificações push; ativar essa opção, por si só, não registra um dispositivo para recebê-las.

## Tecnologias

- Node.js e npm para instalar dependências e executar as ferramentas do projeto.
- Expo SDK 58.
- React 19 e React Native 0.88.
- React Navigation 7, com navegação Stack e abas inferiores.
- `expo-image-picker` para acesso à câmera e galeria.
- API REST Express e banco MySQL/MariaDB no backend.

O projeto usa navegação React Navigation configurada em `App.js`; não usa Expo Router.

## Requisitos

- Git, para clonar o repositório.
- Node.js e npm compatíveis com o Expo SDK declarado em `package.json`.
- Acesso à internet para clonar o projeto e instalar dependências.
- O backend TeleGestão configurado e em execução para autenticar e carregar dados.
- Um dos seguintes ambientes para abrir o aplicativo:
  - Expo Go instalado em um dispositivo Android ou iOS compatível; ou
  - Emulador Android configurado pelo Android Studio; ou
  - Simulador iOS em um Mac com Xcode.

Para desenvolver e testar em um aparelho físico com Expo Go, não é necessário instalar Android Studio ou Xcode. O telefone e o computador precisam conseguir se comunicar na rede, e o backend também deve estar acessível pelo telefone.

Confira as ferramentas instaladas:

```powershell
node --version
npm --version
git --version
```

Consulte as [notas de compatibilidade do Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) se precisar verificar a compatibilidade do Expo Go, de dependências ou de recursos nativos.

## Estrutura do projeto

```text
meu-app/
├── assets/
│   ├── telegestao-logo-transparente.png  # Logo usado na tela de login
│   └── ...                               # Ícones e imagens do Expo
├── components/
│   ├── Botao.js                           # Botão reutilizável
│   ├── CardOS.js                          # Cartão de ordem de serviço
│   ├── Lista.js                           # Lista de ordens
│   └── ModalDetalheOS.js                  # Detalhes e ações de uma ordem
├── constants/
│   └── theme.js                           # Cores e medidas compartilhadas
├── context/
│   └── AuthContext.js                     # Sessão e login do técnico
├── services/
│   └── api.js                             # URL base, fetch e tratamento de erros
├── telas/
│   ├── RaizStack.js                       # Arquivo antigo; a navegação ativa está em App.js
│   ├── TelaInicio.js                      # Resumo e próxima ordem
│   ├── TelaLogin.js                       # Login
│   ├── TelaServicos.js                    # Ordens por status
│   └── TelaUsuario.js                     # Perfil e configurações
├── App.js                                 # Provedores e navegação ativa
├── app.json                               # Configuração do Expo
├── index.js                               # Registro da aplicação no Expo
├── package.json                           # Dependências e scripts
├── package-lock.json                      # Versões resolvidas pelo npm
├── .env.example                           # Exemplo de configuração local da API
└── README.md
```

O arquivo `.env` é local e não deve ser enviado ao Git. A pasta `node_modules/` é gerada durante a instalação e também não deve ser versionada.

## Instalação em outra máquina

### 1. Obtenha o código

Clone o repositório do aplicativo e entre na pasta:

```powershell
git clone <URL_DO_REPOSITORIO_MOBILE> meu-app
Set-Location .\meu-app
```

Substitua `<URL_DO_REPOSITORIO_MOBILE>` pelo endereço real do repositório.

O app e a API podem estar em repositórios ou pastas separados. Mantenha os projetos organizados, por exemplo:

```text
telegestao/
├── meu-app/
└── teleGestaoBackend/
```

### 2. Instale as dependências

Na raiz de `meu-app`, execute:

```powershell
npm ci
```

`npm ci` usa o `package-lock.json` para instalar as versões registradas no projeto. Não é necessário instalar React Native, Expo ou React Navigation separadamente.

Se uma dependência for adicionada ou removida, use as ferramentas compatíveis com o Expo para instalar pacotes e atualize o lockfile junto com `package.json`. Consulte as instruções do [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) antes de alterar versões de pacotes Expo ou React Native.

### 3. Configure e inicie o backend

Siga o [README do backend](../teleGestaoBackend/README.md) para instalar e configurar MySQL/MariaDB, preencher o `.env` do servidor, aplicar as migrações e provisionar os usuários.

Em um terminal separado, inicie a API:

```powershell
Set-Location 'C:\caminho\para\teleGestaoBackend'
npm ci
npx prisma migrate deploy
npm run dev
```

Mantenha esse terminal aberto. A API usa a porta `3000` por padrão. Confirme que está ativa no próprio computador:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

A resposta esperada contém `status: ok`. Esse teste confirma que a API está em execução, mas não garante, por si só, que o telefone consiga acessá-la.

### 4. Configure a URL da API no app

Na pasta `meu-app`, crie o arquivo local `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
notepad .env
```

Configure `EXPO_PUBLIC_API_URL` de acordo com o ambiente onde o app será executado:

```env
EXPO_PUBLIC_API_URL=http://ENDERECO_DO_BACKEND:3000
```

Veja a seção [Configurar o endereço da API](#configurar-o-endereço-da-api) para escolher o endereço certo. O valor que vem em `.env.example` é apenas um exemplo para emulador Android; verifique e ajuste antes de testar em um telefone físico.

## Configurar o endereço da API

O serviço `services/api.js` lê `EXPO_PUBLIC_API_URL` para formar todas as requisições. A variável é incorporada ao bundle do aplicativo e, por isso, é pública: use nela somente o endereço da API, nunca senhas, tokens ou credenciais do banco.

### Telefone físico com Expo Go

Use o IPv4 do computador que executa o backend, acessível na rede local. No Windows, consulte `ipconfig` e identifique o IPv4 da interface ativa (Wi-Fi ou Ethernet). Por exemplo:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.25:3000
```

O endereço é apenas ilustrativo; use o IP atual do seu computador. Não use `localhost` ou `127.0.0.1` no telefone: nesses endereços, o próprio telefone seria o servidor.

Para verificar conectividade, abra no navegador do telefone:

```text
http://IP_DO_COMPUTADOR:3000/api/health
```

Se a página não abrir, o app também não conseguirá acessar a API. Verifique a rede, as regras do roteador e o Firewall do Windows. Alguns roteadores ativam isolamento de clientes Wi-Fi (também chamado de AP/client isolation), que impede que dispositivos conectados à mesma rede se comuniquem. Uma alternativa de teste é conectar o telefone ao hotspot do computador.

### Emulador Android

Para um emulador Android padrão do Android Studio, use o endereço especial que encaminha ao computador host:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
```

O endereço `10.0.2.2` é para o emulador Android padrão; não o use como endereço do telefone físico. Outros emuladores podem exigir outro endereço de host.

### Simulador iOS

No simulador iOS executado no mesmo Mac que roda o backend, normalmente é possível usar:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Para um iPhone físico, use o endereço LAN do computador, como descrito na seção de telefone físico.

### Reiniciar após alterar a URL

O Expo carrega as variáveis públicas durante a execução do servidor de desenvolvimento. Depois de criar ou alterar `.env`, pare o Expo com `Ctrl+C` e inicie novamente limpando o cache:

```powershell
npx expo start --lan -c
```

Se houver uma variável `EXPO_PUBLIC_API_URL` definida diretamente no terminal ou no sistema, ela pode prevalecer sobre o valor do arquivo. Para testar com um valor explícito no PowerShell:

```powershell
$env:EXPO_PUBLIC_API_URL = 'http://IP_DO_COMPUTADOR:3000'
npx expo start --lan -c
```

Substitua o IP pelo endereço correto. A configuração feita com `$env:` vale somente para aquele terminal.

## Executar o aplicativo

### Expo Go em um dispositivo físico

1. Confirme que o backend está em execução.
2. Confirme que `EXPO_PUBLIC_API_URL` aponta para o IP acessível do computador.
3. Teste `/api/health` no navegador do telefone.
4. Na pasta `meu-app`, inicie o servidor Expo:

   ```powershell
   npx expo start --lan
   ```

5. Abra o Expo Go no telefone e leia o QR code mostrado no terminal ou na página do Expo.
6. Mantenha o terminal do Expo e o terminal do backend abertos.

O modo LAN é o indicado quando telefone e computador conseguem se comunicar diretamente. Se o QR code ou o bundle não carregar, confirme que ambos estão na rede correta. O modo túnel pode ser tentado quando a rede bloqueia a conexão com o servidor Metro, mas não substitui uma URL de API acessível pelo telefone.

### Emulador ou dispositivo conectado por USB

Com o Android Studio e o emulador configurados, inicie a API e execute:

```powershell
npm run android
```

Também é possível iniciar o Expo manualmente com `npm start` e abrir o projeto no emulador pelo terminal interativo do Expo.

### iOS

O comando `npm run ios` inicia o fluxo do Expo para iOS, mas requer macOS e Xcode para abrir um simulador iOS local. No Windows, use um iPhone físico com Expo Go para desenvolvimento ou utilize um serviço de build remoto compatível, configurado separadamente.

### Web

O script `npm run web` inicia o projeto no navegador:

```powershell
npm run web
```

O foco do aplicativo é mobile. Recursos nativos como câmera e galeria dependem de suporte e permissões da plataforma e podem não funcionar no navegador da mesma forma que em Android ou iOS.

## Fluxo de autenticação e dados

1. O técnico informa e-mail e senha na tela de login.
2. O app envia as credenciais para `POST /api/auth/login`.
3. A API verifica o usuário, o estado da conta e a senha e retorna um token JWT e os dados básicos do usuário.
4. O `AuthContext` mantém o token e o usuário em memória enquanto a aplicação está aberta.
5. As telas autenticadas enviam o token no cabeçalho `Authorization: Bearer <token>`.
6. A API valida o token e aplica as regras de acesso ao perfil e às ordens.
7. Ao sair, o estado de autenticação é apagado e o app retorna para o login.

O token não é salvo em armazenamento persistente pelo app atual. Ao fechar ou reiniciar a aplicação, o técnico precisa entrar novamente.

O login mobile usa o endpoint geral de técnicos (`/api/auth/login`). O login administrativo do site é separado; não altere o endpoint mobile para o endpoint exclusivo do site. O app não administra usuários e não substitui o portal web.

## Telas e navegação

A navegação ativa está em `App.js`. A tela de login é mostrada quando não há token; depois da autenticação, o app apresenta abas inferiores:

### Início

Arquivo: `telas/TelaInicio.js`.

- Mostra saudação e indicadores de ordens pendentes, em andamento e concluídas.
- Exibe a próxima ordem disponível, quando houver.
- Permite abrir a aba de serviços e atualizar os dados do dashboard.
- Recarrega os dados quando a tela volta a ficar ativa.

### Serviços

Arquivo: `telas/TelaServicos.js`.

- Carrega as ordens de serviço da API.
- Agrupa os cartões em **Em Aberto**, **Em Andamento** e **Encerradas**.
- Abre os detalhes de uma ordem ao tocar em seu cartão.
- Permite assumir uma ordem aberta, concluir um atendimento ou reabrir uma ordem encerrada, conforme a resposta e as regras da API.
- Apresenta uma ação para tentar novamente se o carregamento falhar.

### Usuário

Arquivo: `telas/TelaUsuario.js`.

- Consulta o perfil e as métricas do técnico.
- Permite atualizar o estado de disponibilidade e a preferência de notificações.
- Permite sincronizar novamente perfil e dashboard.
- Permite alterar a senha e gerenciar a foto do perfil.
- Permite encerrar a sessão.

Para trocar a identidade visual compartilhada, consulte `constants/theme.js`. O logo da tela de login está em `assets/telegestao-logo-transparente.png`.

## Integração com a API

O serviço compartilhado `services/api.js` adiciona a URL base, serializa corpos JSON, envia o JWT quando fornecido e transforma respostas HTTP de erro em mensagens apresentáveis nas telas.

| Método | Endpoint | Uso no app |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Autentica o técnico e recebe o token. |
| `GET` | `/api/dashboard` | Carrega métricas e a próxima ordem para o dashboard. |
| `GET` | `/api/ordens` | Lista ordens disponíveis e ordens relacionadas ao técnico. |
| `PATCH` | `/api/ordens/:id/pegar` | Assume uma ordem aberta. |
| `PATCH` | `/api/ordens/:id/status` | Atualiza o status de uma ordem. |
| `GET` | `/api/auth/me` | Carrega o perfil autenticado. |
| `PATCH` | `/api/auth/me` | Salva disponibilidade ou preferência de notificações. |
| `GET` | `/api/auth/me/foto` | Carrega a foto do perfil. |
| `PUT` | `/api/auth/me/foto` | Salva uma foto de perfil. |
| `PATCH` | `/api/auth/alterar-senha` | Altera a senha da conta autenticada. |

O backend é a fonte de verdade para os dados e as permissões. Para consultar payloads, validações, banco de dados e configuração completa, use a documentação do [backend](../teleGestaoBackend/README.md).

### Foto de perfil

O app solicita permissão do sistema operacional somente quando o usuário escolhe tirar uma foto ou selecionar uma imagem. A imagem é enviada ao backend como Base64. A API aceita JPEG, PNG ou WebP, com limite de 5 MB; a imagem precisa ser lida corretamente pelo seletor e respeitar essas regras.

### Atualização de ordens

Ao assumir uma ordem aberta, o app chama o endpoint `/pegar`. Para as demais alterações de status, chama `/status` com o novo status. A API pode recusar uma ação se a ordem já tiver sido alterada, se o token não for válido ou se a conta não estiver autorizada; nesses casos, a mensagem devolvida pelo servidor é apresentada ao usuário.

## Comandos disponíveis

Execute os comandos na raiz de `meu-app`:

| Comando | Finalidade |
| --- | --- |
| `npm ci` | Instala as dependências a partir do lockfile. |
| `npm start` | Inicia o servidor de desenvolvimento Expo. |
| `npm run android` | Inicia o Expo e tenta abrir o app em um emulador/dispositivo Android configurado. |
| `npm run ios` | Inicia o Expo para iOS; simulador local requer macOS e Xcode. |
| `npm run web` | Inicia o app para execução no navegador. |
| `npx expo start --lan -c` | Inicia em modo LAN e limpa o cache do Metro. |

O `package.json` atual não define scripts `test`, `lint` ou `build`. Não execute `npm test` ou `npm run lint` esperando que existam sem antes adicionar e configurar esses scripts.

## Testes e verificação

### Verificar a API

No computador que executa o backend:

```powershell
Invoke-RestMethod http://localhost:3000/api/health
```

No telefone físico, abra no navegador o mesmo endpoint usando o IP LAN do computador:

```text
http://IP_DO_COMPUTADOR:3000/api/health
```

O teste no telefone é importante: uma API acessível por `localhost` no computador ainda pode estar bloqueada para outros dispositivos.

### Verificar configuração Expo

Para conferir a configuração e as dependências Expo:

```powershell
npx expo-doctor
```

Depois de atualizar ou alterar dependências Expo, consulte os avisos do diagnóstico e a documentação da versão do SDK usada pelo projeto. Faça o teste de login, navegação, carregamento de ordens e atualização de perfil em um aparelho ou emulador compatível.

Não use dados reais de clientes em testes sem autorização. Cadastre contas de teste pelo procedimento documentado pelo backend e não registre senhas em capturas, logs ou commits.

## Desenvolvimento e manutenção

- **Adicionar uma tela:** implemente o componente em `telas/` e registre-o na navegação definida em `App.js`.
- **Adicionar um componente visual:** coloque-o em `components/` e mantenha estilos e comportamento reutilizáveis.
- **Fazer uma chamada HTTP:** use `apiRequest` de `services/api.js`; passe `token` nas rotas autenticadas e informe método/corpo quando necessário.
- **Alterar login ou sessão:** atualize `context/AuthContext.js` e mantenha compatível o contrato da rota mobile no backend.
- **Alterar aparência:** reutilize os valores de `constants/theme.js`.
- **Alterar ícones, logo ou imagens:** coloque os assets em `assets/` e atualize as referências aos arquivos.
- **Adicionar capacidade nativa:** confirme a compatibilidade com Expo SDK 58 e instale pacotes Expo com `npx expo install <pacote>`; algumas bibliotecas nativas exigem um development build, não somente Expo Go.
- **Alterar configuração nativa:** use `app.json` ou config plugins. As pastas nativas Android/iOS não estão versionadas neste projeto e são geradas pelo Expo quando necessário.

Se adicionar ou remover uma dependência, atualize e versione `package-lock.json` junto com `package.json`. Não versione `node_modules/`, `.expo/`, bundles gerados, arquivos `.env` ou credenciais.

## Gerar uma versão de produção

O fluxo disponível e documentado neste projeto é o de desenvolvimento com Expo Go. Não há configuração EAS (`eas.json`) ou pipeline de publicação incluídos neste diretório.

Para gerar e distribuir um APK/AAB Android, ou um pacote iOS, configure um fluxo de build de produção compatível com Expo e as credenciais da equipe. Consulte a [documentação de builds do Expo](https://docs.expo.dev/build/setup/) e configure os perfis e identificadores do aplicativo antes de iniciar uma publicação.

Não compartilhe builds de desenvolvimento como se fossem versões de produção. Para publicação, configure também uma URL de API de produção com HTTPS, autenticação e banco devidamente preparados; não aponte um app publicado para o IP local do computador.

## Solução de problemas

### O app mostra “Não foi possível conectar à API”

1. Confirme que o backend está em execução e que `/api/health` responde no computador.
2. Confira `EXPO_PUBLIC_API_URL` no `.env` do app: host, porta e protocolo devem estar corretos, sem incluir `/api` ao final da URL base.
3. Em telefone físico, use o IPv4 atual do computador; não use `localhost`, `127.0.0.1` ou `10.0.2.2`.
4. Abra `http://IP_DO_COMPUTADOR:3000/api/health` no navegador do telefone.
5. Se o navegador não abrir, verifique Firewall do Windows, rede de convidados, isolamento de clientes Wi-Fi e regras do roteador. Estar na mesma rede Wi-Fi não garante que os dispositivos possam se comunicar entre si.
6. Se a rede bloquear a comunicação local, teste em uma rede confiável sem isolamento ou conecte o telefone ao hotspot do computador.
7. Depois de mudar o `.env`, pare o Expo e rode `npx expo start --lan -c`; abra novamente o QR code no Expo Go.
8. Se o navegador do telefone acessa a API, mas o app não, confira se abriu o QR code mais recente e se o bundle foi reconstruído com o endereço correto. O alerta de conexão inclui a URL usada pelo app.

### A tela do Expo Go não carrega

- Confirme que o telefone e o computador conseguem se comunicar e que o servidor Metro continua em execução.
- Feche sessões antigas do Expo e leia o QR code exibido pela sessão atual.
- Limpe o cache com `npx expo start --lan -c`.
- Verifique se a versão do Expo Go instalada é compatível com o SDK do projeto e consulte a documentação do SDK 58.
- Se a rede bloquear o Metro, tente outra rede de desenvolvimento ou o modo túnel do Expo. Isso não corrige um endereço de API incorreto ou inacessível.

### O login retorna credencial inválida

- Confirme se o backend e o banco de dados corretos estão ativos.
- Verifique se o usuário existe, está ativo e tem credenciais válidas para o aplicativo mobile.
- O app usa `POST /api/auth/login`; não altere para o endpoint administrativo exclusivo do site.
- Não inclua a senha em mensagens de erro, logs compartilhados, README ou commits.

### A lista ou o dashboard não carrega

- Confirme que o login foi concluído e que o token ainda é válido.
- Abra a aba Serviços ou volte ao Início para disparar uma nova consulta.
- Verifique se o backend responde e consulte a mensagem apresentada na tela.
- Uma lista vazia pode significar que não existem ordens correspondentes no banco; o app não cria dados fictícios.

### A câmera, galeria ou foto não funciona

- Permita o acesso à câmera ou às fotos quando o sistema pedir.
- Confirme que o formato é JPEG, PNG ou WebP e que a imagem respeita o limite aceito pelo backend.
- Confira se o backend está acessível e se o usuário autenticado ainda possui uma sessão válida.

### `npm ci` falha

- Confirme que o comando está sendo executado na pasta `meu-app`.
- Verifique versões de Node.js e npm e se o `package-lock.json` está presente e íntegro.
- Consulte a mensagem do npm antes de apagar cache ou lockfile; não remova o lockfile como primeira tentativa, pois ele registra as versões instaladas.

## Segurança e dados locais

- `.env` e `.env*.local` são ignorados pelo Git. Não os force para um commit.
- `EXPO_PUBLIC_API_URL` fica visível no bundle do app; nunca coloque segredos nessa variável.
- Não grave tokens, senhas, credenciais de banco ou dados pessoais no README, no código ou em logs.
- Use contas de teste para desenvolvimento. Não reutilize senhas de teste em outros serviços.
- O token JWT atual fica somente em memória; não é persistido após fechar o app.
- O aplicativo depende da autenticação e autorização do backend. A interface mobile não substitui as validações do servidor.
- Para ambientes publicados, use HTTPS e configure autenticação, CORS, banco de dados, segredos e backups no backend.

## Projetos relacionados

- [README do backend](../teleGestaoBackend/README.md): instalação da API, banco de dados, migrações, endpoints e segurança.
- [README do site administrativo](../teleGestaoWeb/README.md): instalação do frontend web, execução e fluxos administrativos.
