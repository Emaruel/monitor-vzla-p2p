# Guía Paso a Paso: Desplegar Proxy Server en Railway.app

Esta guía te llevará paso a paso para desplegar el `proxy-server.js` en Railway.app y obtener la URL que necesitas para tu app Android.

---

## 📋 Prerequisitos

- [ ] Cuenta de GitHub (crear en https://github.com si no tienes)
- [ ] Tu código debe estar en un repositorio de GitHub
- [ ] Cuenta de Railway.app (la crearás en el paso 1)

---

## 🚀 Paso 1: Subir tu Código a GitHub

### Opción A: Si ya tienes Git configurado

```bash
# Navega a tu proyecto
cd c:\Users\Usuario\Downloads\monitor-vzla-p2p

# Inicializar git (si no lo has hecho)
git init

# Agregar archivos
git add .

# Hacer commit
git commit -m "Preparar proyecto para deployment en Railway"

# Crear repositorio en GitHub
# Ve a https://github.com/new y crea un nuevo repositorio llamado "vzla-trader"

# Conectar con tu repositorio (reemplaza TU-USUARIO)
git remote add origin https://github.com/TU-USUARIO/vzla-trader.git

# Subir código
git branch -M main
git push -u origin main
```

### Opción B: Usar GitHub Desktop (más fácil)

1. **Descarga GitHub Desktop**: https://desktop.github.com/
2. **Instala y abre** GitHub Desktop
3. **Sign in** con tu cuenta de GitHub
4. Click en **"Add"** → **"Add Existing Repository"**
5. Selecciona la carpeta: `c:\Users\Usuario\Downloads\monitor-vzla-p2p`
6. Click en **"Publish repository"** en la barra superior
7. Nombra el repositorio: `vzla-trader`
8. Desmarca **"Keep this code private"** si quieres que sea público (recomendado para Railway free tier)
9. Click en **"Publish Repository"**

✅ **Confirmación**: Ve a `https://github.com/TU-USUARIO/vzla-trader` y verifica que tu código esté ahí

---

## 🎯 Paso 2: Crear Cuenta en Railway.app

1. **Ve a**: https://railway.app/

2. **Click en "Login"** (esquina superior derecha)

3. **Selecciona "Login with GitHub"**
   - Esto te redirigirá a GitHub
   - Click en **"Authorize Railway"**
   - Regresarás a Railway automáticamente

4. **Completa tu perfil** (si te lo pide):
   - Nombre
   - Email (usará el de tu GitHub)

✅ **Confirmación**: Deberías ver el dashboard de Railway

---

## 🚂 Paso 3: Crear Nuevo Proyecto en Railway

1. **En el Dashboard de Railway**, click en **"New Project"**

2. **Selecciona**: **"Deploy from GitHub repo"**

3. **Autoriza Railway** (si es la primera vez):
   - Click en **"Configure GitHub App"**
   - Selecciona tu cuenta de GitHub
   - Elige una opción:
     - **All repositories** (más fácil) - Railway tendrá acceso a todos
     - **Only select repositories** - Selecciona solo `vzla-trader`
   - Click en **"Install & Authorize"**

4. **Selecciona tu repositorio**:
   - Busca y click en **`vzla-trader`** (o como lo hayas nombrado)

5. **Railway detectará automáticamente** que es un proyecto Node.js

6. **Click en "Deploy Now"**

✅ **Confirmación**: Verás una pantalla con el deployment en progreso

---

## ⏳ Paso 4: Esperar el Deployment

Railway comenzará a:
1. ✅ Clonar tu repositorio
2. ✅ Detectar que es Node.js
3. ✅ Ejecutar `npm install`
4. ✅ Ejecutar `npm start` (que inicia `proxy-server.js`)

**Esto toma 1-3 minutos**

Verás logs en tiempo real que se ven así:
```
Building...
Installing dependencies...
added 87 packages in 15s
Starting application...
🚀 Proxy CORS corriendo en http://localhost:3001
✓ Deployment successful
```

✅ **Confirmación**: Cuando veas "Deployment successful" o un ✓ verde, está listo

---

## 🌐 Paso 5: Obtener la URL Pública

1. **En la pantalla del proyecto**, click en tu servicio (debería decir algo como "vzla-trader")

2. **Ve a la pestaña "Settings"** (⚙️ icono de engranaje)

3. **Scroll down hasta "Networking"**

4. **Click en "Generate Domain"**
   - Railway generará automáticamente una URL
   - Se verá algo como: `vzla-trader-production.up.railway.app`

5. **Copia la URL completa**
   - Por ejemplo: `https://vzla-trader-production.up.railway.app`

✅ **Confirmación**: Prueba la URL en tu navegador:
   - Ve a: `https://TU-URL-AQUI.up.railway.app/api/bcv`
   - Deberías ver una respuesta JSON con la tasa del BCV

---

## 🔧 Paso 6: Actualizar tu App con la Nueva URL

Ahora necesitas actualizar `src/App.jsx` con la URL de Railway:

1. **Abre** `c:\Users\Usuario\Downloads\monitor-vzla-p2p\src\App.jsx`

2. **Busca** estas líneas (aproximadamente línea 10-15):

```javascript
const BINANCE_PROXY_URL = 'http://localhost:3001/api/binance-p2p';
const BCV_PROXY_URL = 'http://localhost:3001/api/bcv';
```

3. **Reemplaza** con tu URL de Railway:

```javascript
// Reemplaza TU-URL-AQUI con tu URL real de Railway
const BINANCE_PROXY_URL = 'https://vzla-trader-production.up.railway.app/api/binance-p2p';
const BCV_PROXY_URL = 'https://vzla-trader-production.up.railway.app/api/bcv';
```

4. **Guarda el archivo**

---

## 🔄 Paso 7: Rebuild y Sync

Ahora que cambiaste las URLs, necesitas reconstruir la app:

```bash
# Navega al proyecto
cd c:\Users\Usuario\Downloads\monitor-vzla-p2p

# Rebuild
npm run build

# Sync con Android
npx cap sync android
```

✅ **Confirmación**: Deberías ver:
```
✓ built in XX.XXs
✓ Sync finished in X.XXs
```

---

## ✅ Paso 8: Verificar que Todo Funcione

### Verificación 1: Probar el Proxy en el Navegador

Abre tu navegador y ve a:
```
https://TU-URL-RAILWAY.up.railway.app/api/bcv
```

Deberías ver algo como:
```json
{
  "rate": 54.32,
  "source": "ExchangeRate API",
  "lastUpdate": "2025-11-30"
}
```

### Verificación 2: Probar la App Web Localmente

```bash
npm run dev
```

Ve a `http://localhost:5173` y verifica que carguen las tasas correctamente.

### Verificación 3: Generar APK (siguiente paso)

Si las verificaciones anteriores funcionan, ya puedes generar el APK siguiendo el **Paso 3** de [DEPLOYMENT.md](file:///c:/Users/Usuario/Downloads/monitor-vzla-p2p/DEPLOYMENT.md#-generar-el-apk)

---

## 🎉 ¡Listo! Tu Proxy Está Desplegado

**Resumen de lo que tienes ahora:**
- ✅ Proxy server corriendo 24/7 en Railway
- ✅ URL pública: `https://tu-app.up.railway.app`
- ✅ App actualizada con la nueva URL
- ✅ Build sincronizado con Android

---

## 📊 Monitorear tu Deployment

### Ver Logs en Tiempo Real

1. Ve a tu proyecto en Railway
2. Click en la pestaña **"Deployments"**
3. Click en el deployment activo
4. Verás los logs del servidor en tiempo real

### Verificar Uso y Límites

Railway free tier incluye:
- ✅ 500 horas de ejecución/mes (suficiente para 24/7)
- ✅ $5 de crédito gratis mensual
- ✅ Banda ancha ilimitada

Para verificar tu uso:
1. Click en tu avatar (esquina superior derecha)
2. Click en **"Account Settings"**
3. Ve a **"Usage"**

---

## 🔄 Actualizar el Código en el Futuro

Si haces cambios al `proxy-server.js`:

### Opción A: Con Git (terminal)

```bash
# Hacer cambios en proxy-server.js
# Guardar archivo

# Commit y push
git add proxy-server.js
git commit -m "Actualizar proxy server"
git push origin main
```

Railway **automáticamente detectará** el cambio y redesplegará en 1-2 minutos.

### Opción B: Con GitHub Desktop

1. Abre GitHub Desktop
2. Verás los cambios en la barra lateral izquierda
3. Escribe un mensaje de commit (ej: "Actualizar proxy")
4. Click en **"Commit to main"**
5. Click en **"Push origin"**

Railway redesplegará automáticamente.

---

## 🐛 Troubleshooting Común

### Error: "Application failed to respond"

**Causa**: El puerto no está configurado correctamente

**Solución**: Verifica que `proxy-server.js` tenga:
```javascript
const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
```

Railway asigna el puerto automáticamente vía `process.env.PORT`.

### Error: "Module not found"

**Causa**: Dependencias no instaladas

**Solución**: Verifica que `package.json` tenga:
```json
{
  "dependencies": {
    "express": "^5.1.0",
    "cors": "^2.8.5"
  }
}
```

### El deployment no inicia

**Causa**: Falta el script `start`

**Solución**: Ya lo agregamos, pero verifica en `package.json`:
```json
{
  "scripts": {
    "start": "node proxy-server.js"
  }
}
```

### CORS sigue dando error

**Causa**: La URL del proxy no está actualizada en App.jsx

**Solución**: 
1. Verifica que cambiaste `http://localhost:3001` por tu URL de Railway
2. Hiciste `npm run build` después del cambio
3. Hiciste `npx cap sync android`

---

## 💰 Costos y Límites

**Railway Free Tier:**
- ✅ **Gratis completamente** para proyectos pequeños como este
- ✅ 500 horas/mes (tu app usa ~730 si está 24/7, pero con $5 de crédito es suficiente)
- ✅ $5 USD de crédito mensual gratis
- ✅ No requiere tarjeta de crédito inicialmente

**Si excedes el free tier:**
- Railway te avisará por email
- Puedes agregar tarjeta y pagar solo lo que uses (~$1-3/mes para este proyecto)

---

## 📱 Siguiente Paso: Generar el APK

Una vez que tengas el proxy desplegado y funcionando:

1. **Instalar prerequisitos**:
   - Java JDK 17: https://adoptium.net/temurin/releases/
   - Android Studio: https://developer.android.com/studio

2. **Generar APK**:
   ```bash
   npx cap open android
   ```
   
   Luego en Android Studio:
   - `Build` > `Build Bundle(s) / APK(s)` > `Build APK(s)`

Ver guía completa en [DEPLOYMENT.md § Generar el APK](file:///c:/Users/Usuario/Downloads/monitor-vzla-p2p/DEPLOYMENT.md#-generar-el-apk)

---

## 📚 Recursos Adicionales

- **Documentación Railway**: https://docs.railway.app/
- **Railway Discord**: https://discord.gg/railway (soporte comunitario)
- **Railway Status**: https://status.railway.app/ (verificar si hay problemas)

---

## ✅ Checklist Final

Antes de continuar al siguiente paso, verifica:

- [ ] Código subido a GitHub
- [ ] Cuenta de Railway creada
- [ ] Proyecto desplegado en Railway
- [ ] URL pública generada
- [ ] URL probada en navegador (retorna JSON)
- [ ] `App.jsx` actualizado con nueva URL
- [ ] `npm run build` ejecutado exitosamente
- [ ] `npx cap sync android` ejecutado
- [ ] App probada localmente (opcional)

**Si todos están ✅, estás listo para generar el APK!** 🎉
