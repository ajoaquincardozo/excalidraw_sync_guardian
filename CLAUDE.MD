# Excalidraw Sync Guardian - Especificación Técnica

## 1. Resumen del Proyecto

**Nombre**: Excalidraw Sync Guardian  
**Tipo**: Extensión de Chrome  
**Propósito**: Prevenir pérdida de datos al trabajar con Excalidraw en múltiples máquinas sin suscripción, mediante un sistema de alertas visuales basado en tiempo desde el último guardado.

---

## 2. Problema a Resolver

Cuando se trabaja con Excalidraw en múltiples máquinas sin la suscripción paga (que incluye sync automático), existe el riesgo de:
- Perder cambios al cambiar de máquina sin guardar
- No tener visibilidad del estado de sincronización
- Sobrescribir trabajo reciente de otra sesión

---

## 3. Funcionalidades Principales

### 3.1 Indicador Visual Persistente
- **Ubicación**: Overlay flotante en esquina de la interfaz de Excalidraw
- **Siempre visible**: No desaparece, actualización continua del estado
- **Información mostrada**:
  - Estado actual (color + ícono)
  - Contador de minutos desde último cambio
  - Tiempo hasta siguiente estado (opcional)

### 3.2 Sistema de Estados con Intervalos de 15 Minutos

| Estado | Rango de Tiempo | Color | Comportamiento |
|--------|----------------|-------|----------------|
| **Saludable** | 0-15 min | Verde (#6CC24A / similar Excalidraw) | Indicador discreto |
| **Precaución** | 15-30 min | Amarillo (#FFC107) | Indicador con leve animación |
| **Ansiedad** | 30-45 min | Naranja (#FF9800) | Animación pulsante |
| **Crítico** | 45+ min | Rojo (#F44336) | Modal bloqueante |

### 3.3 Verificación de Cambios Sin Guardar

**Método de detección**:
1. **Primaria**: Monitorear el estado del botón "Save" de Excalidraw
   - Si está habilitado → hay cambios sin guardar
   - Si está deshabilitado → todo guardado
2. **Secundaria**: Acceder al estado interno de Excalidraw via `window.__EXCALIDRAW__` (si existe)
3. **Terciaria**: MutationObserver en el canvas como fallback

**Frecuencia de verificación**: Cada 10 segundos (para actualizar UI en tiempo real)

### 3.4 Modal Crítico (45+ minutos)

**Características**:
- Modal bloqueante que cubre toda la pantalla
- Estética consistente con Excalidraw (bordes redondeados, sombras suaves)
- **Opciones disponibles**:
  - ✅ "Entendido, voy a guardar" (cierra modal)
  - ⏸️ "Pausar alertas por [X] tiempo" (configurable)
  - ❌ "Cerrar" (solo cierra el modal, no cambia estado)

**Trigger**: Se muestra automáticamente al llegar a 45 minutos sin guardar

### 3.5 Sync Manual

**Botón en el overlay** que permite:
- Verificar instantáneamente si hay cambios sin guardar
- Mostrar modal de espera persistente (molesto intencionalmente)
- Útil antes de cambiar de máquina

**Comportamiento**:
```
Click → Verificar estado → Mostrar modal persistente con animación
```

**Modal de Sync**:
- **Si hay cambios pendientes**:
  - Modal con mensaje "⚠️ Cambios pendientes - Debes guardar antes de continuar"
  - Animación fluida y continua (ej: spinner, pulse, loading dots)
  - **No se cierra automáticamente** - el usuario debe cerrarlo manualmente
  - Botón "Cerrar" para volver al trabajo
  - Diseño molesto para forzar al usuario a guardar

- **Si todo está guardado**:
  - Modal con mensaje "✓ Todo guardado - Puedes cambiar de máquina con seguridad"
  - Animación de éxito breve
  - Se cierra automáticamente después de 2 segundos
  - Botón "Cerrar" opcional

**Propósito**: Hacer que la verificación sea suficientemente molesta para que el usuario opte por guardar en lugar de cerrar el modal.

### 3.6 Reset del Contador

**Trigger de reset**:
- Detectar que el botón "Save" se deshabilitó (guardado exitoso)
- Detectar evento de guardado en Excalidraw (si es accesible)
- Botón manual de "Marcar como guardado" (para casos edge)

**Acción**: 
- Contador vuelve a 0
- Estado vuelve a "Saludable" (verde)
- Guardar timestamp en `chrome.storage.local`

### 3.7 Alerta de Primera Apertura

**Trigger**: Detectar que es la primera vez que se abre Excalidraw en esta sesión/máquina

**Mensaje**:
```
⚠️ Advertencia de Sincronización

No hay garantía de que esta versión del documento sea la más reciente.

Si trabajaste en otra máquina recientemente, verifica que tengas 
la última versión antes de hacer cambios.

[✓ Entendido] [⚙️ No mostrar de nuevo]
```

**Implementación**:
- Verificar si existe un timestamp de última sesión en `chrome.storage.local`
- Si no existe o es > 1 hora → mostrar alerta
- Guardar nuevo timestamp al confirmar

### 3.8 Pausar Alertas

**UI**: Botón de "Pausar" en el overlay o en el modal crítico

**Configuración**:
- Tiempo de pausa configurable en opciones (default: 30 min, 1 hora, 2 horas)
- Durante la pausa:
  - El contador sigue corriendo
  - No se muestran modales críticos
  - El indicador muestra "⏸️ Pausado" con el tiempo restante
  
**Expiración**: Al terminar el tiempo, vuelve al comportamiento normal

---

## 4. Configuración de Usuario

**Panel de opciones** (chrome extension popup):

```
⚙️ Configuración de Sync Guardian

┌─ Intervalos de Estado ─────────────────┐
│ Saludable → Precaución:    [15] min    │
│ Precaución → Ansiedad:     [15] min    │
│ Ansiedad → Crítico:        [15] min    │
└────────────────────────────────────────┘

┌─ Opciones de Pausa ────────────────────┐
│ Duración de pausa:                     │
│ ○ 30 minutos                           │
│ ● 1 hora                               │
│ ○ 2 horas                              │
│ ○ Personalizado: [___] min             │
└────────────────────────────────────────┘

┌─ Alertas ──────────────────────────────┐
│ ☑ Mostrar alerta de primera apertura   │
│ ☑ Animaciones en estados críticos      │
│ ☑ Sonido al llegar a estado crítico    │
└────────────────────────────────────────┘

[Guardar Configuración] [Restablecer Defaults]
```

**Valores guardados en `chrome.storage.sync`**:
```javascript
{
  thresholds: {
    precaution: 15,  // minutos
    anxiety: 30,
    critical: 45
  },
  pauseDuration: 60, // minutos
  alerts: {
    showFirstOpen: true,
    animations: true,
    sound: false
  }
}
```

---

## 5. Estética y Diseño (Excalidraw Style)

### 5.1 Paleta de Colores

Basada en la estética de Excalidraw:

```css
--color-healthy: #6CC24A;     /* Verde saludable */
--color-precaution: #FFC107;  /* Amarillo precaución */
--color-anxiety: #FF9800;     /* Naranja ansiedad */
--color-critical: #F44336;    /* Rojo crítico */
--color-bg: #FFFFFF;          /* Fondo blanco */
--color-border: #E0E0E0;      /* Bordes suaves */
--color-text: #1E1E1E;        /* Texto oscuro */
--color-paused: #9E9E9E;      /* Gris pausado */
```

### 5.2 Tipografía

```css
font-family: "Virgil", "Cascadia", sans-serif;
/* Misma fuente que usa Excalidraw para consistencia */
```

### 5.3 Overlay Flotante

**Diseño**:
```
┌──────────────────────────────┐
│ [⚙️] [✕]                      │ <- Header con botones de control
│  🟢  Saludable               │
│  ⏱️  5 min desde cambio      │
│  [🔄 Sync] [⏸️ Pausar]       │
└──────────────────────────────┘
```

**Estructura del Header**:
- **⚙️ Configuración** (esquina superior izquierda): Abre el popup de configuración
- **✕ Cerrar** (esquina superior derecha): Cierra/oculta el overlay completamente
- Ambos botones pequeños, discretos pero accesibles

**Propiedades CSS**:
- Bordes redondeados: `border-radius: 8px`
- Sombra suave: `box-shadow: 0 2px 8px rgba(0,0,0,0.1)`
- Fondo semi-transparente cuando está en estado saludable
- Draggable (poder moverlo por la pantalla)
- Posición default: esquina superior derecha

**Comportamiento del botón Cerrar (✕)**:
- Al cerrarlo, el overlay desaparece completamente
- Se guarda preferencia en `chrome.storage.local`
- Usuario puede volver a mostrarlo desde el icono de la extensión en Chrome
- Opcional: Mostrar tooltip "Cerrar overlay (puedes volver a abrirlo desde el icono de extensión)"

**Comportamiento del botón Configuración (⚙️)**:
- Abre el popup de configuración en una ventana modal dentro de Excalidraw
- O alternativamente, envía mensaje a la extensión para abrir el popup nativo de Chrome

### 5.4 Modal Crítico

**Diseño**:
```
┌──────────────────────────────────────────┐
│                                          │
│         ⚠️  ALERTA DE SINCRONIZACIÓN     │
│                                          │
│   Tienes cambios sin guardar hace       │
│   45 minutos                             │
│                                          │
│   Considera guardar antes de cambiar     │
│   de máquina para evitar pérdida de      │
│   datos.                                 │
│                                          │
│   [✅ Entendido]  [⏸️ Pausar alertas]    │
│                                          │
└──────────────────────────────────────────┘
```

**Backdrop**: `rgba(0, 0, 0, 0.5)` para oscurecer el fondo

---

## 6. Arquitectura Técnica

### 6.1 Estructura de Archivos

```
excalidraw-sync-guardian/
├── manifest.json
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── src/
│   ├── content/
│   │   ├── content.js          # Script principal inyectado
│   │   ├── detector.js         # Detecta cambios sin guardar
│   │   ├── ui-manager.js       # Maneja overlay y modales
│   │   └── state-machine.js    # Lógica de estados
│   ├── background/
│   │   └── background.js       # Service worker para timers
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   └── components/
│       ├── overlay.js          # Componente del overlay
│       ├── modal.js            # Modal crítico
│       ├── sync-modal.js       # Modal de verificación manual (Sync)
│       └── first-open-alert.js # Alerta de primera apertura
├── styles/
│   └── excalidraw-theme.css    # Estilos consistentes
└── utils/
    ├── storage.js              # Manejo de chrome.storage
    └── time.js                 # Utilidades de tiempo
```

### 6.2 Manifest.json

```json
{
  "manifest_version": 3,
  "name": "Excalidraw Sync Guardian",
  "version": "1.0.0",
  "description": "Previene pérdida de datos al trabajar en múltiples máquinas, alertándote sobre cambios sin guardar",
  "permissions": [
    "storage"
  ],
  "host_permissions": [
    "https://excalidraw.com/*"
  ],
  "content_scripts": [
    {
      "matches": ["https://excalidraw.com/*"],
      "js": [
        "utils/storage.js",
        "utils/time.js",
        "src/content/detector.js",
        "src/content/state-machine.js",
        "src/components/overlay.js",
        "src/components/modal.js",
        "src/components/sync-modal.js",
        "src/components/first-open-alert.js",
        "src/content/ui-manager.js",
        "src/content/content.js"
      ],
      "css": ["styles/excalidraw-theme.css"],
      "run_at": "document_idle"
    }
  ],
  "background": {
    "service_worker": "src/background/background.js"
  },
  "action": {
    "default_popup": "src/popup/popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

### 6.2.1 Background Service Worker

```javascript
// src/background/background.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'openSettings') {
    // Abrir el popup de configuración
    chrome.action.openPopup();
  }
});

// Listener para mostrar/ocultar el overlay desde el icono de extensión
chrome.action.onClicked.addListener((tab) => {
  // Enviar mensaje al content script para mostrar el overlay
  chrome.tabs.sendMessage(tab.id, { action: 'toggleOverlay' });
});
```

**Nota**: En el content.js, también necesitarás agregar un listener para el mensaje 'toggleOverlay':

```javascript
// Agregar al content.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggleOverlay') {
    const { overlayHidden } = await chrome.storage.local.get(['overlayHidden']);
    if (overlayHidden) {
      overlay.show();
    } else {
      overlay.hide();
    }
  }
});
```

### 6.3 Flujo de Datos

```
┌─────────────────────────────────────────────────┐
│ Content Script (content.js)                     │
│                                                 │
│  ┌──────────────┐      ┌──────────────┐        │
│  │  Detector    │─────→│ State Machine│        │
│  │  (detector.js)│      │ (state-      │        │
│  │              │      │  machine.js) │        │
│  └──────────────┘      └──────┬───────┘        │
│         ↑                     │                 │
│         │                     ↓                 │
│    Verifica cada        ┌──────────────┐        │
│    10 segundos         │  UI Manager  │        │
│                        │  (ui-        │        │
│                        │   manager.js)│        │
│                        └──────┬───────┘        │
│                               │                 │
│              ┌────────────────┼────────────┐    │
│              ↓                ↓            ↓    │
│         ┌─────────┐    ┌──────────┐  ┌────────┐│
│         │ Overlay │    │  Modal   │  │ Alert  ││
│         └─────────┘    └──────────┘  └────────┘│
└─────────────────────────────────────────────────┘
                         ↕
              ┌─────────────────────┐
              │ Chrome Storage      │
              │ (config + state)    │
              └─────────────────────┘
```

### 6.4 Lógica de Detección de Cambios

**Método Principal**: Monitorear el botón de guardado de Excalidraw

```javascript
// detector.js
class ChangeDetector {
  constructor() {
    this.hasUnsavedChanges = false;
    this.lastSaveTimestamp = Date.now();
  }

  detectChanges() {
    // Método 1: Verificar estado del botón Save
    const saveButton = document.querySelector('[data-testid="save-button"]');
    if (saveButton) {
      const isDisabled = saveButton.hasAttribute('disabled') || 
                        saveButton.classList.contains('disabled');
      this.hasUnsavedChanges = !isDisabled;
      return this.hasUnsavedChanges;
    }

    // Método 2: Acceder al estado interno de Excalidraw
    if (window.__EXCALIDRAW__?.hasUnsavedChanges) {
      this.hasUnsavedChanges = window.__EXCALIDRAW__.hasUnsavedChanges();
      return this.hasUnsavedChanges;
    }

    // Método 3: Fallback - observar título de la página
    // Excalidraw añade "*" al título cuando hay cambios
    this.hasUnsavedChanges = document.title.startsWith('*');
    return this.hasUnsavedChanges;
  }

  onSaveDetected() {
    this.hasUnsavedChanges = false;
    this.lastSaveTimestamp = Date.now();
    this.saveToStorage();
  }

  async saveToStorage() {
    await chrome.storage.local.set({
      lastSaveTimestamp: this.lastSaveTimestamp,
      hasUnsavedChanges: this.hasUnsavedChanges
    });
  }

  startMonitoring() {
    // Verificar cada 10 segundos
    setInterval(() => {
      const previousState = this.hasUnsavedChanges;
      this.detectChanges();
      
      // Si cambió de unsaved a saved
      if (previousState && !this.hasUnsavedChanges) {
        this.onSaveDetected();
      }
    }, 10000);
  }
}
```

### 6.5 State Machine

```javascript
// state-machine.js
class SyncStateMachine {
  constructor(config) {
    this.config = config; // Thresholds de configuración
    this.currentState = 'HEALTHY';
    this.isPaused = false;
    this.pauseUntil = null;
  }

  calculateState(minutesSinceChange) {
    if (this.isPaused && Date.now() < this.pauseUntil) {
      return 'PAUSED';
    }

    if (minutesSinceChange === 0) {
      return 'HEALTHY';
    }

    if (minutesSinceChange < this.config.thresholds.precaution) {
      return 'HEALTHY';
    }
    
    if (minutesSinceChange < this.config.thresholds.anxiety) {
      return 'PRECAUTION';
    }
    
    if (minutesSinceChange < this.config.thresholds.critical) {
      return 'ANXIETY';
    }
    
    return 'CRITICAL';
  }

  getStateColor(state) {
    const colors = {
      HEALTHY: '#6CC24A',
      PRECAUTION: '#FFC107',
      ANXIETY: '#FF9800',
      CRITICAL: '#F44336',
      PAUSED: '#9E9E9E'
    };
    return colors[state];
  }

  getStateIcon(state) {
    const icons = {
      HEALTHY: '🟢',
      PRECAUTION: '🟡',
      ANXIETY: '🟠',
      CRITICAL: '🔴',
      PAUSED: '⏸️'
    };
    return icons[state];
  }

  pause(durationMinutes) {
    this.isPaused = true;
    this.pauseUntil = Date.now() + (durationMinutes * 60 * 1000);
  }

  resume() {
    this.isPaused = false;
    this.pauseUntil = null;
  }
}
```

### 6.6 Persistencia de Estado

**Datos guardados en `chrome.storage.local`**:
```javascript
{
  lastSaveTimestamp: 1234567890,  // timestamp del último guardado
  hasUnsavedChanges: false,       // estado actual
  isPaused: false,                // si está pausado
  pauseUntil: null,               // timestamp hasta cuando pausar
  firstOpenShown: false           // si ya mostró alerta de primera apertura
}
```

**Datos guardados en `chrome.storage.sync`** (sincronizados entre dispositivos):
```javascript
{
  thresholds: {
    precaution: 15,
    anxiety: 30,
    critical: 45
  },
  pauseDuration: 60,
  alerts: {
    showFirstOpen: true,
    animations: true,
    sound: false
  }
}
```

---

## 7. Componentes UI Detallados

### 7.1 Overlay Component

```javascript
// overlay.js
class SyncOverlay {
  constructor() {
    this.element = null;
    this.isDragging = false;
    this.position = { x: window.innerWidth - 250, y: 20 };
  }

  create() {
    const overlay = document.createElement('div');
    overlay.id = 'sync-guardian-overlay';
    overlay.className = 'sync-guardian-overlay';
    overlay.innerHTML = `
      <div class="sg-header-controls">
        <button id="sg-config-btn" class="sg-header-btn sg-config-btn" title="Configuración">⚙️</button>
        <button id="sg-close-btn" class="sg-header-btn sg-close-btn" title="Cerrar overlay">✕</button>
      </div>
      <div class="sg-header">
        <span class="sg-icon">🟢</span>
        <span class="sg-status">Saludable</span>
      </div>
      <div class="sg-timer">
        ⏱️ <span id="sg-minutes">0</span> min desde cambio
      </div>
      <div class="sg-actions">
        <button id="sg-sync-btn" class="sg-btn">🔄 Sync</button>
        <button id="sg-pause-btn" class="sg-btn">⏸️ Pausar</button>
      </div>
    `;

    this.makeDraggable(overlay);
    this.attachHeaderHandlers(overlay);
    document.body.appendChild(overlay);
    this.element = overlay;
    return overlay;
  }

  attachHeaderHandlers(overlay) {
    // Botón de cerrar
    overlay.querySelector('#sg-close-btn').addEventListener('click', () => {
      this.hide();
    });

    // Botón de configuración
    overlay.querySelector('#sg-config-btn').addEventListener('click', () => {
      this.openSettings();
    });
  }

  hide() {
    if (this.element) {
      this.element.style.display = 'none';
      chrome.storage.local.set({ overlayHidden: true });
    }
  }

  show() {
    if (this.element) {
      this.element.style.display = 'block';
      chrome.storage.local.set({ overlayHidden: false });
    }
  }

  openSettings() {
    // Enviar mensaje a la extensión para abrir el popup
    chrome.runtime.sendMessage({ action: 'openSettings' });
  }

  update(state, minutes) {
    const icon = this.element.querySelector('.sg-icon');
    const status = this.element.querySelector('.sg-status');
    const timer = this.element.querySelector('#sg-minutes');
    
    icon.textContent = this.getIcon(state);
    status.textContent = this.getStatusText(state);
    timer.textContent = minutes;
    
    this.element.style.borderColor = this.getColor(state);
    
    if (state === 'ANXIETY') {
      this.element.classList.add('pulse-animation');
    } else {
      this.element.classList.remove('pulse-animation');
    }
  }

  makeDraggable(element) {
    const header = element.querySelector('.sg-header');
    header.style.cursor = 'move';
    
    header.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.dragOffset = {
        x: e.clientX - element.offsetLeft,
        y: e.clientY - element.offsetTop
      };
    });

    document.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        element.style.left = (e.clientX - this.dragOffset.x) + 'px';
        element.style.top = (e.clientY - this.dragOffset.y) + 'px';
      }
    });

    document.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
  }
}
```

### 7.2 Modal Component

```javascript
// modal.js
class CriticalModal {
  constructor(onPause, onClose) {
    this.onPause = onPause;
    this.onClose = onClose;
    this.element = null;
  }

  show(minutes) {
    if (this.element) return; // Ya está visible

    const modal = document.createElement('div');
    modal.id = 'sync-guardian-modal';
    modal.className = 'sg-modal-backdrop';
    modal.innerHTML = `
      <div class="sg-modal-content">
        <div class="sg-modal-icon">⚠️</div>
        <h2>ALERTA DE SINCRONIZACIÓN</h2>
        <p>Tienes cambios sin guardar hace <strong>${minutes} minutos</strong></p>
        <p>Considera guardar antes de cambiar de máquina para evitar pérdida de datos.</p>
        <div class="sg-modal-actions">
          <button id="sg-modal-ok" class="sg-btn-primary">✅ Entendido</button>
          <button id="sg-modal-pause" class="sg-btn-secondary">⏸️ Pausar alertas</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.element = modal;

    modal.querySelector('#sg-modal-ok').addEventListener('click', () => {
      this.close();
      this.onClose();
    });

    modal.querySelector('#sg-modal-pause').addEventListener('click', () => {
      this.close();
      this.onPause();
    });

    // Cerrar al hacer click en el backdrop
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.close();
      }
    });
  }

  close() {
    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }
}
```

### 7.3 First Open Alert

```javascript
// first-open-alert.js
class FirstOpenAlert {
  constructor() {
    this.element = null;
  }

  async shouldShow() {
    const result = await chrome.storage.local.get(['firstOpenShown', 'lastSessionTimestamp']);
    const config = await chrome.storage.sync.get(['alerts']);
    
    if (!config.alerts?.showFirstOpen) return false;
    
    // Si nunca se mostró, o última sesión fue hace > 1 hora
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    return !result.firstOpenShown || 
           !result.lastSessionTimestamp || 
           result.lastSessionTimestamp < oneHourAgo;
  }

  show() {
    const alert = document.createElement('div');
    alert.className = 'sg-first-open-alert';
    alert.innerHTML = `
      <div class="sg-alert-content">
        <div class="sg-alert-icon">⚠️</div>
        <h3>Advertencia de Sincronización</h3>
        <p>No hay garantía de que esta versión del documento sea la más reciente.</p>
        <p>Si trabajaste en otra máquina recientemente, verifica que tengas 
           la última versión antes de hacer cambios.</p>
        <div class="sg-alert-actions">
          <button id="sg-alert-ok" class="sg-btn-primary">✓ Entendido</button>
          <label>
            <input type="checkbox" id="sg-alert-no-show">
            No mostrar de nuevo
          </label>
        </div>
      </div>
    `;

    document.body.appendChild(alert);
    this.element = alert;

    alert.querySelector('#sg-alert-ok').addEventListener('click', async () => {
      const noShow = alert.querySelector('#sg-alert-no-show').checked;
      
      await chrome.storage.local.set({
        firstOpenShown: true,
        lastSessionTimestamp: Date.now()
      });

      if (noShow) {
        await chrome.storage.sync.set({
          alerts: { ...config.alerts, showFirstOpen: false }
        });
      }

      this.close();
    });
  }

  close() {
    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }
}
```

### 7.4 Sync Modal Component

```javascript
// sync-modal.js
class SyncModal {
  constructor() {
    this.element = null;
  }

  show(hasChanges) {
    if (this.element) return; // Ya está visible

    const modal = document.createElement('div');
    modal.id = 'sync-guardian-sync-modal';
    modal.className = 'sg-sync-modal-backdrop';

    if (hasChanges) {
      // Modal con cambios pendientes - MOLESTO
      modal.innerHTML = `
        <div class="sg-sync-modal-content pending">
          <div class="sg-sync-pulse"></div>
          <h2 style="color: #FF9800;">⚠️ CAMBIOS PENDIENTES</h2>
          <p style="font-size: 16px; margin: 16px 0;">
            <strong>Debes guardar antes de continuar</strong>
          </p>
          <p style="color: #666; font-size: 14px;">
            Tienes cambios sin guardar. Si cambias de máquina ahora,
            podrías perder tu trabajo.
          </p>
          <div style="margin-top: 24px;">
            <button id="sg-sync-close" class="sg-btn-secondary">
              Cerrar y continuar trabajando
            </button>
          </div>
        </div>
      `;
    } else {
      // Modal todo guardado - SE CIERRA SOLO
      modal.innerHTML = `
        <div class="sg-sync-modal-content saved">
          <div class="sg-sync-checkmark">✓</div>
          <h2 style="color: #6CC24A;">TODO GUARDADO</h2>
          <p style="font-size: 14px; color: #666;">
            Puedes cambiar de máquina con seguridad
          </p>
        </div>
      `;

      // Auto-cerrar después de 2 segundos
      setTimeout(() => {
        this.close();
      }, 2000);
    }

    document.body.appendChild(modal);
    this.element = modal;

    // Event handlers solo para el caso de cambios pendientes
    if (hasChanges) {
      const closeBtn = modal.querySelector('#sg-sync-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          this.close();
        });
      }

      // NO permitir cerrar con click en backdrop cuando hay cambios
      // (hacerlo más molesto)
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          // Animar el modal para indicar que debe cerrarlo con el botón
          const content = modal.querySelector('.sg-sync-modal-content');
          content.style.animation = 'shake 0.5s';
          setTimeout(() => {
            content.style.animation = '';
          }, 500);
        }
      });
    } else {
      // Permitir cerrar con click en backdrop cuando todo está guardado
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.close();
        }
      });
    }
  }

  close() {
    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }
}
```

---

## 8. Estilos CSS (excalidraw-theme.css)

```css
/* Overlay flotante */
.sync-guardian-overlay {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 240px;
  background: white;
  border: 2px solid #E0E0E0;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  font-family: "Virgil", "Cascadia", sans-serif;
  z-index: 999999;
  transition: all 0.3s ease;
}

.sync-guardian-overlay.pulse-animation {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.sg-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-weight: 600;
  font-size: 14px;
}

.sg-icon {
  font-size: 18px;
}

.sg-timer {
  font-size: 12px;
  color: #666;
  margin-bottom: 12px;
}

.sg-actions {
  display: flex;
  gap: 8px;
}

.sg-btn {
  flex: 1;
  padding: 6px 8px;
  font-size: 11px;
  border: 1px solid #E0E0E0;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.sg-btn:hover {
  background: #F5F5F5;
  border-color: #999;
}

/* Modal crítico */
.sg-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000000;
  font-family: "Virgil", "Cascadia", sans-serif;
}

.sg-modal-content {
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.sg-modal-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.sg-modal-content h2 {
  color: #F44336;
  margin-bottom: 16px;
  font-size: 24px;
}

.sg-modal-content p {
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.sg-modal-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 24px;
}

.sg-btn-primary {
  padding: 12px 24px;
  background: #6CC24A;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.sg-btn-primary:hover {
  background: #5AB03A;
}

.sg-btn-secondary {
  padding: 12px 24px;
  background: white;
  color: #333;
  border: 2px solid #E0E0E0;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
}

.sg-btn-secondary:hover {
  border-color: #999;
  background: #F5F5F5;
}

/* First open alert */
.sg-first-open-alert {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border: 2px solid #FF9800;
  border-radius: 12px;
  padding: 24px;
  max-width: 450px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  z-index: 1000000;
  font-family: "Virgil", "Cascadia", sans-serif;
}

.sg-alert-icon {
  font-size: 36px;
  text-align: center;
  margin-bottom: 12px;
}

.sg-alert-content h3 {
  color: #FF9800;
  margin-bottom: 12px;
  text-align: center;
}

.sg-alert-content p {
  color: #333;
  line-height: 1.6;
  margin-bottom: 8px;
}

.sg-alert-actions {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.sg-alert-actions label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

/* Modal de Sync Manual */
.sg-sync-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000001;
  font-family: "Virgil", "Cascadia", sans-serif;
}

.sg-sync-modal-content {
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 400px;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  position: relative;
}

.sg-sync-modal-content.pending {
  border: 3px solid #FF9800;
}

.sg-sync-modal-content.saved {
  border: 3px solid #6CC24A;
}

/* Animaciones para el modal de sync */
.sg-sync-spinner {
  width: 60px;
  height: 60px;
  margin: 0 auto 20px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #FF9800;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.sg-sync-pulse {
  width: 60px;
  height: 60px;
  margin: 0 auto 20px;
  background: #FF9800;
  border-radius: 50%;
  animation: pulse-sync 1.5s ease-in-out infinite;
}

@keyframes pulse-sync {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.7; }
}

.sg-sync-checkmark {
  width: 60px;
  height: 60px;
  margin: 0 auto 20px;
  font-size: 60px;
  color: #6CC24A;
  animation: checkmark-appear 0.5s ease-out;
}

@keyframes checkmark-appear {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* Botones del header del overlay */
.sg-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #E0E0E0;
}

.sg-header-btn {
  background: none;
  border: none;
  font-size: 16px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s;
  opacity: 0.6;
}

.sg-header-btn:hover {
  opacity: 1;
  background: #F5F5F5;
}

.sg-close-btn {
  color: #999;
}

.sg-close-btn:hover {
  color: #F44336;
}

.sg-config-btn {
  color: #666;
}

.sg-config-btn:hover {
  color: #333;
}

/* Animación de shake para el modal de sync */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}
```

---

## 9. Content Script Principal (content.js)

```javascript
// content.js - Orquestador principal

(async function() {
  'use strict';

  // Esperar a que Excalidraw cargue
  await waitForExcalidraw();

  // Cargar configuración
  const config = await loadConfig();

  // Inicializar componentes
  const detector = new ChangeDetector();
  const stateMachine = new SyncStateMachine(config);
  const overlay = new SyncOverlay();
  const modal = new CriticalModal(handlePause, handleModalClose);
  const syncModal = new SyncModal();
  const firstOpenAlert = new FirstOpenAlert();

  // Crear UI
  overlay.create();

  // Verificar si el overlay estaba oculto
  const { overlayHidden } = await chrome.storage.local.get(['overlayHidden']);
  if (overlayHidden) {
    overlay.hide();
  }

  // Mostrar alerta de primera apertura si corresponde
  if (await firstOpenAlert.shouldShow()) {
    firstOpenAlert.show();
  }

  // Variables de estado
  let lastState = 'HEALTHY';
  let modalShown = false;

  // Iniciar monitoreo
  detector.startMonitoring();

  // Loop principal - actualizar UI cada segundo
  setInterval(async () => {
    const data = await chrome.storage.local.get([
      'lastSaveTimestamp',
      'hasUnsavedChanges',
      'isPaused',
      'pauseUntil'
    ]);

    // Calcular minutos desde último cambio
    const minutesSinceChange = Math.floor(
      (Date.now() - (data.lastSaveTimestamp || Date.now())) / 60000
    );

    // Determinar estado actual
    const currentState = stateMachine.calculateState(minutesSinceChange);

    // Actualizar overlay
    overlay.update(currentState, minutesSinceChange);

    // Mostrar modal si llegamos a crítico (solo una vez)
    if (currentState === 'CRITICAL' && !modalShown && data.hasUnsavedChanges) {
      modal.show(minutesSinceChange);
      modalShown = true;
    }

    // Reset modal flag si volvimos a estado no crítico
    if (currentState !== 'CRITICAL') {
      modalShown = false;
    }

    lastState = currentState;
  }, 1000);

  // Event handlers
  document.getElementById('sg-sync-btn').addEventListener('click', async () => {
    const hasChanges = detector.detectChanges();
    syncModal.show(hasChanges);
  });

  document.getElementById('sg-pause-btn').addEventListener('click', async () => {
    const pauseDuration = config.pauseDuration || 60;
    stateMachine.pause(pauseDuration);
    await chrome.storage.local.set({
      isPaused: true,
      pauseUntil: Date.now() + (pauseDuration * 60 * 1000)
    });
  });

  function handlePause() {
    const pauseDuration = config.pauseDuration || 60;
    stateMachine.pause(pauseDuration);
    chrome.storage.local.set({
      isPaused: true,
      pauseUntil: Date.now() + (pauseDuration * 60 * 1000)
    });
  }

  function handleModalClose() {
    modalShown = false;
  }

  function showSyncFeedback(hasChanges) {
    const feedback = document.createElement('div');
    feedback.className = 'sg-sync-feedback';
    feedback.textContent = hasChanges ? '⚠️ Cambios pendientes' : '✓ Todo guardado';
    feedback.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: ${hasChanges ? '#FF9800' : '#6CC24A'};
      color: white;
      padding: 16px 32px;
      border-radius: 8px;
      font-family: "Virgil", "Cascadia", sans-serif;
      font-weight: 600;
      z-index: 1000001;
    `;
    document.body.appendChild(feedback);
    setTimeout(() => feedback.remove(), 2000);
  }

  async function waitForExcalidraw() {
    return new Promise((resolve) => {
      const checkExcalidraw = setInterval(() => {
        if (document.querySelector('.excalidraw') || 
            document.querySelector('[data-testid="canvas"]')) {
          clearInterval(checkExcalidraw);
          resolve();
        }
      }, 500);
    });
  }

  async function loadConfig() {
    const defaults = {
      thresholds: {
        precaution: 15,
        anxiety: 30,
        critical: 45
      },
      pauseDuration: 60,
      alerts: {
        showFirstOpen: true,
        animations: true,
        sound: false
      }
    };

    const stored = await chrome.storage.sync.get(Object.keys(defaults));
    return { ...defaults, ...stored };
  }
})();
```

---

## 10. Popup de Configuración

### popup.html
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div class="popup-container">
    <h1>⚙️ Sync Guardian Config</h1>
    
    <section class="config-section">
      <h2>Intervalos de Estado</h2>
      <div class="config-row">
        <label>Saludable → Precaución:</label>
        <input type="number" id="threshold-precaution" min="5" max="60"> min
      </div>
      <div class="config-row">
        <label>Precaución → Ansiedad:</label>
        <input type="number" id="threshold-anxiety" min="5" max="60"> min
      </div>
      <div class="config-row">
        <label>Ansiedad → Crítico:</label>
        <input type="number" id="threshold-critical" min="5" max="120"> min
      </div>
    </section>

    <section class="config-section">
      <h2>Opciones de Pausa</h2>
      <div class="config-row">
        <label>Duración de pausa:</label>
        <select id="pause-duration">
          <option value="30">30 minutos</option>
          <option value="60">1 hora</option>
          <option value="120">2 horas</option>
          <option value="custom">Personalizado</option>
        </select>
      </div>
      <div class="config-row" id="custom-pause-row" style="display:none;">
        <label>Minutos personalizados:</label>
        <input type="number" id="custom-pause" min="5" max="480">
      </div>
    </section>

    <section class="config-section">
      <h2>Alertas</h2>
      <div class="config-row">
        <label>
          <input type="checkbox" id="alert-first-open">
          Mostrar alerta de primera apertura
        </label>
      </div>
      <div class="config-row">
        <label>
          <input type="checkbox" id="alert-animations">
          Animaciones en estados críticos
        </label>
      </div>
      <div class="config-row">
        <label>
          <input type="checkbox" id="alert-sound">
          Sonido al llegar a crítico
        </label>
      </div>
    </section>

    <div class="button-row">
      <button id="save-config" class="btn-primary">Guardar Configuración</button>
      <button id="reset-config" class="btn-secondary">Restablecer</button>
    </div>

    <div id="save-status" class="save-status"></div>
  </div>

  <script src="popup.js"></script>
</body>
</html>
```

### popup.js
```javascript
// popup.js

document.addEventListener('DOMContentLoaded', async () => {
  // Cargar configuración actual
  await loadCurrentConfig();

  // Event listeners
  document.getElementById('pause-duration').addEventListener('change', (e) => {
    const customRow = document.getElementById('custom-pause-row');
    customRow.style.display = e.target.value === 'custom' ? 'block' : 'none';
  });

  document.getElementById('save-config').addEventListener('click', saveConfig);
  document.getElementById('reset-config').addEventListener('click', resetConfig);
});

async function loadCurrentConfig() {
  const config = await chrome.storage.sync.get([
    'thresholds',
    'pauseDuration',
    'alerts'
  ]);

  // Cargar thresholds
  document.getElementById('threshold-precaution').value = 
    config.thresholds?.precaution || 15;
  document.getElementById('threshold-anxiety').value = 
    config.thresholds?.anxiety || 30;
  document.getElementById('threshold-critical').value = 
    config.thresholds?.critical || 45;

  // Cargar pause duration
  const pauseDuration = config.pauseDuration || 60;
  const select = document.getElementById('pause-duration');
  if ([30, 60, 120].includes(pauseDuration)) {
    select.value = pauseDuration;
  } else {
    select.value = 'custom';
    document.getElementById('custom-pause-row').style.display = 'block';
    document.getElementById('custom-pause').value = pauseDuration;
  }

  // Cargar alerts
  document.getElementById('alert-first-open').checked = 
    config.alerts?.showFirstOpen ?? true;
  document.getElementById('alert-animations').checked = 
    config.alerts?.animations ?? true;
  document.getElementById('alert-sound').checked = 
    config.alerts?.sound ?? false;
}

async function saveConfig() {
  const thresholds = {
    precaution: parseInt(document.getElementById('threshold-precaution').value),
    anxiety: parseInt(document.getElementById('threshold-anxiety').value),
    critical: parseInt(document.getElementById('threshold-critical').value)
  };

  let pauseDuration;
  const pauseSelect = document.getElementById('pause-duration').value;
  if (pauseSelect === 'custom') {
    pauseDuration = parseInt(document.getElementById('custom-pause').value);
  } else {
    pauseDuration = parseInt(pauseSelect);
  }

  const alerts = {
    showFirstOpen: document.getElementById('alert-first-open').checked,
    animations: document.getElementById('alert-animations').checked,
    sound: document.getElementById('alert-sound').checked
  };

  await chrome.storage.sync.set({
    thresholds,
    pauseDuration,
    alerts
  });

  showSaveStatus('✓ Configuración guardada');
}

async function resetConfig() {
  const defaults = {
    thresholds: {
      precaution: 15,
      anxiety: 30,
      critical: 45
    },
    pauseDuration: 60,
    alerts: {
      showFirstOpen: true,
      animations: true,
      sound: false
    }
  };

  await chrome.storage.sync.set(defaults);
  await loadCurrentConfig();
  showSaveStatus('✓ Configuración restablecida');
}

function showSaveStatus(message) {
  const status = document.getElementById('save-status');
  status.textContent = message;
  status.style.display = 'block';
  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}
```

---

## 11. Testing & Edge Cases

### 11.1 Casos de Prueba

| Caso | Comportamiento Esperado |
|------|------------------------|
| Usuario guarda documento | Contador se resetea a 0, estado → Saludable |
| Usuario trabaja 14 min sin guardar | Estado Saludable, sin alertas |
| Usuario trabaja 20 min sin guardar | Estado Precaución, overlay amarillo |
| Usuario trabaja 40 min sin guardar | Estado Ansiedad, animación pulsante |
| Usuario trabaja 50 min sin guardar | Modal crítico aparece, bloqueante |
| Usuario pausa alertas por 1 hora | Overlay muestra "Pausado", no hay modales |
| Usuario cierra/abre pestaña | Estado persiste desde chrome.storage |
| Primera apertura después de 2 horas | Alerta de sincronización aparece |
| Usuario hace sync manual con cambios | Muestra "⚠️ Cambios pendientes" |
| Usuario hace sync manual sin cambios | Muestra "✓ Todo guardado" |

### 11.2 Edge Cases

**Problema**: Excalidraw cambia su estructura DOM
- **Solución**: Múltiples métodos de detección como fallback

**Problema**: Usuario tiene múltiples pestañas de Excalidraw
- **Solución**: Cada pestaña tiene su propio estado independiente

**Problema**: Extensión se carga antes que Excalidraw
- **Solución**: `waitForExcalidraw()` espera a que el canvas exista

**Problema**: Usuario modifica configuración mientras hay modal activo
- **Solución**: Recargar config en cada ciclo del loop principal

---

## 12. Roadmap Futuro (Opcional)

### Versión 1.1
- Integración con Google Drive para auto-sync
- Notificaciones de escritorio al llegar a crítico
- Historial de guardados con timestamps

### Versión 1.2
- Detección de conflictos al abrir en múltiples pestañas
- Backup automático local cada X minutos
- Exportación de configuración

### Versión 2.0
- Soporte para otras plataformas de dibujo (Figma, Miro)
- Sync real-time entre pestañas
- Dashboard de estadísticas de uso

---

## 13. Licencia y Distribución

**Licencia**: MIT  
**Distribución**: Chrome Web Store  
**Repositorio**: GitHub (público)

---

## 14. Notas de Implementación

### Prioridades
1. ✅ Detección confiable de cambios sin guardar
2. ✅ Sistema de estados funcional
3. ✅ Overlay persistente y draggable
4. ✅ Modal crítico bloqueante
5. ⚠️ Popup de configuración
6. ⚠️ Persistencia de estado
7. ⚠️ Alerta de primera apertura

### Dependencias
- Ninguna librería externa necesaria
- Solo Chrome APIs nativas

### Tiempo Estimado de Desarrollo
- Setup inicial: 1 hora
- Detector de cambios: 2-3 horas
- Sistema de estados: 1-2 horas
- Componentes UI: 3-4 horas
- Popup de config: 2 horas
- Testing y pulido: 2-3 horas

**Total estimado**: 11-15 horas de desarrollo

---

**Documento listo para Claude Code** ✅
