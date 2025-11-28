// modal.js - Modal crítico bloqueante

class CriticalModal {
  constructor(onPause, onClose) {
    this.onPause = onPause;
    this.onClose = onClose;
    this.element = null;
  }

  // Mostrar modal
  show(minutes) {
    if (this.element) return; // Ya está visible

    const modal = document.createElement('div');
    modal.id = 'sync-guardian-modal';
    modal.className = 'sg-modal-backdrop';
    modal.innerHTML = `
      <div class="sg-modal-content">
        <div class="sg-modal-icon">⚠️</div>
        <h2>ALERTA DE SINCRONIZACIÓN</h2>
        <p>Tienes cambios sin guardar hace <strong>${minutes} minutos</strong></p>
        <p>Considera guardar antes de cambiar de máquina para evitar pérdida de datos.</p>
        <div class="sg-modal-actions">
          <button id="sg-modal-ok" class="sg-btn-primary">✅ Entendido, voy a guardar</button>
          <button id="sg-modal-pause" class="sg-btn-secondary">⏸️ Pausar alertas</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.element = modal;

    // Event listeners
    modal.querySelector('#sg-modal-ok').addEventListener('click', () => {
      this.close();
      if (this.onClose) this.onClose();
    });

    modal.querySelector('#sg-modal-pause').addEventListener('click', () => {
      this.close();
      if (this.onPause) this.onPause();
    });

    // Cerrar al hacer click en el backdrop (pero mostrar advertencia)
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        // No cerrar automáticamente en crítico, forzar interacción
        this.shake();
      }
    });

    // Prevenir cerrar con ESC en estado crítico
    this.escapeHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this.shake();
      }
    };
    document.addEventListener('keydown', this.escapeHandler, true);
  }

  // Animación de "sacudida" cuando intentan cerrar sin interactuar
  shake() {
    if (!this.element) return;
    const content = this.element.querySelector('.sg-modal-content');
    content.style.animation = 'none';
    setTimeout(() => {
      content.style.animation = 'sg-shake 0.5s ease';
    }, 10);
  }

  // Cerrar modal
  close() {
    if (this.element) {
      // Remover event listener
      if (this.escapeHandler) {
        document.removeEventListener('keydown', this.escapeHandler, true);
        this.escapeHandler = null;
      }

      this.element.remove();
      this.element = null;
    }
  }

  // Actualizar tiempo mostrado
  updateMinutes(minutes) {
    if (!this.element) return;
    const paragraph = this.element.querySelector('p');
    if (paragraph) {
      paragraph.innerHTML = `Tienes cambios sin guardar hace <strong>${minutes} minutos</strong>`;
    }
  }

  // Verificar si está visible
  isVisible() {
    return this.element !== null;
  }
}
