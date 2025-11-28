// state-machine.js - Máquina de estados para los diferentes niveles de alerta

class SyncStateMachine {
  constructor(config) {
    this.config = config;
    this.currentState = 'HEALTHY';
    this.isPaused = false;
    this.pauseUntil = null;
  }

  // Actualizar configuración
  updateConfig(config) {
    this.config = config;
  }

  // Calcular el estado basado en minutos desde último cambio
  calculateState(minutesSinceChange, isPaused = false, pauseUntil = null) {
    // Actualizar estado de pausa
    this.isPaused = isPaused;
    this.pauseUntil = pauseUntil;

    // Si está pausado y no ha expirado
    if (this.isPaused && pauseUntil && !TimeUtils.hasExpired(pauseUntil)) {
      this.currentState = 'PAUSED';
      return 'PAUSED';
    }

    // Si no hay cambios sin guardar
    if (minutesSinceChange === 0) {
      this.currentState = 'HEALTHY';
      return 'HEALTHY';
    }

    // Determinar estado basado en thresholds
    if (minutesSinceChange < this.config.thresholds.precaution) {
      this.currentState = 'HEALTHY';
      return 'HEALTHY';
    }

    if (minutesSinceChange < this.config.thresholds.anxiety) {
      this.currentState = 'PRECAUTION';
      return 'PRECAUTION';
    }

    if (minutesSinceChange < this.config.thresholds.critical) {
      this.currentState = 'ANXIETY';
      return 'ANXIETY';
    }

    this.currentState = 'CRITICAL';
    return 'CRITICAL';
  }

  // Obtener color del estado
  getStateColor(state) {
    const colors = {
      HEALTHY: '#6CC24A',
      PRECAUTION: '#FFC107',
      ANXIETY: '#FF9800',
      CRITICAL: '#F44336',
      PAUSED: '#9E9E9E'
    };
    return colors[state] || colors.HEALTHY;
  }

  // Obtener ícono del estado
  getStateIcon(state) {
    const icons = {
      HEALTHY: '🟢',
      PRECAUTION: '🟡',
      ANXIETY: '🟠',
      CRITICAL: '🔴',
      PAUSED: '⏸️'
    };
    return icons[state] || icons.HEALTHY;
  }

  // Obtener texto descriptivo del estado
  getStateText(state) {
    const texts = {
      HEALTHY: 'Saludable',
      PRECAUTION: 'Precaución',
      ANXIETY: 'Ansiedad',
      CRITICAL: 'Crítico',
      PAUSED: 'Pausado'
    };
    return texts[state] || texts.HEALTHY;
  }

  // Obtener información completa del estado
  getStateInfo(state, minutesSinceChange = 0) {
    return {
      state: state,
      color: this.getStateColor(state),
      icon: this.getStateIcon(state),
      text: this.getStateText(state),
      minutes: minutesSinceChange,
      shouldAnimate: state === 'ANXIETY' || state === 'CRITICAL',
      shouldShowModal: state === 'CRITICAL'
    };
  }

  // Calcular minutos hasta el próximo estado
  getMinutesUntilNextState(minutesSinceChange) {
    if (minutesSinceChange < this.config.thresholds.precaution) {
      return this.config.thresholds.precaution - minutesSinceChange;
    }
    if (minutesSinceChange < this.config.thresholds.anxiety) {
      return this.config.thresholds.anxiety - minutesSinceChange;
    }
    if (minutesSinceChange < this.config.thresholds.critical) {
      return this.config.thresholds.critical - minutesSinceChange;
    }
    return 0; // Ya está en crítico
  }

  // Pausar alertas
  async pause(durationMinutes) {
    this.isPaused = true;
    this.pauseUntil = TimeUtils.getFutureTimestamp(durationMinutes);
    await StorageManager.saveLocalState({
      isPaused: true,
      pauseUntil: this.pauseUntil
    });
  }

  // Reanudar alertas
  async resume() {
    this.isPaused = false;
    this.pauseUntil = null;
    await StorageManager.saveLocalState({
      isPaused: false,
      pauseUntil: null
    });
  }

  // Verificar si debe mostrar animaciones
  shouldAnimate(state) {
    return state === 'ANXIETY' || state === 'CRITICAL';
  }

  // Verificar si debe mostrar modal
  shouldShowModal(state, hasUnsavedChanges) {
    return state === 'CRITICAL' && hasUnsavedChanges;
  }

  // Verificar si debe reproducir sonido
  shouldPlaySound(state, alertsConfig) {
    return state === 'CRITICAL' && alertsConfig?.sound === true;
  }
}
