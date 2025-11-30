# Vzla Trader - Guía de Despliegue y Generación de APK

Esta guía te ayudará a generar el APK de Android y desplegar el servidor proxy necesario para que la aplicación funcione.

## 📋 Tabla de Contenidos

1. [Prerequisitos](#prerequisitos)
2. [Desplegar el Servidor Proxy](#desplegar-el-servidor-proxy)
3. [Actualizar URLs en la App](#actualizar-urls-en-la-app)
4. [Generar el APK](#generar-el-apk)
5. [Personalizar Iconos](#personalizar-iconos)

---

## 🔧 Prerequisitos

Para generar el APK necesitas tener instalado:

### Requerimientos Obligatorios

1. **Java JDK 17** (requerido por Gradle)
   - Descarga: https://adoptium.net/temurin/releases/
   - Verifica la instalación: `java -version`

2. **Android Studio** (recomendado) o Android Command Line Tools
   - Descarga Android Studio: https://developer.android.com/studio
   - O solo SDK Tools: https://developer.android.com/studio#command-tools

3. **Variables de Entorno**
   
   Configura estas variables en Windows:
   
   ```powershell
   # JAVA_HOME
   setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot"
   
   # ANDROID_HOME (ajusta la ruta según tu instalación)
   setx ANDROID_HOME "C:\Users\Usuario\AppData\Local\Android\Sdk"
   
   # Agrega al PATH
   setx PATH "%PATH%;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools"
   ```

---

## 🚀 Desplegar el Servidor Proxy

Tu aplicación necesita el servidor proxy (`proxy-server.js`) ejecutándose en un servidor accesible desde Internet.

### Opción 1: Railway.app (Recomendado - Gratis)

1. **Crear cuenta en Railway**
   - Ve a https://railway.app y crea una cuenta (puedes usar GitHub)

2. **Crear nuevo proyecto**
   - Click en "New Project" → "Deploy from GitHub repo"
   - Conecta tu repositorio de GitHub (debes subir tu código primero)
   - O usa "Empty Project" para deployment manual

3. **Configurar el deployment**
   
   Crea un archivo `railway.json` en la raíz del proyecto:
   
   ```json
   {
     "$schema": "https://railway.app/railway.schema.json",
     "build": {
       "builder": "NIXPACKS"
     },
     "deploy": {
       "startCommand": "node proxy-server.js",
       "restartPolicyType": "ON_FAILURE",
       "restartPolicyMaxRetries": 10
     }
   }
   ```

4. **Actualizar package.json**
   
   Asegúrate de tener el script de inicio:
   
   ```json
   {
     "scripts": {
       "start": "node proxy-server.js",
       "proxy": "node proxy-server.js"
     }
   }
   ```

5. **Deploy**
   - Railway detectará automáticamente tu app Node.js
   - Te dará una URL como: `https://tu-app.up.railway.app`
   - Copia esta URL, la necesitarás para la app móvil

### Opción 2: Render.com (Alternativa Gratis)

1. Ve a https://render.com y crea una cuenta
2. Click en "New +" → "Web Service"
3. Conecta tu repositorio de GitHub
4. Configura:
   - **Build Command**: `npm install`
   - **Start Command**: `node proxy-server.js`
5. Click en "Create Web Service"
6. Obtendrás una URL como: `https://tu-app.onrender.com`

### Opción 3: Fly.io (Avanzado)

```bash
# Instalar flyctl
powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"

# Login
fly auth login

# Crear app
fly launch

# Deploy
fly deploy
```

---

## 🔄 Actualizar URLs en la App

Una vez tengas el servidor proxy desplegado, actualiza las URLs en `App.jsx`:

### Antes (desarrollo local):
```javascript
const BINANCE_PROXY_URL = 'http://localhost:3001/api/binance-p2p';
const BCV_PROXY_URL = 'http://localhost:3001/api/bcv';
```

### Después (producción):
```javascript
// Reemplaza con tu URL de Railway/Render/Fly
const BINANCE_PROXY_URL = 'https://tu-app.up.railway.app/api/binance-p2p';
const BCV_PROXY_URL = 'https://tu-app.up.railway.app/api/bcv';
```

**Importante:** Después de cambiar las URLs:

```bash
# Rebuild la app
npm run build

# Sincronizar con Android
npx cap sync android
```

---

## 📱 Generar el APK

### Método 1: Usando Android Studio (Recomendado)

1. **Abrir el proyecto en Android Studio**
   
   ```bash
   npx cap open android
   ```

2. **Esperar a que Gradle sincronice**
   - Primera vez puede tardar varios minutos
   - Verás la sincronización en la barra inferior

3. **Generar APK Debug (para pruebas)**
   
   - Menu: `Build` → `Build Bundle(s) / APK(s)` → `Build APK(s)`
   - Espera a que compile (varios minutos)
   - Click en "locate" cuando termine
   - El APK estará en: `android/app/build/outputs/apk/debug/app-debug.apk`

4. **Generar APK Release (para publicar)**
   
   Primero necesitas crear un keystore:
   
   ```bash
   # Navega a la carpeta android/app
   cd android/app
   
   # Genera el keystore
   keytool -genkey -v -keystore vzla-trader-release.keystore -alias vzla-trader -keyalg RSA -keysize 2048 -validity 10000
   ```
   
   Luego crea `android/key.properties`:
   
   ```properties
   storePassword=TU_PASSWORD_AQUI
   keyPassword=TU_PASSWORD_AQUI
   keyAlias=vzla-trader
   storeFile=vzla-trader-release.keystore
   ```
   
   Actualiza `android/app/build.gradle`:
   
   ```gradle
   // Antes de android {
   def keystoreProperties = new Properties()
   def keystorePropertiesFile = rootProject.file('key.properties')
   if (keystorePropertiesFile.exists()) {
       keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
   }
   
   android {
       ...
       signingConfigs {
           release {
               keyAlias keystoreProperties['keyAlias']
               keyPassword keystoreProperties['keyPassword']
               storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
               storePassword keystoreProperties['storePassword']
           }
       }
       buildTypes {
           release {
               signingConfig signingConfigs.release
               minifyEnabled false
               proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
           }
       }
   }
   ```
   
   Genera el APK:
   - Menu: `Build` → `Generate Signed Bundle / APK`
   - Selecciona `APK`
   - Elige tu keystore
   - Selecciona `release`
   - El APK estará en: `android/app/build/outputs/apk/release/app-release.apk`

### Método 2: Usando Línea de Comandos (Gradle)

**APK Debug:**
```bash
cd android
./gradlew assembleDebug
# Windows: gradlew.bat assembleDebug

# APK en: android/app/build/outputs/apk/debug/app-debug.apk
```

**APK Release:**
```bash
cd android
./gradlew assembleRelease
# Windows: gradlew.bat assembleRelease

# APK en: android/app/build/outputs/apk/release/app-release.apk
```

---

## 🎨 Personalizar Iconos

Los iconos por defecto de Capacitor son genéricos. Para personalizarlos:

### Opción 1: Generador Online (Más Fácil)

1. Ve a https://icon.kitchen/
2. Sube una imagen cuadrada (1024x1024px recomendado)
3. Configura para Android
4. Descarga el paquete
5. Extrae y copia a `android/app/src/main/res/`

### Opción 2: Manual

1. **Crear el icono base** (1024x1024px)
   - Diseña tu icono en Photoshop, Figma, o Canva
   - Colores sugeridos: Bandera de Venezuela (amarillo, azul, rojo)
   - Incluye símbolo de trading/gráficas

2. **Generar todas las densidades**
   
   Usa https://appicon.co/ o https://romannurik.github.io/AndroidAssetStudio/
   
   Necesitas estos tamaños:
   - mipmap-mdpi: 48x48
   - mipmap-hdpi: 72x72
   - mipmap-xhdpi: 96x96
   - mipmap-xxhdpi: 144x144
   - mipmap-xxxhdpi: 192x192

3. **Reemplazar iconos**
   
   Copia los archivos a:
   ```
   android/app/src/main/res/
   ├── mipmap-mdpi/ic_launcher.png
   ├── mipmap-hdpi/ic_launcher.png
   ├── mipmap-xhdpi/ic_launcher.png
   ├── mipmap-xxhdpi/ic_launcher.png
   └── mipmap-xxxhdpi/ic_launcher.png
   ```

4. **Splash Screen** (opcional)
   
   Crea una imagen 2732x2732px con:
   - Fondo degradado oscuro (#0f172a → #1e293b)
   - Logo centrado
   - Texto "Vzla Trader"
   
   Guárdala como: `android/app/src/main/res/drawable/splash.png`

### Después de cambiar iconos:

```bash
# Rebuild y sincroniza
npm run build
npx cap sync android
```

---

## 🧪 Probar la APK

### En un dispositivo físico:

1. Habilita "Modo Desarrollador" en tu Android
2. Activa "Instalación de fuentes desconocidas"
3. Transfiere el APK a tu teléfono
4. Instala y prueba

### En un emulador:

```bash
# Instalar en emulador corriendo
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

---

## ✅ Checklist de Deployment

- [ ] Servidor proxy desplegado en Railway/Render/Fly
- [ ] URLs actualizadas en `App.jsx` con la URL del proxy
- [ ] `npm run build` ejecutado exitosamente
- [ ] `npx cap sync android` ejecutado
- [ ] Java JDK 17 instalado
- [ ] Android Studio instalado y configurado
- [ ] Variables de entorno configuradas (JAVA_HOME, ANDROID_HOME)
- [ ] APK generado y probado
- [ ] Iconos personalizados (opcional)
- [ ] Keystore creado para release (si vas a publicar)

---

## 🐛 Troubleshooting

### Error: "JAVA_HOME is not set"
```powershell
setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot"
```

### Error: "SDK location not found"
Crea `android/local.properties`:
```properties
sdk.dir=C:\\Users\\Usuario\\AppData\\Local\\Android\\Sdk
```

### Error: "Gradle sync failed"
```bash
cd android
./gradlew clean
```

### APK no instala en el teléfono
- Verifica que hayas habilitado "Fuentes desconocidas"
- Desinstala versiones anteriores primero
- Verifica que el APK no esté corrupto

---

## 📚 Recursos Adicionales

- [Documentación oficial de Capacitor](https://capacitorjs.com/docs)
- [Guía de publicación en Google Play](https://developer.android.com/studio/publish)
- [Railway Docs](https://docs.railway.app/)
- [Render Docs](https://render.com/docs)

---

## 🎉 ¡Felicidades!

Si llegaste hasta aquí, ya deberías tener tu APK de **Vzla Trader** lista para instalar y probar.

**Próximos pasos sugeridos:**
1. Probar la app en varios dispositivos
2. Optimizar el rendimiento
3. Agregar notificaciones push cuando cambien las tasas
4. Publicar en Google Play Store
