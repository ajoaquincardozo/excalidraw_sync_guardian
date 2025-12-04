// ui-manager.js - Gestiona todos los componentes de UI

class UIManager {
  constructor(stateMachine, detector) {
    this.stateMachine = stateMachine;
    this.detector = detector;
    this.overlay = new SyncOverlay();
    this.modal = new CriticalModal(
      () => this.handlePause(),
      () => this.handleModalClose(),
    );
    this.syncModal = new SyncModal();
    this.firstOpenAlert = new FirstOpenAlert();
    this.modalShown = false;
    this.config = null;
  }

  // Inicializar UI
  async initialize() {
    // Cargar configuración
    this.config = await StorageManager.loadConfig();

    // Inicializar syncModal con el detector
    this.syncModal.setDetector(this.detector);

    // Crear overlay
    this.overlay.create(
      () => this.handleSyncClick(),
      () => this.handlePauseClick(),
    );

    // Mostrar alerta de primera apertura si corresponde
    if (await this.firstOpenAlert.shouldShow()) {
      await this.firstOpenAlert.show();
    }

    // Iniciar loop de actualización
    this.startUpdateLoop();
  }

  // Loop principal de actualización
  startUpdateLoop() {
    setInterval(async () => {
      await this.update();
    }, 1000); // Actualizar cada segundo
  }

  // Actualizar UI
  async update() {
    // Cargar estado actual
    const state = await StorageManager.getLocalState();

    // Recargar config (por si cambió desde el popup)
    this.config = await StorageManager.loadConfig();
    this.stateMachine.updateConfig(this.config);

    // Calcular minutos desde último cambio
    const minutesSinceChange = TimeUtils.minutesSince(state.lastSaveTimestamp);

    // Calcular minutos restantes de pausa
    let pauseMinutesRemaining = null;
    if (state.isPaused && state.pauseUntil) {
      pauseMinutesRemaining = TimeUtils.minutesUntil(state.pauseUntil);
      if (pauseMinutesRemaining === 0) {
        // La pausa expiró, reanudar
        await this.stateMachine.resume();
        state.isPaused = false;
        state.pauseUntil = null;
      }
    }

    // Determinar estado actual
    const currentState = this.stateMachine.calculateState(
      minutesSinceChange,
      state.isPaused,
      state.pauseUntil,
    );

    // Obtener info del estado
    const stateInfo = this.stateMachine.getStateInfo(
      currentState,
      minutesSinceChange,
    );

    // Actualizar overlay
    this.overlay.update(stateInfo, minutesSinceChange, pauseMinutesRemaining);

    // Gestionar modal crítico
    if (
      stateInfo.shouldShowModal &&
      state.hasUnsavedChanges &&
      !this.modalShown
    ) {
      this.modal.show(minutesSinceChange);
      this.modalShown = true;

      // Reproducir sonido si está habilitado
      if (this.config.alerts?.sound) {
        this.playAlertSound();
      }
    } else if (this.modal.isVisible() && this.modalShown) {
      // Actualizar tiempo en el modal si está visible
      this.modal.updateMinutes(minutesSinceChange);
    }

    // Reset flag de modal si ya no estamos en crítico
    if (currentState !== "CRITICAL" || !state.hasUnsavedChanges) {
      this.modalShown = false;
      if (this.modal.isVisible()) {
        this.modal.close();
      }
    }
  }

  // Handler: Click en botón Sync
  async handleSyncClick() {
    const hasChanges = await this.detector.manualCheck();
    this.syncModal.show(hasChanges);
  }

  // Handler: Click en botón Pausar
  async handlePauseClick() {
    const state = await StorageManager.getLocalState();

    // Si está pausado, reanudar
    if (state.isPaused && state.pauseUntil && Date.now() < state.pauseUntil) {
      await this.stateMachine.resume();
      this.overlay.showFeedback("▶️ Alertas reanudadas", "success");
    } else {
      // Si no está pausado, pausar
      const pauseDuration = this.config.pauseDuration || 60;
      await this.stateMachine.pause(pauseDuration);
      this.overlay.showFeedback(
        `⏸️ Pausado por ${TimeUtils.formatTime(pauseDuration)}`,
        "info",
      );
    }

    // Actualizar UI inmediatamente
    await this.update();
  }

  // Handler: Pausar desde modal
  async handlePause() {
    await this.handlePauseClick();
    this.modalShown = false;
    // Cerrar el modal manualmente
    this.modal.close();
    // Forzar actualización inmediata del overlay
    await this.update();
  }

  // Handler: Cerrar modal
  handleModalClose() {
    this.modalShown = false;
  }

  // Reproducir sonido de alerta
  playAlertSound() {
    try {
      // Crear un tono simple usando Web Audio API
      const audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800; // Hz
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + 0.5,
      );

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.warn("No se pudo reproducir sonido de alerta:", error);
    }
  }

  // Destruir UI
  destroy() {
    this.overlay.destroy();
    this.modal.close();
    this.firstOpenAlert.close();
  }
}
