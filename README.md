# Excalidraw Sync Guardian 🛡️

**Versión**: 1.0.0

Extensión de Chrome que previene la pérdida de datos al trabajar con Excalidraw en múltiples máquinas sin suscripción, mediante un sistema de alertas visuales basado en tiempo desde el último guardado.

## 📋 Características Principales

- **Indicador Visual Persistente**: Overlay flotante que muestra el estado actual y tiempo desde el último guardado
- **Sistema de Estados con Intervalos de 15 Minutos**:
  - 🟢 **Saludable** (0-15 min): Indicador discreto
  - 🟡 **Precaución** (15-30 min): Indicador con leve animación
  - 🟠 **Ansiedad** (30-45 min): Animación pulsante
  - 🔴 **Crítico** (45+ min): Modal bloqueante
- **Detección Automática de Cambios**: Monitorea el botón "Save" de Excalidraw
- **Alertas Configurables**: Personaliza intervalos, pausas y notificaciones
- **Alerta de Primera Apertura**: Te recuerda verificar la versión más reciente
- **Pausa Temporal**: Suspende alertas por un tiempo determinado

## 🚀 Instalación

### Instalación en Modo Desarrollador (Chrome)

1. **Descarga o clona este repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/excalidraw-sync-guardian.git
   cd excalidraw-sync-guardian
   ```

2. **Abre Chrome y ve a Extensiones**:
   - Escribe `chrome://extensions/` en la barra de direcciones
   - O ve a Menú > Más herramientas > Extensiones

3. **Activa el Modo Desarrollador**:
   - Toggle en la esquina superior derecha

4. **Carga la extensión**:
   - Click en "Cargar extensión sin empaquetar"
   - Selecciona la carpeta `excalidraw_sync_guardian`

5. **Verifica la instalación**:
   - Deberías ver el ícono de Sync Guardian en la barra de extensiones
   - Ve a https://excalidraw.com para probar

### Instalación desde Chrome Web Store (Próximamente)

_La extensión estará disponible en Chrome Web Store próximamente._

## 📖 Uso

### Uso Básico

1. **Abre Excalidraw**: Navega a https://excalidraw.com
2. **Verifica el overlay**: Aparecerá automáticamente en la esquina superior derecha
3. **Trabaja normalmente**: El overlay se actualizará mostrando el tiempo desde tu último guardado
4. **Guarda regularmente**: Cuando el indicador cambie a amarillo o naranja, considera guardar

### Funciones del Overlay

- **🔄 Sync**: Verifica manualmente si hay cambios sin guardar
- **⏸️ Pausar**: Pausa las alertas temporalmente (configurable)
- **Arrastrar**: Puedes mover el overlay a cualquier posición (se guarda la posición)

### Modal Crítico (45+ minutos)

Cuando pasan 45 minutos sin guardar:
- Aparece un modal bloqueante
- Opciones:
  - ✅ **Entendido, voy a guardar**: Cierra el modal
  - ⏸️ **Pausar alertas**: Pausa por el tiempo configurado

### Configuración

Click en el ícono de la extensión para abrir el panel de configuración:

#### Intervalos de Estado
- Personaliza los umbrales de tiempo para cada estado
- Por defecto: Saludable (15 min), Precaución (30 min), Ansiedad (45 min)

#### Opciones de Pausa
- Duración de pausa: 30 min, 1 hora, 2 horas, o personalizado
- Durante la pausa, el contador sigue pero no aparecen alertas

#### Alertas
- ☑ Mostrar alerta de primera apertura
- ☑ Animaciones en estados críticos
- ☑ Sonido al llegar a crítico

## 🔧 Desarrollo

### Estructura del Proyecto

```
excalidraw-sync-guardian/
├── manifest.json                 # Configuración de la extensión
├── icons/                        # Iconos de la extensión
├── src/
│   ├── content/                  # Content scripts
│   │   ├── content.js           # Orquestador principal
│   │   ├── detector.js          # Detección de cambios
│   │   ├── state-machine.js     # Lógica de estados
│   │   └── ui-manager.js        # Gestor de UI
│   ├── background/
│   │   └── background.js        # Service worker
│   ├── popup/                   # Interfaz de configuración
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   └── components/              # Componentes de UI
│       ├── overlay.js
│       ├── modal.js
│       └── first-open-alert.js
├── styles/
│   └── excalidraw-theme.css     # Estilos globales
└── utils/
    ├── storage.js               # Gestión de chrome.storage
    └── time.js                  # Utilidades de tiempo
```

### API de Debug

La extensión expone una API de debug en `window.__SYNC_GUARDIAN__`:

```javascript
// Obtener estado actual
await window.__SYNC_GUARDIAN__.getState()

// Obtener configuración
await window.__SYNC_GUARDIAN__.getConfig()

// Resetear estado
await window.__SYNC_GUARDIAN__.resetState()

// Forzar modal crítico (para testing)
await window.__SYNC_GUARDIAN__.forceModal()
```

### Modificar la Extensión

1. Realiza cambios en los archivos
2. Ve a `chrome://extensions/`
3. Click en el ícono de "Recargar" en la tarjeta de Sync Guardian
4. Recarga la página de Excalidraw

## 🐛 Troubleshooting

### El overlay no aparece

- Verifica que estés en https://excalidraw.com
- Recarga la página (Ctrl/Cmd + R)
- Verifica en la consola del navegador si hay errores
- Recarga la extensión en `chrome://extensions/`

### El detector no reconoce cambios

- La extensión usa múltiples métodos de detección
- Verifica en la consola: `window.__SYNC_GUARDIAN__.detector`
- Si Excalidraw cambió su estructura DOM, puede necesitar actualización

### Los estados no cambian

- Verifica la configuración de umbrales
- Asegúrate de que no esté pausado
- Revisa la consola para logs

### Configuración no se guarda

- Verifica que los valores sean válidos
- Los intervalos deben ser crecientes
- La extensión debe tener permisos de storage

## 🛠️ Tecnologías Utilizadas

- **Chrome Extension Manifest V3**
- **Vanilla JavaScript** (sin frameworks)
- **Chrome Storage API**
- **Chrome Notifications API** (opcional)
- **Web Audio API** (para sonidos opcionales)

## 📝 Especificación Técnica

Para detalles completos de implementación, ver [CLAUDE.md](CLAUDE.md).

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📜 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 Agradecimientos

- [Excalidraw](https://excalidraw.com) por la increíble herramienta de diagramación
- La comunidad de desarrollo de extensiones de Chrome

## 📮 Contacto

Para reportar bugs o sugerir features, abre un issue en GitHub.

---

**Nota**: Esta extensión no está afiliada con Excalidraw. Es un proyecto independiente creado para mejorar la experiencia de usuarios que trabajan en múltiples dispositivos sin suscripción.

## 🗺️ Roadmap

### Versión 1.1
- [ ] Integración con Google Drive para auto-sync
- [ ] Notificaciones de escritorio al llegar a crítico
- [ ] Historial de guardados con timestamps

### Versión 1.2
- [ ] Detección de conflictos al abrir en múltiples pestañas
- [ ] Backup automático local cada X minutos
- [ ] Exportación de configuración

### Versión 2.0
- [ ] Soporte para otras plataformas de dibujo (Figma, Miro)
- [ ] Sync real-time entre pestañas
- [ ] Dashboard de estadísticas de uso
