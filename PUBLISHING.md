# Guía de Publicación en Chrome Web Store

## Pre-requisitos

1. **Cuenta de desarrollador de Chrome**:
   - Registro en https://chrome.google.com/webstore/devconsole
   - Pago único de $5 USD

2. **Preparar iconos de alta calidad**:
   - Reemplaza los iconos placeholder en `icons/`
   - Usa herramientas profesionales (Figma, Illustrator, etc.)
   - Formato: PNG con transparencia
   - Tamaños: 16x16, 48x48, 128x128 pixels

3. **Capturas de pantalla**:
   - Mínimo 1, máximo 5
   - Tamaño recomendado: 1280x800 o 640x400
   - Muestra features principales

## Pasos para Publicar

### 1. Preparar el Paquete

```bash
# Navega al directorio
cd /path/to/excalidraw_sync_guardian

# Crea un ZIP (sin incluir archivos innecesarios)
zip -r excalidraw-sync-guardian-v1.0.0.zip . \
  -x "*.git*" \
  -x "*node_modules*" \
  -x "*.DS_Store" \
  -x "PUBLISHING.md" \
  -x "PROJECT_SUMMARY.md" \
  -x "QUICKSTART.md"
```

### 2. Acceder al Developer Dashboard

1. Ve a https://chrome.google.com/webstore/devconsole
2. Click en "New Item"
3. Sube el archivo ZIP

### 3. Completar Información del Listado

#### Store Listing (Inglés)

**Name** (max 45 caracteres):
```
Excalidraw Sync Guardian
```

**Summary** (max 132 caracteres):
```
Prevents data loss when working on Excalidraw across multiple devices by alerting about unsaved changes.
```

**Description** (max 16,000 caracteres):
```
🛡️ Excalidraw Sync Guardian

Never lose your work again! This extension helps prevent data loss when working with Excalidraw on multiple machines without a paid subscription.

✨ KEY FEATURES

🟢 Visual Status Indicator
• Always-visible floating widget showing save status
• Real-time counter showing minutes since last save
• Color-coded alerts (Green/Yellow/Orange/Red)

⏰ Smart Alert System
• Healthy (0-15 min): Discrete indicator
• Caution (15-30 min): Gentle animation
• Anxiety (30-45 min): Pulsing animation
• Critical (45+ min): Blocking modal

🔍 Automatic Change Detection
• Monitors Excalidraw's save button status
• Multiple detection methods for reliability
• Updates every 10 seconds

⚙️ Customizable Settings
• Adjust time thresholds for each state
• Configure pause duration
• Toggle animations and sounds
• All settings synced across devices

⏸️ Temporary Pause
• Pause alerts when needed
• Counter continues running
• Configurable pause duration (30 min, 1h, 2h, custom)

🎯 First-Open Warning
• Reminds you to check for latest version
• Helps prevent overwriting recent work
• Can be disabled in settings

💾 Manual Sync Check
• Quick verification button
• Instant feedback on save status
• Peace of mind before switching machines

🎨 DESIGN

• Matches Excalidraw's aesthetic
• Smooth animations
• Draggable overlay (position saved)
• Non-intrusive yet visible
• Responsive design

🔒 PRIVACY

• No data collection
• No external connections
• Everything stays local
• Open source code

📊 PERFECT FOR

• Remote workers using multiple devices
• Students switching between computers
• Designers working on different machines
• Anyone who wants to avoid data loss

⚡ TECHNICAL DETAILS

• Manifest V3 (future-proof)
• Lightweight (no frameworks)
• Efficient detection
• Minimal resource usage

🆘 SUPPORT

Found a bug? Have a suggestion?
Visit our GitHub repository or leave a review!

Note: This extension is not affiliated with Excalidraw. It's an independent project to improve the multi-device experience.
```

**Category**:
```
Productivity
```

**Language**:
```
English (United States)
```

### 4. Capturas de Pantalla

Toma screenshots mostrando:

1. **Overlay en estado saludable** (verde):
   - Excalidraw con el overlay visible
   - Contador en 5 minutos

2. **Estado de precaución** (amarillo):
   - Overlay amarillo con contador en 20 min

3. **Modal crítico**:
   - Modal rojo bloqueante
   - Mostrando "45 minutos sin guardar"

4. **Panel de configuración**:
   - Popup abierto mostrando opciones

5. **Alerta de primera apertura**:
   - Modal de warning inicial

### 5. Ícono de la Tienda

- **Tamaño**: 128x128 pixels
- **Formato**: PNG con transparencia
- **Diseño**: Usa el mismo de `icons/icon128.png` (mejorado)

### 6. Promotional Tiles (Opcional)

**Small Tile** (440x280):
- Logo + texto "Never lose your work"
- Fondo con gradiente verde

**Marquee** (1400x560):
- Banner promocional
- Screenshot + features destacadas

### 7. Privacy Practices

Completa el cuestionario:

- **Does this extension handle personal information?**: No
- **Does this extension collect user data?**: No
- **Does this extension use remote code?**: No

### 8. Distribution

- **Visibility**: Public
- **Regions**: All regions
- **Pricing**: Free

### 9. Submit for Review

1. Revisa toda la información
2. Click en "Submit for Review"
3. Espera aprobación (1-3 días hábiles)

## Después de la Publicación

### Actualizar la Versión

1. Incrementa versión en `manifest.json`
2. Actualiza CHANGELOG.md
3. Crea nuevo ZIP
4. Sube en Developer Dashboard
5. Submit for review

### Responder Reviews

- Responde feedback de usuarios
- Agradece reviews positivas
- Soluciona problemas reportados

### Analytics

- Revisa estadísticas en Dashboard
- Número de instalaciones
- Rating promedio
- Distribución geográfica

## Tips para Aprobación Rápida

✅ **Hacer**:
- Descripción clara y honesta
- Screenshots de alta calidad
- Código limpio y bien documentado
- Permisos mínimos necesarios
- Privacy policy clara

❌ **Evitar**:
- Descripciones engañosas
- Screenshots de baja calidad
- Código ofuscado
- Permisos innecesarios
- Violación de marcas registradas

## Checklist Pre-Publicación

- [ ] Iconos de alta calidad (16, 48, 128px)
- [ ] Capturas de pantalla (5 imágenes)
- [ ] Descripción completa y clara
- [ ] Versión correcta en manifest.json
- [ ] Código testeado en múltiples escenarios
- [ ] Sin console.logs innecesarios
- [ ] README.md actualizado
- [ ] LICENSE presente
- [ ] Privacy policy (si es necesaria)
- [ ] Contact email configurado

## Recursos Útiles

- [Developer Program Policies](https://developer.chrome.com/docs/webstore/program-policies/)
- [Branding Guidelines](https://developer.chrome.com/docs/webstore/branding/)
- [Review Process](https://developer.chrome.com/docs/webstore/review-process/)
- [Best Practices](https://developer.chrome.com/docs/webstore/best-practices/)

## Monitoreo Post-Lanzamiento

### Primeros 7 días
- [ ] Revisar reviews diariamente
- [ ] Monitorear issues reportados
- [ ] Verificar analytics

### Primeros 30 días
- [ ] Planear primera actualización
- [ ] Recopilar feedback
- [ ] Mejorar basado en uso real

### Mantenimiento
- [ ] Actualizar ante cambios en Excalidraw
- [ ] Seguir nuevas políticas de Chrome
- [ ] Implementar features solicitadas

---

**¡Buena suerte con la publicación!** 🚀
