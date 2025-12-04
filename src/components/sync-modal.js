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
