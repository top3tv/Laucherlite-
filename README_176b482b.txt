Mi Box Launcher MX9 - Android 7.1

Requisitos:
- Android Studio compatível com Android Gradle Plugin 3.5.4
- JDK 8
- Android SDK Platform 28 instalado

Como abrir:
1. Extraia a pasta MiBoxLauncherMX9-Android71.
2. No Android Studio, escolha Open e selecione a pasta raiz (a que contém settings.gradle).
3. Aguarde a sincronização do Gradle.
4. Use Build > Build Bundle(s) / APK(s) > Build APK(s).

APK debug:
app/build/outputs/apk/debug/app-debug.apk

Compatibilidade:
- minSdk 25 (Android 7.1)
- targetSdk 28

Notas:
- O launcher consulta atividades com as categorias LEANBACK_LAUNCHER e LAUNCHER.
- A ROM do aparelho pode restringir quais atividades aparecem.
- O botão Memória abre as configurações de aplicativos/memória disponíveis no sistema.
- Android não permite que um launcher comum force a limpeza geral da RAM. O sistema gerencia processos; encerrar processos à força pode piorar o desempenho.
- O código é um projeto-fonte. Não é um APK compilado e não foi testado no MX9 físico.
