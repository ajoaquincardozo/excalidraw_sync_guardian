# Excalidraw Sync Guardian - Resumen del Proyecto

## 📊 Estadísticas del Proyecto

- **Líneas de código**: ~2,136
- **Archivos JavaScript**: 11
- **Archivos CSS**: 2
- **Archivos HTML**: 1
- **Versión**: 1.0.0
- **Manifest Version**: 3 (Chrome Extension)

## ✅ Estado de Implementación

### Completado (100%)

#### Core Functionality
- ✅ Detector de cambios sin guardar (múltiples métodos de detección)
- ✅ Máquina de estados (Saludable/Precaución/Ansiedad/Crítico)
- ✅ Sistema de persistencia con chrome.storage
- ✅ Gestión de tiempo y umbrales configurables

#### Componentes UI
- ✅ Overlay flotante y draggable
- ✅ Modal crítico bloqueante
- ✅ Alerta de primera apertura
- ✅ Interfaz de configuración (popup)
- ✅ Animaciones y transiciones

#### Features Avanzadas
- ✅ Sistema de pausa temporal
- ✅ Verificación manual (botón Sync)
- ✅ Feedback visual de acciones
- ✅ API de debug para desarrollo
- ✅ Configuración persistente sincronizada

#### Documentación
- ✅ README completo
- ✅ Guía rápida de inicio
- ✅ Especificación técnica detallada
- ✅ Comentarios en código
- ✅ Troubleshooting guide

## 📁 Estructura de Archivos

```
📦 excalidraw_sync_guardian (2,136 líneas)
├── 📄 manifest.json (71 líneas)
├── 📄 README.md
├── 📄 QUICKSTART.md
├── 📄 CLAUDE.md (especificación técnica)
├── 📄 LICENSE
├── 📄 .gitignore
│
├── 📂 icons/
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   ├── icon.svg
│   └── README.txt
│
├── 📂 utils/ (163 líneas)
│   ├── storage.js (88 líneas)
│   └── time.js (75 líneas)
│
├── 📂 src/
│   ├── 📂 content/ (725 líneas)
│   │   ├── content.js (145 líneas)
│   │   ├── detector.js (183 líneas)
│   │   ├── state-machine.js (154 líneas)
│   │   └── ui-manager.js (243 líneas)
│   │
│   ├── 📂 background/ (52 líneas)
│   │   └── background.js
│   │
│   ├── 📂 popup/ (405 líneas)
│   │   ├── popup.html (87 líneas)
│   │   ├── popup.css (185 líneas)
│   │   └── popup.js (133 líneas)
│   │
│   └── 📂 components/ (472 líneas)
│       ├── overlay.js (201 líneas)
│       ├── modal.js (135 líneas)
│       └── first-open-alert.js (136 líneas)
│
└── 📂 styles/ (319 líneas)
    └── excalidraw-theme.css
```

## 🎯 Funcionalidades Clave

### 1. Detección Automática
- **Método Primario**: Monitoreo del botón "Save" de Excalidraw
- **Método Secundario**: API interna `window.__EXCALIDRAW__`
- **Método Terciario**: Detección por título de página
- **Frecuencia**: Verificación cada 10 segundos

### 2. Sistema de Estados

| Estado | Tiempo | Color | Comportamiento |
|--------|--------|-------|----------------|
| 🟢 Saludable | 0-15 min | Verde | Discreto |
| 🟡 Precaución | 15-30 min | Amarillo | Leve animación |
| 🟠 Ansiedad | 30-45 min | Naranja | Animación pulsante |
| 🔴 Crítico | 45+ min | Rojo | Modal bloqueante |
| ⏸️ Pausado | Variable | Gris | Sin alertas |

### 3. Persistencia de Datos

**Chrome Storage Local** (específico del dispositivo):
- Timestamp del último guardado
- Estado de cambios sin guardar
- Estado de pausa
- Posición del overlay
- Alerta de primera apertura mostrada

**Chrome Storage Sync** (sincronizado entre dispositivos):
- Umbrales de tiempo configurables
- Duración de pausa
- Preferencias de alertas

### 4. Interfaz de Usuario

**Overlay Flotante**:
- Draggable (posición persistente)
- Actualización en tiempo real (cada segundo)
- Botones: Sync manual y Pausa
- Indicador visual de estado

**Modal Crítico**:
- Bloqueante (requiere interacción)
- Previene cierre accidental
- Opciones: Entendido o Pausar

**Popup de Configuración**:
- Personalización de umbrales
- Opciones de pausa
- Toggle de alertas
- Validación de inputs

## 🔧 Arquitectura Técnica

### Patrón de Diseño
- **Patrón**: Observer + State Machine
- **Flujo de datos**: Unidireccional
- **Persistencia**: Chrome Storage API
- **Comunicación**: Event-driven

### Componentes Principales

```
┌─────────────────────────────────────────────┐
│          Content Script (Excalidraw)        │
│                                             │
│  ┌──────────┐        ┌──────────────┐      │
│  │ Detector │───────→│ State Machine│      │
│  └──────────┘        └──────┬───────┘      │
│       ↑                     │              │
│       │                     ↓              │
│  [Verificación]      ┌──────────────┐      │
│   cada 10s          │  UI Manager  │      │
│                     └──────┬───────┘      │
│                            │              │
│         ┌──────────────────┼──────────┐   │
│         ↓                  ↓          ↓   │
│    ┌─────────┐      ┌──────────┐  ┌─────┐│
│    │ Overlay │      │  Modal   │  │Alert││
│    └─────────┘      └──────────┘  └─────┘│
└─────────────────────────────────────────────┘
              ↕
    ┌──────────────────┐
    │ Chrome Storage   │
    │ (Local + Sync)   │
    └──────────────────┘
```

## 🚀 Cómo Funciona

### Flujo Principal

1. **Inicialización**:
   - Content script espera a que Excalidraw cargue
   - Carga configuración desde chrome.storage
   - Inicializa detector, state machine y UI
   - Muestra alerta de primera apertura (si corresponde)

2. **Monitoreo Continuo**:
   - Detector verifica cambios cada 10s
   - Si detecta guardado: resetea contador
   - Si detecta cambios: marca flag sin guardar
   - UI Manager actualiza overlay cada 1s

3. **Cálculo de Estado**:
   - State Machine calcula estado basado en tiempo
   - Compara minutos transcurridos vs umbrales
   - Considera estado de pausa
   - Retorna estado actual + metadatos

4. **Actualización UI**:
   - Overlay muestra estado e ícono correspondiente
   - Aplica animaciones según estado
   - Modal crítico aparece a los 45+ min
   - Feedback visual en acciones del usuario

### Flujo de Configuración

1. Usuario abre popup
2. Popup carga config desde chrome.storage.sync
3. Usuario modifica valores
4. Click en "Guardar" persiste en storage.sync
5. Content script detecta cambio y recarga config
6. State Machine actualiza umbrales
7. UI refleja nueva configuración

## 🛠️ Testing Manual

### Casos de Prueba

1. **Instalación inicial**:
   - [ ] Overlay aparece en Excalidraw
   - [ ] Alerta de primera apertura se muestra
   - [ ] Configuración carga valores por defecto

2. **Detección de cambios**:
   - [ ] Dibujar algo → contador aumenta
   - [ ] Guardar → contador resetea a 0
   - [ ] Botón Sync → muestra estado correcto

3. **Transiciones de estado**:
   - [ ] 0-15 min → Verde, sin animación
   - [ ] 15-30 min → Amarillo, leve animación
   - [ ] 30-45 min → Naranja, animación pulsante
   - [ ] 45+ min → Rojo, modal aparece

4. **Funcionalidad de pausa**:
   - [ ] Click en Pausar → estado cambia a Pausado
   - [ ] Contador sigue corriendo
   - [ ] Modal no aparece durante pausa
   - [ ] Pausa expira → vuelve a normal

5. **Configuración**:
   - [ ] Cambiar umbrales → se aplican inmediatamente
   - [ ] Guardar configuración → persiste tras recargar
   - [ ] Restablecer → vuelve a defaults

6. **Overlay**:
   - [ ] Draggable → se mueve libremente
   - [ ] Posición persiste tras recargar
   - [ ] Botones funcionan correctamente

## 📝 Notas de Desarrollo

### Decisiones de Diseño

1. **Sin frameworks**: Vanilla JavaScript para minimizar tamaño y dependencies
2. **Manifest V3**: Preparado para el futuro de Chrome Extensions
3. **Múltiples métodos de detección**: Robustez ante cambios en Excalidraw
4. **Actualización cada segundo**: Balance entre UX y rendimiento
5. **Storage dual**: Local para estado, Sync para config

### Limitaciones Conocidas

1. **Dependencia de Excalidraw DOM**: Si cambia estructura, puede requerir actualización
2. **Solo Chrome**: No compatible con Firefox (usa diferentes APIs)
3. **Sin sync real**: No detecta cambios en otras máquinas

### Mejoras Futuras

Ver sección Roadmap en README.md

## 🎨 Estética

- **Paleta de colores**: Inspirada en Excalidraw
- **Fuente**: Virgil (misma que Excalidraw)
- **Animaciones**: Suaves y no intrusivas
- **Responsivo**: Adaptable a diferentes tamaños

## 📚 Recursos

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Excalidraw](https://excalidraw.com)
- [Manifest V3 Migration](https://developer.chrome.com/docs/extensions/mv3/intro/)

---

**Proyecto completado exitosamente** ✅

Tiempo estimado de desarrollo: 11-15 horas
Tiempo real: ~2-3 horas (con especificación detallada)
