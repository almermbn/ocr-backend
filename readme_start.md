# Lembretes de configuração e release

## Bloqueio de versão do app (Android / iOS)

O app mobile consulta `GET /app/versao` ao abrir e ao voltar para o primeiro plano. Se a versão instalada for menor que a mínima da plataforma, um modal em tela cheia impede o uso até atualizar. No navegador (PC) a verificação não roda.

### Variáveis no `.env` do backend

Sem elas o bloqueio fica desligado (a rota responde `null`).

```
APP_VERSAO_MINIMA_ANDROID=1.1
APP_URL_ATUALIZACAO_ANDROID=https://play.google.com/store/apps/details?id=<appId>
APP_VERSAO_MINIMA_IOS=1.1
APP_URL_ATUALIZACAO_IOS=https://apps.apple.com/app/id<id>
```

A URL pode ser a loja ou um link direto do APK. A comparação é por segmentos numéricos (1.2 < 1.10).

### Checklist a cada release do app

1. Subir `versionName` e `versionCode` em `boliche-orc/android/app/build.gradle` (hoje está em `1.0` / `1`). No iOS, subir `CFBundleShortVersionString` e o build.
2. Gerar o build (`npm run build` e `npx cap sync` no frontend) e publicar.
3. Só depois que a nova versão estiver disponível, atualizar `APP_VERSAO_MINIMA_*` no `.env` e reiniciar o backend. Se a mínima subir antes da publicação, todo mundo fica travado sem ter o que baixar.

### Pendências

- O `appId` do Capacitor ainda é `io.ionic.starter` (`boliche-orc/capacitor.config.ts`). Definir o id definitivo antes de publicar e usar o mesmo nas URLs acima.
- A pasta `ios` ainda não existe no frontend. Quando for gerada (`npx cap add ios`), o bloqueio já funciona sem alteração de código.
- O bloqueio falha aberto: se o backend estiver fora do ar, o app não trava.

## Catálogo de bolas (arsenal)

O frontend não chama a API do Lightning Bowl diretamente (CORS bloqueia origens não cadastradas). O backend faz proxy em `GET /arsenal/catalogo`, `GET /arsenal/catalogo/marcas` e `GET /arsenal/catalogo/:ballId`.

Variável opcional no `.env`, só se a URL base mudar:

```
LIGHTNING_BOWL_API_URL=https://balls.lightningbowl.de/api
```

Documentação da API: https://balls.lightningbowl.de/api/docs

## Análise de trajetória da bola (câmera)

Tela "Trajetória" no menu lateral do app. Só funciona no Android/iOS (câmera + processamento nativo). Nada de vídeo, upload ou API externa: a análise roda no aparelho e só coordenadas cruzam a bridge do Capacitor.

### Onde está cada parte

- Android: `boliche-orc/android/app/src/main/java/io/ionic/starter/trajetoria/` (plugin `TrajetoriaBola`, CameraX + OpenCV via Maven, registrado em `MainActivity`). Dependências em `android/app/build.gradle`, permissão de câmera no `AndroidManifest.xml`.
- iOS: `boliche-orc/ios-nativo/TrajetoriaBola/` com README de integração. Ainda não compilado (sem Mac). Precisa do `opencv2.xcframework` e do registro do plugin no `CAPBridgeViewController`.
- Web/TS: `boliche-orc/src/trajetoria/` (homografia, métricas, pontuação do posicionamento, histórico local), `src/plugins/trajetoria-bola.ts` (API do plugin), `src/views/Trajetoria.vue`, `src/components/trajetoria/`.
- Backend: `GET/POST/DELETE /trajetorias` (módulo `trajetorias`, tabela `trajetorias_jogadas`) para sincronizar o histórico. O app guarda localmente e sincroniza quando houver conexão.

### Como testar no Android

1. `npm run build` e `npx cap sync android` no frontend, depois `npx cap open android` e rodar no aparelho físico (o emulador não serve para câmera a 60 FPS).
2. Na tela Trajetória: escolher destro/canhoto, iniciar a câmera, enquadrar a pista inteira e esperar o indicador ficar verde (ou usar "Ajustar manualmente" e arrastar os quatro cantos: linha de falta esquerda/direita e pinos esquerda/direita).
3. "Iniciar rastreamento", jogar, conferir o resultado e salvar.

### Crash na abertura (corrigido em 2026-12-07)

- Causa: `new Mat()` em campos de `ControladorCamera`/`AnalisadorPosicionamento` rodava no `load()` do plugin, antes de `OpenCVLoader.initLocal()`. Qualquer objeto OpenCV criado antes do carregamento da lib nativa derruba o app com `UnsatisfiedLinkError`.
- Regra: todo código OpenCV no Android só pode rodar depois de `ControladorCamera.carregarOpenCV()` retornar `true`. O `load()` do plugin agora carrega a lib primeiro e nunca lança exceção.
- Para ver o log de um crash no aparelho: `adb logcat -b crash` ou `adb logcat *:E` com o celular no USB e depuração ativada (o `adb` fica em `%LOCALAPPDATA%\Android\Sdk\platform-tools`). Sem cabo, usar Logcat do Android Studio ou "Relatórios de bugs" nas opções do desenvolvedor.
- O APK debug tem ~150 MB porque o OpenCV vem para 4 ABIs; para publicar, gerar AAB (o Play Store entrega só a ABI do aparelho) ou usar `splits.abi` no Gradle.

### Mapeamento frame → tela (overlay)

- O preview nativo usa `FIT_CENTER` (Android) / `resizeAspect` (iOS) com fundo preto: o frame inteiro aparece na tela, com faixas em cima/embaixo em celulares altos. O overlay (`OverlayCalibracao.vue`) usa a mesma regra (`escala = min`), relativa à viewport do WebView e descontando o deslocamento do container. Não voltar para `FILL_CENTER`: ele corta as laterais e os cantos da pista somem da tela.
- Cantos detectados fora do frame aparecem como alça tracejada, fixada na borda visível, e a pontuação cai 20 pontos com a instrução de afastar a câmera.

### Ajustes finos prováveis em campo

- Limiares em `RastreadorBola.java` (`LIMIAR_DIFERENCA`, faixas de área) e em `AnalisadorPosicionamento.java` (Canny/Hough, `BRILHO_PINOS`).
- Pesos e limites da pontuação em `src/trajetoria/posicionamento.ts`.
- Sensibilidade do giroscópio em `MonitorMovimento` (`LIMITE_ROTACAO_RAD`).

## Acesso externo com um túnel só (ngrok free)

- Todas as rotas do backend ficam sob `/api` (`setGlobalPrefix('api')` em `src/main.ts`). Exemplo: `GET /api/app/versao`.
- O ngrok aponta para o Vite, não para o backend: `ngrok http 5173 --url https://<seu-dominio>.ngrok-free.dev`.
- O Vite (`vite.config.ts` do frontend) faz proxy de `/api` para `http://localhost:3000` e aceita o host `*.ngrok-free.dev`.
- Frontend `.env` (dev): `VITE_API_URL=/api`. Frontend `.env.production` (build do app Android): `VITE_API_URL=https://<seu-dominio>.ngrok-free.dev/api`.
- Rotina: subir o backend (`npm run start:dev`), subir o Vite (`npm run dev`), subir o ngrok na 5173. A URL do ngrok abre a versão web (com hot reload) e serve a API para o app Android ao mesmo tempo.
- Para gastar menos tráfego do ngrok: `npm run build` + `npm run preview` (porta 4173) e `ngrok http 4173`; o preview reaproveita o proxy e o allowedHosts.
