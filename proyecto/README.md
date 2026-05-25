# Task App - Arquitectura Offline-First 📱

Aplicación móvil construida con **React Native** y **Expo Router**, enfocada en brindar una experiencia de usuario fluida sin conexión a internet utilizando una arquitectura **Offline-First**. 

---

## 🛠️ Instrucciones de Instalación y Ejecución

Dado que esta aplicación incluye librerías con código nativo profundo (como WatermelonDB y Reanimated), **no es compatible con Expo Go**. Es necesario realizar una compilación nativa (Prebuild) o utilizar EAS Build.

### 1. Requisitos Previos
- Node.js (>= 18)
- Android Studio configurado con un emulador (o un dispositivo físico conectado).
- Cuenta de Expo (opcional, para usar EAS Build).

### 2. Configuración Local
Clona el repositorio e instala las dependencias:
```bash
npm install
```

### 3. Generación de Código Nativo (Prebuild)
Para construir las carpetas nativas correctas e inyectar configuraciones críticas (como el ícono de la app o los permisos de `WAKE_LOCK` en Android), debes generar la carpeta `android` limpia:
```bash
npx expo prebuild --platform android --clean
```

### 4. Ejecución en Entorno de Desarrollo
Para compilar e instalar la aplicación en tu emulador o dispositivo Android conectado por USB:
```bash
npx expo run:android
```
*(Nota: Si usas Windows, asegúrate de que tu variable de entorno `ANDROID_HOME` esté correctamente configurada apuntando a tu SDK de Android).*

### 5. Generación de Binarios para Producción (EAS Build)
El proyecto ya cuenta con un archivo `.easignore` global configurado para optimizar el tamaño de subida ignorando carpetas pesadas (como `node_modules`).
- **Para generar un `.apk` instalable directamente (Testing):**
  ```bash
  eas build -p android --profile preview
  ```
- **Para generar un `.aab` (Para subir a la Play Store):**
  ```bash
  eas build -p android --profile production
  ```

---

## 🏗️ Arquitectura Offline-First y WatermelonDB

La aplicación fue diseñada con una mentalidad **Offline-First**. Esto significa que la aplicación no se comunica directamente con la API en la nube al momento de interactuar con la UI.

### El flujo de datos:
`API Externa` 🔄 `Sincronizador` ⬇️ `Base de Datos Local (WatermelonDB)` ↔️ `Interfaz de Usuario`

1. **La Interfaz de Usuario (UI)** *solo* lee y escribe información en la base de datos local del dispositivo. Esto garantiza un rendimiento a 60 FPS, animaciones impecables y acceso instantáneo sin pantallas de carga.
2. **El Sincronizador** actúa en segundo plano descargando o empujando datos cuando detecta que hay conexión a internet, realizando una mezcla de datos inteligente (Merge) y cuidando que las ediciones locales (`is_dirty`) no se sobrescriban.

### ¿Por qué elegimos WatermelonDB sobre Realm o SQLite puro?
- **Rendimiento Escalable:** WatermelonDB fue construido sobre SQLite pero está diseñado para manejar decenas de miles de registros en React Native de forma asíncrona.
- **Observabilidad Nativa:** A diferencia de otras bases de datos donde debes "preguntar" si hay cambios, WatermelonDB provee el decorador `@withObservables`. La UI se "suscribe" a la base de datos y se re-renderiza en automático y de forma quirúrgica solo cuando los registros que está observando cambian.
- **Lazy Loading Estricto:** Nunca carga la base de datos entera a la memoria (problema común en herramientas más antiguas). Solo pide al disco la fila específica que se requiere dibujar en pantalla.

---

## 🤖 Uso de IA

El desarrollo de este proyecto se apoyó profundamente en herramientas de Inteligencia Artificial para acelerar el flujo de trabajo y resolver cuellos de botella técnicos complejos.

### Herramientas Utilizadas:
- **Asistente de Código basado en IA (Agente Autónomo):** Empleado directamente en el entorno de desarrollo para auditar la base de código, refactorizar componentes, y diagnosticar errores de compilación profunda.

### Tareas Asistidas:
1. **Resolución de Errores Nativos y Prebuild:** Se usó IA para diagnosticar por qué la app generaba excepciones `Uncaught Promise` y crasheos en la compilación de Android. La IA sugirió correctamente reescribir permisos en `app.json`, limpiar el directorio `android` y recrear el archivo `local.properties`.
2. **Refactorización de Componentes (AvatarView):** Se transicionó un módulo nativo custom (escrito en Kotlin) a un componente puro y universal de React Native, analizando el comportamiento del código Java y replicando sus algoritmos de hashing visual en TypeScript.
3. **Optimización de Empaquetado y Configuración CI/CD:** Intervención para analizar por qué EAS Build estaba subiendo 410 MB de información residual. La IA investigó el árbol de Git y escribió reglas `.easignore` anidadas para evitar colapsos en la nube.
4. **UX/UI y Animaciones:** Se construyeron interfaces completas "Glassmorphism" con animaciones interactivas usando `react-native-reanimated`.

### La importancia de la Supervisión Humana:
Aunque la IA generó soluciones rápidamente, la **supervisión fue la clave del éxito**. 
La IA por sí sola no comprende el contexto completo del ciclo de compilación ni el objetivo final de negocio. Como desarrollador, mi labor fue guiar a la IA hacia los archivos correctos, rechazar soluciones superficiales, aportar contexto del entorno de desarrollo específico de mi máquina (como el manejo de directorios en Git) y probar cada comando de compilación en mi emulador físico, para finalmente orquestar todos los fragmentos que la IA proponía en una aplicación final coherente y libre de bloqueos.
