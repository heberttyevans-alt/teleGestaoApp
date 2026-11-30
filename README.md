# TeleGestao Mobile

O app usa somente a API do `teleGestaoBackend`; não mantém ordens ou perfil de demonstração.

## Conectar à API

Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL`:

- Emulador Android: `http://10.0.2.2:3000`
- Dispositivo físico: use o IP local do computador que executa o backend, na mesma rede.

Inicie o backend antes do app:

```powershell
cd ..\teleGestaoBackend
npm run dev
```

Em outro terminal:

```powershell
cd ..\meu-app
npm start
```

O app autentica pela API e consulta o perfil, dashboard e ordens usando o JWT. As preferências, disponibilidade e foto do perfil são persistidas no banco. Fotos JPEG, PNG e WebP são armazenadas no banco, até 5 MB.

O JWT é mantido na memória do app; após reiniciar o aplicativo, o usuário precisa entrar novamente.
