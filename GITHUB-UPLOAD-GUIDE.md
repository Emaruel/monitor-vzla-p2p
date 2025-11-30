# Guía Visual: Subir Código a GitHub con GitHub Desktop

## ✅ Paso 1: Descargar e Instalar GitHub Desktop

1. Ve a https://desktop.github.com/
2. Click en "Download for Windows"
3. Ejecuta el instalador GitHubDesktopSetup.exe
4. Espera a que termine la instalación

---

## 🔐 Paso 2: Iniciar Sesión en GitHub Desktop

1. **Abre GitHub Desktop** (se abrirá automáticamente después de instalar)

2. **Verás la pantalla de bienvenida:**
   - Click en **"Sign in to GitHub.com"**

3. **En el navegador que se abre:**
   - Si no tienes cuenta de GitHub:
     - Click en **"Create an account"**
     - Sigue los pasos para crear tu cuenta
   - Si ya tienes cuenta:
     - Ingresa tu usuario/email y contraseña
     - Click en **"Sign in"**

4. **Autoriza GitHub Desktop:**
   - Click en **"Authorize desktop"**
   - Se cerrará el navegador y volverás a GitHub Desktop

5. **Configura tu nombre y email:**
   - Usa tu nombre real o como quieras aparecer en los commits
   - Usa tu email de GitHub
   - Click en **"Finish"**

---

## 📂 Paso 3: Agregar tu Proyecto

1. **En GitHub Desktop**, click en **"File"** (arriba izquierda) → **"Add Local Repository"**

2. **Click en "Choose..."** y navega a:
   ```
   c:\Users\Usuario\Downloads\monitor-vzla-p2p
   ```

3. **Selecciona la carpeta** `monitor-vzla-p2p` y click en **"Seleccionar carpeta"**

4. **Verás un mensaje**: "This directory does not appear to be a git repository"
   - Click en **"create a repository"** (el link azul)

5. **En la ventana que aparece:**
   - **Name**: `vzla-trader` (puedes cambiarlo si quieres)
   - **Description**: `Monitor de tasas P2P de Venezuela - Aplicación Android`
   - **Git Ignore**: Selecciona `Node`
   - ✅ **Deja marcado** "Initialize this repository with a README"
   - Click en **"Create Repository"**

---

## ✅ Paso 4: Hacer el Primer Commit

1. **Verás todos tus archivos** en la columna izquierda (panel "Changes")

2. **En la parte inferior izquierda:**
   - **Summary (required)**: Escribe `Configuración inicial del proyecto Vzla Trader`
   - **Description (optional)**: Puedes dejarlo vacío o escribir algo como:
     ```
     - Aplicación React convertida a Android con Capacitor
     - Servidor proxy para APIs de Binance y BCV
     - Configuración para deployment en Railway
     ```

3. **Click en "Commit to main"** (botón azul grande)

---

## 🌐 Paso 5: Publicar en GitHub

1. **Verás un botón grande** arriba que dice **"Publish repository"**
   - Click en ese botón

2. **En la ventana que aparece:**
   - **Name**: `vzla-trader` (o tu nombre preferido)
   - **Description**: (opcional) `Monitor de tasas P2P de Venezuela`
   - **Keep this code private**: 
     - ✅ **Desmárcalo** (Railway free tier funciona mejor con repos públicos)
     - O déjalo marcado si prefieres privacidad (funcionará igual)
   - Click en **"Publish Repository"**

3. **Espera ~30 segundos** mientras sube todos los archivos

---

## 🎉 Paso 6: Verificar que Subió Correctamente

1. **En GitHub Desktop**, click en **"Repository"** (menú superior) → **"View on GitHub"**

2. **Se abrirá tu navegador** mostrando tu repositorio en GitHub

3. **Verifica que veas:**
   - ✅ Carpeta `src/`
   - ✅ Carpeta `android/`
   - ✅ Archivo `proxy-server.js`
   - ✅ Archivo `package.json`
   - ✅ Archivo `railway.json`
   - ✅ Archivo `README.md`
   - ✅ Y otros archivos

4. **Copia la URL** de tu repositorio (algo como):
   ```
   https://github.com/TU-USUARIO/vzla-trader
   ```

---

## ✅ ¡Listo! Tu Código Está en GitHub

**Lo que tienes ahora:**
- ✅ Código completo en GitHub
- ✅ Versionado con Git
- ✅ Listo para conectar con Railway
- ✅ Backups automáticos en la nube

---

## 🔄 Para Futuros Cambios (Opcional - Aprende Esto Después)

Cuando hagas cambios a tu código en el futuro:

1. **Abre GitHub Desktop**
2. **Verás los archivos modificados** en el panel izquierdo
3. **Escribe un mensaje** de commit (ej: "Actualizar proxy server")
4. **Click en "Commit to main"**
5. **Click en "Push origin"** (arriba)

Y eso es todo! Los cambios se subirán a GitHub automáticamente.

---

## 🐛 Problemas Comunes

### "Authentication failed"
**Solución**: Cierra GitHub Desktop y vuelve a hacer Sign in

### "This repository is too large"
**Solución**: No debería pasar con este proyecto, pero si pasa:
1. Elimina la carpeta `node_modules/` (la regenerarás después)
2. Intenta publicar de nuevo

### No veo el botón "Publish repository"
**Solución**: 
1. Click en "Repository" → "Push"
2. O verifica que hiciste el commit primero

---

## 🎯 Siguiente Paso

Una vez que tu código esté en GitHub:

**Ve a RAILWAY-GUIDE.md Paso 2** para crear tu cuenta en Railway y desplegar el servidor.

O dime cuando estés listo y te ayudo con Railway! 🚀
