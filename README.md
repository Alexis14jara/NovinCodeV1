# NovinCode

Generador profesional de vídeos de programación animados directamente en el navegador, diseñado con una estética oscura, beige y blanco. **100% gratuito, privado, sin backend y compatible con funcionamiento offline y GitHub Pages.**

## Características principales

- **Editor de código con resaltado real (Shiki)**: Detección automática de lenguaje y soporte para JavaScript, TypeScript, TSX/JSX, Python, HTML, CSS, JSON, Java, C, C++, C#, PHP, Ruby, Go, Rust, SQL, Bash, Kotlin, Swift, Dart, YAML y Markdown.
- **Motor de escritura animada determinista**: 6 modos (`Constante`, `Natural`, `Rápida`, `Lenta`, `Por bloques` y `Personalizada`), pausas inteligentes, líneas iniciales pre-escritas, cursor personalizable y simulación opcional de errores/correcciones.
- **14+ temas integrados + Editor de temas personalizados** guardado en `localStorage`.
- **7 estilos de ventana** (`macOS`, `Windows`, `VS Code`, `Minimalista`, `Terminal`, `Navegador`, `Personalizada`) con controles individuales para todos los elementos decorativos y modo "Solo código".
- **Sistema de sonido local**: 3 perfiles mecánicos (**Mecánico 1**, **Mecánico 2** y **Mecánico 3**) desde `public/sounds/mis-sonidos/` más perfiles clásicos (`Silencioso`, `Portátil`, `Retro`, `Futurista`, `Sin sonido`), efectos de `Enter`, `Backspace` y finalización, limitador de frecuencia y renderizado exacto vía `Web Audio API` y `OfflineAudioContext`.
- **Exportación local a MP4 y WebM**:
  - **MP4 (H.264 + AAC)** mediante `WebCodecs` + `Mediabunny` sobre un Canvas dedicado.
  - **WebM (VP9/VP8 + Opus)** vía `WebCodecs` + `Mediabunny` con alternativa automática `MediaRecorder` + `captureStream`.
- **Presets y Proyectos**: 7 presets listos para usar (`Minimal Dark`, `Developer`, `MacBook`, `Terminal`, `Cyberpunk`, `Clean Code`, `Cinematic`), guardado local y exportación/importación `.json`.
- **Offline & GitHub Pages**: Incluye `Service Worker` (`public/sw.js`) y workflow automático en `.github/workflows/deploy.yml`.

## Desarrollo local

```bash
npm install
npm run dev
```

## Compilación estática

```bash
npm run build
npm run preview
```
