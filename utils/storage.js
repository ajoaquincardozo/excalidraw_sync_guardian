// storage.js - Utilidades para manejo de chrome.storage

const StorageManager = {
  // Valores por defecto
  defaults: {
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
  },

  // Cargar configuración con fallback a defaults
  async loadConfig() {
    try {
      const stored = await chrome.storage.sync.get(['thresholds', 'pauseDuration', 'alerts']);
      return {
        thresholds: stored.thresholds || this.defaults.thresholds,
        pauseDuration: stored.pauseDuration || this.defaults.pauseDuration,
        alerts: stored.alerts || this.defaults.alerts
      };
    } catch (error) {
      console.error('Error loading config:', error);
      return this.defaults;
    }
  },

  // Guardar configuración
  async saveConfig(config) {
    try {
      await chrome.storage.sync.set(config);
      return true;
    } catch (error) {
      console.error('Error saving config:', error);
      return false;
    }
  },

  // Obtener estado local
  async getLocalState() {
    try {
      const data = await chrome.storage.local.get([
        'lastSaveTimestamp',
        'hasUnsavedChanges',
        'isPaused',
        'pauseUntil',
        'firstOpenShown',
        'lastSessionTimestamp'
      ]);
      return {
        lastSaveTimestamp: data.lastSaveTimestamp || Date.now(),
        hasUnsavedChanges: data.hasUnsavedChanges || false,
        isPaused: data.isPaused || false,
        pauseUntil: data.pauseUntil || null,
        firstOpenShown: data.firstOpenShown || false,
        lastSessionTimestamp: data.lastSessionTimestamp || null
      };
    } catch (error) {
      console.error('Error getting local state:', error);
      return {
        lastSaveTimestamp: Date.now(),
        hasUnsavedChanges: false,
        isPaused: false,
        pauseUntil: null,
        firstOpenShown: false,
        lastSessionTimestamp: null
      };
    }
  },

  // Guardar estado local
  async saveLocalState(state) {
    try {
      await chrome.storage.local.set(state);
      return true;
    } catch (error) {
      console.error('Error saving local state:', error);
      return false;
    }
  },

  // Resetear a defaults
  async resetToDefaults() {
    try {
      await chrome.storage.sync.set(this.defaults);
      return true;
    } catch (error) {
      console.error('Error resetting to defaults:', error);
      return false;
    }
  }
};
