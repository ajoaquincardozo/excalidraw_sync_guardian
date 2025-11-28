// first-open-alert.js - Alerta de primera apertura

class FirstOpenAlert {
  constructor() {
    this.element = null;
  }

  // Verificar si debe mostrarse
  async shouldShow() {
    const state = await StorageManager.getLocalState();
    const config = await StorageManager.loadConfig();

    // Si el usuario deshabilitó la alerta
    if (!config.alerts?.showFirstOpen) {
      return false;
    }

    // Si ya se mostró en esta sesión
    if (state.firstOpenShown) {
      return false;
    }

    // Si la última sesión fue hace más de 1 hora (o nunca hubo sesión)
    if (!state.lastSessionTimestamp || TimeUtils.isOlderThan(state.lastSessionTimestamp, 1)) {
      return true;
    }

    return false;
  }

  // Mostrar alerta
  async show() {
    const alert = document.createElement('div');
    alert.id = 'sync-guardian-first-open';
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
          <label class="sg-checkbox-label">
            <input type="checkbox" id="sg-alert-no-show">
            No mostrar de nuevo
          </label>
        </div>
      </div>
    `;

    document.body.appendChild(alert);
    this.element = alert;

    // Event listener
    alert.querySelector('#sg-alert-ok').addEventListener('click', async () => {
      const noShow = alert.querySelector('#sg-alert-no-show').checked;

      // Marcar como mostrado en esta sesión
      await StorageManager.saveLocalState({
        firstOpenShown: true,
        lastSessionTimestamp: Date.now()
      });

      // Si marcó "no mostrar de nuevo", guardar en config
      if (noShow) {
        const config = await StorageManager.loadConfig();
        config.alerts.showFirstOpen = false;
        await StorageManager.saveConfig(config);
      }

      this.close();
    });

    // Cerrar con ESC
    this.escapeHandler = (e) => {
      if (e.key === 'Escape') {
        this.element.querySelector('#sg-alert-ok').click();
      }
    };
    document.addEventListener('keydown', this.escapeHandler);

    // Cerrar al hacer click en el backdrop
    alert.addEventListener('click', (e) => {
      if (e.target === alert) {
        this.element.querySelector('#sg-alert-ok').click();
      }
    });
  }

  // Cerrar alerta
  close() {
    if (this.element) {
      if (this.escapeHandler) {
        document.removeEventListener('keydown', this.escapeHandler);
        this.escapeHandler = null;
      }
      this.element.remove();
      this.element = null;
    }
  }

  // Verificar si está visible
  isVisible() {
    return this.element !== null;
  }
}
