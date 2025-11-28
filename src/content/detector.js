// detector.js - Detecta cambios sin guardar en Excalidraw

class ChangeDetector {
  constructor() {
    this.hasUnsavedChanges = false;
    this.lastSaveTimestamp = Date.now();
    this.monitoringInterval = null;
  }

  // Método principal: detectar si hay cambios sin guardar
  detectChanges() {
    // Método 1: Verificar estado del botón Save
    const saveButton = this.findSaveButton();
    if (saveButton) {
      const isDisabled = saveButton.hasAttribute('disabled') ||
                        saveButton.hasAttribute('aria-disabled') ||
                        saveButton.classList.contains('disabled');
      this.hasUnsavedChanges = !isDisabled;
      return this.hasUnsavedChanges;
    }

    // Método 2: Acceder al estado interno de Excalidraw (si existe)
    if (window.__EXCALIDRAW__?.hasUnsavedChanges) {
      this.hasUnsavedChanges = window.__EXCALIDRAW__.hasUnsavedChanges();
      return this.hasUnsavedChanges;
    }

    // Método 3: Fallback - observar título de la página
    // Excalidraw añade "*" al título cuando hay cambios
    this.hasUnsavedChanges = document.title.startsWith('*');
    return this.hasUnsavedChanges;
  }

  // Encontrar el botón de guardado usando múltiples selectores
  findSaveButton() {
    const selectors = [
      '[data-testid="save-button"]',
      '[aria-label*="Save"]',
      'button[title*="Save"]',
      '.save-button',
      'button:has-text("Save")'  // Fallback
    ];

    for (const selector of selectors) {
      try {
        const button = document.querySelector(selector);
        if (button) return button;
      } catch (e) {
        // Ignorar errores de selectores inválidos
      }
    }

    // Último recurso: buscar por texto
    const buttons = document.querySelectorAll('button');
    for (const button of buttons) {
      const text = button.textContent.toLowerCase();
      if (text.includes('save') || text.includes('guardar')) {
        return button;
      }
    }

    return null;
  }

  // Callback cuando se detecta un guardado exitoso
  async onSaveDetected() {
    this.hasUnsavedChanges = false;
    this.lastSaveTimestamp = Date.now();
    await this.saveToStorage();
  }

  // Callback cuando se detectan nuevos cambios
  async onChangesDetected() {
    if (!this.hasUnsavedChanges) {
      // Primera vez que detectamos cambios, actualizar timestamp
      this.hasUnsavedChanges = true;
      // No actualizamos lastSaveTimestamp aquí, solo el flag
    }
    await this.saveToStorage();
  }

  // Guardar estado en chrome.storage.local
  async saveToStorage() {
    await StorageManager.saveLocalState({
      lastSaveTimestamp: this.lastSaveTimestamp,
      hasUnsavedChanges: this.hasUnsavedChanges
    });
  }

  // Cargar estado desde storage
  async loadFromStorage() {
    const state = await StorageManager.getLocalState();
    this.lastSaveTimestamp = state.lastSaveTimestamp;
    this.hasUnsavedChanges = state.hasUnsavedChanges;
  }

  // Iniciar monitoreo continuo
  startMonitoring(callback) {
    // Cargar estado inicial
    this.loadFromStorage();

    // Verificar cada 10 segundos
    this.monitoringInterval = setInterval(async () => {
      const previousState = this.hasUnsavedChanges;
      this.detectChanges();

      // Si cambió de unsaved a saved
      if (previousState && !this.hasUnsavedChanges) {
        await this.onSaveDetected();
        if (callback) callback('saved');
      }
      // Si cambió de saved a unsaved
      else if (!previousState && this.hasUnsavedChanges) {
        await this.onChangesDetected();
        if (callback) callback('changed');
      }
      // Si sigue sin guardarse, actualizar storage
      else if (this.hasUnsavedChanges) {
        await this.saveToStorage();
      }
    }, 10000); // 10 segundos
  }

  // Detener monitoreo
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // Verificación manual (para el botón de sync)
  async manualCheck() {
    const hasChanges = this.detectChanges();
    await this.saveToStorage();
    return hasChanges;
  }

  // Marcar como guardado manualmente (botón de emergencia)
  async markAsSaved() {
    await this.onSaveDetected();
  }
}
