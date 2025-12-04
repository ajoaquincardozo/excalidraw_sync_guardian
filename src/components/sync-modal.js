// sync-modal.js
class SyncModal {
  constructor() {
    this.element = null;
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.detector = null;
  }

  // Inicializar con referencia al detector
  setDetector(detector) {
    this.detector = detector;
  }

  show(hasChanges) {
    if (this.element) return; // Ya está visible

    const modal = document.createElement("div");
    modal.id = "sync-guardian-sync-modal";
    modal.className = "sg-sync-modal-backdrop";

    if (hasChanges) {
      // Modal con cambios pendientes - MOLESTO Y PERSISTENTE
      modal.innerHTML = `
        <div class="sg-sync-modal-content pending">
          <div class="sg-loading-spinner">
            <div class="spinner-circle"></div>
            <div class="spinner-circle"></div>
            <div class="spinner-circle"></div>
          </div>
          <h2 style="color: #FF9800; margin-top: 20px;">⚠️ CAMBIOS PENDIENTES</h2>
          <p style="font-size: 16px; margin: 16px 0;">
            <strong>Debes guardar antes de continuar</strong>
          </p>
          <p style="color: #666; font-size: 14px;">
            Tienes cambios sin guardar. Si cambias de máquina ahora,
            podrías perder tu trabajo.
          </p>
          <div style="margin-top: 20px; padding: 12px; background: #FFF3E0; border-radius: 6px; border-left: 4px solid #FF9800;">
            <p style="font-size: 13px; color: #E65100; margin: 0;">
              ⏳ Esperando que guardes en Excalidraw...
            </p>
            <p style="font-size: 12px; color: #666; margin: 8px 0 0 0;">
              Este modal se cerrará automáticamente cuando guardes
            </p>
          </div>
        </div>
      `;

      // Iniciar monitoreo de guardado
      this.startMonitoring();
    } else {
      // Modal todo guardado - MUESTRA ANIMACIÓN Y REQUIERE CONFIRMACIÓN
      modal.innerHTML = `
        <div class="sg-sync-modal-content saved">
          <div class="sg-loading-spinner">
            <div class="spinner-circle"></div>
            <div class="spinner-circle"></div>
            <div class="spinner-circle"></div>
          </div>
          <h2 style="color: #6CC24A; margin-top: 20px;">Operacion en proceso...</h2>
          <p style="font-size: 14px; color: #666;">
            Puedes cambiar de máquina con seguridad
          </p>
          <div style="margin-top: 24px;">
            <button id="sg-saved-confirm" class="sg-btn-primary">
              ✓ Guardé
            </button>
          </div>
        </div>
      `;
    }

    document.body.appendChild(modal);
    this.element = modal;

    // Event handlers
    if (hasChanges) {
      // Caso: hay cambios pendientes
      // NO permitir cerrar con click en backdrop cuando hay cambios
      // (hacerlo más molesto)
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          // Animar el modal para indicar que debe guardarlo
          const content = modal.querySelector(".sg-sync-modal-content");
          content.style.animation = "shake 0.5s";
          setTimeout(() => {
            content.style.animation = "";
          }, 500);
        }
      });

      // Tampoco permitir cerrar con ESC
      this.escapeHandler = (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          // Animar el modal para indicar que debe guardarlo
          const content = modal.querySelector(".sg-sync-modal-content");
          if (content) {
            content.style.animation = "shake 0.5s";
            setTimeout(() => {
              content.style.animation = "";
            }, 500);
          }
        }
      };
      document.addEventListener("keydown", this.escapeHandler, true);
    } else {
      // Caso: todo guardado desde el inicio
      // Agregar handler para el botón de confirmar
      const confirmBtn = modal.querySelector("#sg-saved-confirm");
      if (confirmBtn) {
        confirmBtn.addEventListener("click", () => {
          this.close();
        });
      }
    }
  }

  // Monitorear estado de guardado en tiempo real
  startMonitoring() {
    if (this.isMonitoring || !this.detector) return;

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(async () => {
      const hasChanges = await this.detector.manualCheck();

      if (!hasChanges) {
        // Se guardó! Mostrar éxito y cerrar
        this.stopMonitoring();
        this.showSuccess();
      }
    }, 1000); // Verificar cada segundo
  }

  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
  }

  // Mostrar mensaje de éxito - NO se cierra automáticamente
  showSuccess() {
    if (!this.element) return;

    const content = this.element.querySelector(".sg-sync-modal-content");
    if (content) {
      content.className = "sg-sync-modal-content saved";
      content.innerHTML = `
        <div class="sg-sync-checkmark">✓</div>
        <h2 style="color: #6CC24A;">¡GUARDADO EXITOSO!</h2>
        <p style="font-size: 14px; color: #666;">
          Ya puedes cambiar de máquina con seguridad
        </p>
        <div style="margin-top: 24px;">
          <button id="sg-success-confirm" class="sg-btn-primary">
            ✓ Confirmar
          </button>
        </div>
      `;

      // Agregar handler para el botón de confirmar
      const confirmBtn = content.querySelector("#sg-success-confirm");
      if (confirmBtn) {
        confirmBtn.addEventListener("click", () => {
          this.close();
        });
      }
    }
  }

  close() {
    this.stopMonitoring();

    if (this.escapeHandler) {
      document.removeEventListener("keydown", this.escapeHandler, true);
      this.escapeHandler = null;
    }

    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }

  isVisible() {
    return this.element !== null;
  }
}
