# Guía Rápida de Inicio 🚀

## Instalación en 3 pasos

### 1. Preparar la extensión
```bash
cd /Users/alexanderjoaquincardozo/Desktop/Repos/excalidraw_sync_guardian
```

### 2. Cargar en Chrome

1. Abre Chrome y ve a: `chrome://extensions/`
2. Activa **Modo desarrollador** (toggle superior derecha)
3. Click en **"Cargar extensión sin empaquetar"**
4. Selecciona la carpeta `excalidraw_sync_guardian`

### 3. Probar

1. Ve a https://excalidraw.com
2. Verifica que aparece el overlay en la esquina superior derecha
3. Haz algunos cambios (dibuja algo)
4. Observa cómo el contador aumenta

## Verificación Rápida

Abre la consola del navegador (F12) y escribe:

```javascript
// Ver versión
window.__SYNC_GUARDIAN__.version

// Ver estado actual
await window.__SYNC_GUARDIAN__.getState()

// Ver configuración
await window.__SYNC_GUARDIAN__.getConfig()
```

## Estructura de Archivos

```
excalidraw_sync_guardian/
├── manifest.json              # ← Configuración principal
├── icons/                     # ← Iconos (16, 48, 128px)
├── src/
│   ├── content/              # ← Scripts que corren en Excalidraw
│   │   ├── content.js       # Orquestador principal
│   │   ├── detector.js      # Detecta cambios sin guardar
│   │   ├── state-machine.js # Estados (Verde/Amarillo/Naranja/Rojo)
│   │   └── ui-manager.js    # Gestiona UI
│   ├── background/
│   │   └── background.js    # Service worker
│   ├── popup/               # ← Interfaz de configuración
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   └── components/          # ← Componentes visuales
│       ├── overlay.js       # Widget flotante
│       ├── modal.js         # Modal crítico
│       └── first-open-alert.js # Alerta inicial
├── styles/
│   └── excalidraw-theme.css # Estilos globales
└── utils/
    ├── storage.js           # Chrome storage
    └── time.js              # Utilidades de tiempo
```

## Modificar la Configuración por Defecto

Edita `utils/storage.js` líneas 4-16:

```javascript
defaults: {
  thresholds: {
    precaution: 15,  // Verde → Amarillo (minutos)
    anxiety: 30,     // Amarillo → Naranja (minutos)
    critical: 45     // Naranja → Rojo (minutos)
  },
  pauseDuration: 60,  // Duración pausa por defecto (minutos)
  alerts: {
    showFirstOpen: true,  // Mostrar alerta inicial
    animations: true,     // Animaciones
    sound: false         // Sonido al llegar a crítico
  }
}
```

## Personalizar Colores

Edita `styles/excalidraw-theme.css` líneas 3-11:

```css
:root {
  --sg-color-healthy: #6CC24A;     /* Verde */
  --sg-color-precaution: #FFC107;  /* Amarillo */
  --sg-color-anxiety: #FF9800;     /* Naranja */
  --sg-color-critical: #F44336;    /* Rojo */
  --sg-color-paused: #9E9E9E;      /* Gris */
}
```

## Testing de Estados

Para probar cada estado sin esperar:

```javascript
// 1. Forzar modal crítico
window.__SYNC_GUARDIAN__.forceModal()

// 2. Simular tiempo pasado (en storage)
await chrome.storage.local.set({
  lastSaveTimestamp: Date.now() - (60 * 60 * 1000), // 60 min atrás
  hasUnsavedChanges: true
})

// 3. Resetear
await window.__SYNC_GUARDIAN__.resetState()
```

## Troubleshooting Rápido

### No aparece el overlay
```bash
# 1. Recarga la extensión
chrome://extensions/ → Click en ↻

# 2. Recarga Excalidraw
Ctrl/Cmd + R

# 3. Verifica la consola
F12 → Console → Busca errores
```

### El detector no funciona
```javascript
// Verifica manualmente
window.__SYNC_GUARDIAN__.detector.detectChanges()
// Debería retornar true/false
```

### Configuración no se guarda
```javascript
// Verifica permisos
chrome.storage.sync.get(null, console.log)
```

## Desarrollo: Hot Reload

1. Haz cambios en archivos
2. Ve a `chrome://extensions/`
3. Click en ↻ (reload)
4. Recarga la página de Excalidraw

## Logs Útiles

La extensión loguea en la consola:

- `🛡️ Excalidraw Sync Guardian - Iniciando...`
- `✓ Excalidraw detectado, inicializando extensión...`
- `✓ Sync Guardian activo`
- `✓ Guardado detectado`
- `⚠️ Cambios sin guardar detectados`

## Próximos Pasos

1. Lee el [README.md](README.md) completo
2. Revisa [CLAUDE.md](CLAUDE.md) para especificación técnica
3. Personaliza según tus necesidades
4. Contribuye con mejoras!

---

**¿Problemas?** Abre un issue en GitHub con:
- Versión de Chrome
- Console logs (F12)
- Pasos para reproducir
